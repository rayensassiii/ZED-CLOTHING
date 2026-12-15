-- Settings + storage policies for ZED admin dashboard

create table if not exists public.store_settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'ZED',
  store_email text,
  store_phone text,
  store_city text default 'Tunis',
  store_address text,
  instagram_url text,
  facebook_url text,
  tiktok_url text,
  delivery_fee_tunis numeric(10,3) not null default 7 check (delivery_fee_tunis >= 0),
  delivery_fee_other numeric(10,3) not null default 8 check (delivery_fee_other >= 0),
  free_delivery_threshold numeric(10,3),
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id, store_name, store_email, store_phone, store_city)
values (1, 'ZED', 'contact@zed.tn', '+216 00 000 000', 'Tunis')
on conflict (id) do nothing;

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at before update on public.store_settings
for each row execute function public.set_updated_at();

alter table public.store_settings enable row level security;

drop policy if exists "store_settings_public_read" on public.store_settings;
create policy "store_settings_public_read" on public.store_settings
for select using (true);

drop policy if exists "store_settings_admin_write" on public.store_settings;
create policy "store_settings_admin_write" on public.store_settings
for all using (public.is_admin()) with check (public.is_admin());

-- Storage bucket for product images (public read, admin write)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

-- Storage policies
drop policy if exists "product_images_public_read_storage" on storage.objects;
create policy "product_images_public_read_storage" on storage.objects
for select using (bucket_id = 'product-images');

drop policy if exists "product_images_admin_insert_storage" on storage.objects;
create policy "product_images_admin_insert_storage" on storage.objects
for insert with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_update_storage" on storage.objects;
create policy "product_images_admin_update_storage" on storage.objects
for update using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_delete_storage" on storage.objects;
create policy "product_images_admin_delete_storage" on storage.objects
for delete using (bucket_id = 'product-images' and public.is_admin());

-- Update COD RPC to use configurable delivery fees
create or replace function public.create_cod_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_governorate text,
  p_customer_city text,
  p_customer_address text,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_reference text;
  v_subtotal numeric(10,3) := 0;
  v_delivery_fee numeric(10,3) := 0;
  v_total numeric(10,3) := 0;
  v_item jsonb;
  v_variant record;
  v_qty int;
  v_line_total numeric(10,3);
  v_tunis_area boolean;
  v_fee_tunis numeric(10,3) := 7;
  v_fee_other numeric(10,3) := 8;
  v_free_threshold numeric(10,3);
  v_phone_digits text;
  v_governorate text;
begin
  if p_customer_name is null or length(trim(p_customer_name)) < 3 then
    raise exception 'Nom invalide';
  end if;
  v_phone_digits := regexp_replace(coalesce(p_customer_phone, ''), '\D', '', 'g');
  if length(v_phone_digits) = 11 and left(v_phone_digits, 3) = '216' then
    v_phone_digits := substr(v_phone_digits, 4);
  end if;
  if v_phone_digits !~ '^[2459][0-9]{7}$' then
    raise exception 'Numéro tunisien invalide';
  end if;

  v_governorate := trim(coalesce(p_customer_governorate, ''));
  if v_governorate not in (
    'Ariana', 'Béja', 'Ben Arous', 'Bizerte', 'Gabès', 'Gafsa', 'Jendouba',
    'Kairouan', 'Kasserine', 'Kébili', 'Le Kef', 'Mahdia', 'La Manouba',
    'Médenine', 'Monastir', 'Nabeul', 'Sfax', 'Sidi Bouzid', 'Siliana',
    'Sousse', 'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan'
  ) then
    raise exception 'Gouvernorat invalide';
  end if;
  if p_customer_city is null or length(trim(p_customer_city)) = 0 then
    raise exception 'Ville requise';
  end if;
  if p_customer_address is null or length(trim(p_customer_address)) < 10 then
    raise exception 'Adresse invalide';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Panier vide';
  end if;

  select coalesce(delivery_fee_tunis,7), coalesce(delivery_fee_other,8), free_delivery_threshold
    into v_fee_tunis, v_fee_other, v_free_threshold
  from public.store_settings where id = 1;

  v_reference := 'ZED-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));
  v_tunis_area := v_governorate in ('Tunis', 'Ariana', 'Ben Arous', 'La Manouba');
  v_delivery_fee := case when v_tunis_area then v_fee_tunis else v_fee_other end;

  insert into public.orders (
    reference, status, payment_method, currency,
    customer_name, customer_phone, customer_governorate, customer_city, customer_address, notes,
    subtotal, delivery_fee, total
  ) values (
    v_reference, 'pending', 'cod', 'TND',
    trim(p_customer_name), trim(p_customer_phone), v_governorate, trim(p_customer_city), trim(p_customer_address), nullif(trim(coalesce(p_notes,'')), ''),
    0, v_delivery_fee, 0
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := coalesce((v_item->>'quantity')::int, 0);
    if v_qty <= 0 or v_qty > 100 then
      raise exception 'Quantité invalide';
    end if;

    select pv.id as variant_id, pv.product_id, pv.color_name, pv.size, pv.price, pv.stock, p.name as product_name, p.is_active
    into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = (v_item->>'variant_id')::uuid
    for update;

    if not found then
      raise exception 'Variante introuvable';
    end if;
    if v_variant.is_active is not true then
      raise exception 'Produit indisponible';
    end if;
    if v_variant.stock < v_qty then
      raise exception 'Stock insuffisant pour % (%)', v_variant.product_name, v_variant.size;
    end if;

    v_line_total := v_variant.price * v_qty;
    v_subtotal := v_subtotal + v_line_total;

    insert into public.order_items (
      order_id, product_id, variant_id, product_name, color_name, size, unit_price, quantity, line_total
    ) values (
      v_order_id, v_variant.product_id, v_variant.variant_id, v_variant.product_name, v_variant.color_name, v_variant.size, v_variant.price, v_qty, v_line_total
    );

    update public.product_variants
    set stock = stock - v_qty
    where id = v_variant.variant_id and stock >= v_qty;

    if not found then
      raise exception 'Conflit de stock';
    end if;
  end loop;

  if v_free_threshold is not null and v_subtotal >= v_free_threshold then
    v_delivery_fee := 0;
  end if;

  v_total := v_subtotal + v_delivery_fee;

  update public.orders
  set subtotal = v_subtotal, delivery_fee = v_delivery_fee, total = v_total
  where id = v_order_id;

  return jsonb_build_object(
    'id', v_order_id,
    'reference', v_reference,
    'status', 'pending',
    'subtotal', v_subtotal,
    'delivery_fee', v_delivery_fee,
    'total', v_total,
    'currency', 'TND'
  );
end;
$$;

grant execute on function public.create_cod_order(text,text,text,text,text,text,jsonb) to anon, authenticated;
