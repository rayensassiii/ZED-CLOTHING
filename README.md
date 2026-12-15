# ZED — Tunisian men's streetwear e-commerce

Premium, minimalist storefront and visual admin dashboard for ZED.

## Stack

- React (Vite) + JavaScript
- Tailwind CSS v4
- React Router
- Supabase (database, auth, storage) — optional in local dev
- Lucide React icons
- Vercel deployment target

## Features

### Storefront

- Responsive navigation, desktop and mobile menu, cart counter
- Home, Shop, Product Details, Cart, Checkout, Order Confirmation, About, Contact and 404 routes
- Shop filters: category, price sort, search, new arrivals
- Product details with color/size/variant selection, stock availability and quantity guards
- Cart persisted in `localStorage` under `zed_cart_v1`, with quantity/variant/stock clamping
- COD-only checkout (Tunisia only), Tunisian phone validation, server-recalculated totals
- Clearly labeled demo catalog/images when Supabase is not configured

### Admin (`/admin`)

- Supabase Auth login gate + `profiles.role = 'admin'` authorization
- Dashboard: orders, sales, pending/delivered counts, low stock
- Orders: search/filter, status updates, item/customer detail
- Products: full CRUD, images (URL or Supabase Storage upload), variants, stock and flags
- Settings: store contact details, delivery fees and free-delivery threshold

## Supabase setup

1. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
   Only use the publishable anon key in the browser. Never put a service-role key in frontend code.
2. Apply migrations **in order** in the Supabase SQL editor:

   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_secure_order_rpc.sql`
   - `supabase/migrations/0003_seed_demo_products.sql` (optional, demo data only)
   - `supabase/migrations/0004_settings_and_storage.sql` (supersedes the RPC in 0002)

3. Create an auth user, then promote its profile to admin:

   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'admin@example.com');
   ```

4. Log in at `/admin`.

Security notes:

- Catalog reads are public for active products; writes require `is_admin()`.
- Orders are never directly readable/writable by anonymous users. Checkout calls
  `public.create_cod_order`, a `SECURITY DEFINER` RPC that validates input, reads
  prices/stock from the database, computes totals, inserts order + items and
  decrements stock atomically.
- Delivery fees and the free-delivery threshold are configured in `store_settings`
  and used by the RPC. Checkout displays the same values when Supabase is configured.
- Row Level Security is enabled on all application tables.

## Local development

```bash
npm install
npm run dev
```

Without Supabase config, the app uses the labeled demo catalog and stores a
clearly labeled local order snapshot in `localStorage` so the COD flow can be tested.

```bash
npm run lint
npm run build
```

## Deployment (Vercel)

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and `VITE_SITE_URL` in project settings.
- Configure SPA rewrites to `/index.html` (`vercel.json` is included).

## Demo data notice

Products and images in `src/data/products.js` and `0003_seed_demo_products.sql`
are development placeholders (Unsplash photos), not real ZED products. Replace
them with real products and photography through the admin dashboard before launch.
