-- ZED e-commerce initial schema (Phase 4 foundation)
-- NOTE: This is a migration draft to be applied in Supabase.
-- It includes core tables for products, variants, images, orders, and order items.
-- RLS policies are provided as a starting point and must be reviewed before production.

create extension if not exists pgcrypto;

-- Profiles (linked to Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('Hoodies', 'Sweatshirts', 'Pullovers')),
  description text,
  base_price numeric(10,3) not null check (base_price >= 0),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  is_new boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color_name text not null,
  color_hex text,
  size text not null check (size in ('S','M','L','XL','XXL')),
  sku text,
  price numeric(10,3) not null check (price >= 0),
  stock int not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, color_name, size)
);

-- Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  payment_method text not null default 'cod' check (payment_method = 'cod'),
  currency text not null default 'TND' check (currency = 'TND'),
  customer_name text not null,
  customer_phone text not null,
  customer_governorate text not null,
  customer_city text not null,
  customer_address text not null,
  notes text,
  subtotal numeric(10,3) not null check (subtotal >= 0),
  delivery_fee numeric(10,3) not null default 0 check (delivery_fee >= 0),
  total numeric(10,3) not null check (total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  color_name text not null,
  size text not null,
  unit_price numeric(10,3) not null check (unit_price >= 0),
  quantity int not null check (quantity > 0),
  line_total numeric(10,3) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

-- Updated-at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists trg_variants_updated_at on public.product_variants;
create trigger trg_variants_updated_at before update on public.product_variants
for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at before update on public.orders
for each row execute function public.set_updated_at();

-- Helper: admin check
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- Create a customer profile for every new auth user. Promote admins manually in SQL.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

revoke all on function public.handle_new_user() from public;

-- RLS
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Profiles policies
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
for select using (auth.uid() = id or public.is_admin());

-- Do not allow users to update their own row: that would let them set role = 'admin'.
drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
for update using (public.is_admin()) with check (public.is_admin());

-- Public catalog read (active only)
drop policy if exists "products_public_read_active" on public.products;
create policy "products_public_read_active" on public.products
for select using (is_active = true or public.is_admin());

drop policy if exists "product_images_public_read" on public.product_images;
create policy "product_images_public_read" on public.product_images
for select using (
  exists (
    select 1 from public.products p
    where p.id = product_images.product_id and (p.is_active = true or public.is_admin())
  )
);

drop policy if exists "product_variants_public_read" on public.product_variants;
create policy "product_variants_public_read" on public.product_variants
for select using (
  exists (
    select 1 from public.products p
    where p.id = product_variants.product_id and (p.is_active = true or public.is_admin())
  )
);

-- Admin writes for catalog
drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products
for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "product_images_admin_write" on public.product_images;
create policy "product_images_admin_write" on public.product_images
for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "product_variants_admin_write" on public.product_variants;
create policy "product_variants_admin_write" on public.product_variants
for all using (public.is_admin()) with check (public.is_admin());

-- Orders: NO direct public select. Admin can read/manage.
drop policy if exists "orders_admin_select" on public.orders;
create policy "orders_admin_select" on public.orders
for select using (public.is_admin());

drop policy if exists "orders_admin_write" on public.orders;
create policy "orders_admin_write" on public.orders
for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "order_items_admin_select" on public.order_items;
create policy "order_items_admin_select" on public.order_items
for select using (public.is_admin());

drop policy if exists "order_items_admin_write" on public.order_items;
create policy "order_items_admin_write" on public.order_items
for all using (public.is_admin()) with check (public.is_admin());

-- IMPORTANT:
-- Do NOT allow anonymous/public inserts directly into orders/order_items from the client.
-- Use a secure RPC (SECURITY DEFINER) or Edge Function to:
-- 1) validate payload and phone/address
-- 2) validate product/variant availability and prices from DB
-- 3) compute totals server-side
-- 4) create order + items atomically
-- 5) decrement stock atomically and prevent negative stock
-- This will be implemented in the next step.
