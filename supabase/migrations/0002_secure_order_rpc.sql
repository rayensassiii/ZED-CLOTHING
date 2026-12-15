-- Secure order creation RPC for COD checkout
-- Validates input, verifies products/variants/prices/stock from DB, computes totals server-side,
-- inserts order + items, and decrements stock atomically.
-- NOTE: 0004_settings_and_storage.sql supersedes this function with configurable delivery fees
-- and stricter Tunisia phone/governorate validation. Apply all migrations in order.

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
begin
  if p_customer_name is null or length(trim(p_customer_name)) < 3 then
    raise exception 'Nom invalide';
  end if;
  if p_customer_phone is null or length(regexp_replace(p_customer_phone, '\D', '', 'g')) < 8 then
    raise exception 'Téléphone invalide';
  end if;
  if p_customer_governorate is null or length(trim(p_customer_governorate)) = 0 then
    raise exception 'Gouvernorat requis';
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

  v_reference := 'ZED-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));
  v_tunis_area := p_customer_governorate in ('Tunis', 'Ariana', 'Ben Arous', 'La Manouba');
  v_delivery_fee := case when v_tunis_area then 7 else 8 end;

  insert into public.orders (
    reference, status, payment_method, currency,
    customer_name, customer_phone, customer_governorate, customer_city, customer_address, notes,
    subtotal, delivery_fee, total
  ) values (
    v_reference, 'pending', 'cod', 'TND',
    trim(p_customer_name), trim(p_customer_phone), trim(p_customer_governorate), trim(p_customer_city), trim(p_customer_address), nullif(trim(coalesce(p_notes,'')), ''),
    0, v_delivery_fee, 0
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := coalesce((v_item->>'quantity')::int, 0);
    if v_qty <= 0 then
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

  v_total := v_subtotal + v_delivery_fee;

  update public.orders
  set subtotal = v_subtotal, total = v_total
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

-- Allow anon/authenticated to call the function (function itself controls validation).
grant execute on function public.create_cod_order(text,text,text,text,text,text,jsonb) to anon, authenticated;
