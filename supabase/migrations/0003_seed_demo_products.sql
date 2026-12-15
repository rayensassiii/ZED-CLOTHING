-- OPTIONAL DEV SEED (do not run in production as-is)
-- Seeds the 6 demo ZED products so the storefront/admin can be tested with Supabase.
-- Images use Unsplash placeholders (NOT real ZED product photos).

insert into public.products (slug, name, category, description, base_price, is_active, is_featured, is_new)
values
  ('hoodie-signature-noir', 'Hoodie Signature', 'Hoodies', 'Le hoodie essentiel ZED. Coupe droite, coton épais premium, finitions minimalistes. Conçu pour ceux qui préfèrent la présence à l''excès. Une pièce qui parle sans bruit.', 149, true, true, true),
  ('sweatshirt-essential-ivoire', 'Sweatshirt Essential', 'Sweatshirts', 'L''essentiel, perfectionné. Sweatshirt en molleton brossé, col rond structuré, tombé net. Une silhouette calme, une qualité qui se sent.', 129, true, true, true),
  ('pullover-minimal-gris', 'Pullover Minimal', 'Pullovers', 'Le pull qui traverse les saisons. Maille dense, toucher doux, coupe ajustée sans contrainte. Le minimalisme, porté avec intention.', 119, true, true, false),
  ('hoodie-oversize-sable', 'Hoodie Oversize', 'Hoodies', 'Volume assumé. Hoodie oversize à l''épaule tombée, capuche doublée, coton lourd. Confort absolu, allure maîtrisée.', 159, true, false, true),
  ('sweatshirt-core-noir', 'Sweatshirt Core', 'Sweatshirts', 'La base du vestiaire. Sweatshirt noir profond, logo discret, construction solide. Fait pour être porté, encore et encore.', 119, true, false, false),
  ('pullover-structure-noir', 'Pullover Structure', 'Pullovers', 'Structure et sobriété. Pullover à maille fine, col rond affirmé, finitions précises. L''élégance du quotidien.', 139, true, false, false)
on conflict (slug) do nothing;

-- Images
insert into public.product_images (product_id, url, alt, sort_order)
select p.id, x.url, x.alt, x.sort_order
from public.products p
join (
  values
    ('hoodie-signature-noir','https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1600&auto=format&fit=crop','Hoodie Signature noir — vue face (photo placeholder)',0),
    ('hoodie-signature-noir','https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?q=80&w=1600&auto=format&fit=crop','Hoodie Signature — détail (photo placeholder)',1),
    ('sweatshirt-essential-ivoire','https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=1600&auto=format&fit=crop','Sweatshirt Essential ivoire — vue face (photo placeholder)',0),
    ('sweatshirt-essential-ivoire','https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=1600&auto=format&fit=crop','Sweatshirt Essential — texture (photo placeholder)',1),
    ('pullover-minimal-gris','https://images.unsplash.com/photo-1434389677669-e08b4cac3105?q=80&w=1600&auto=format&fit=crop','Pullover Minimal gris — vue face (photo placeholder)',0),
    ('pullover-minimal-gris','https://images.unsplash.com/photo-1620799139834-6b8f844fbe61?q=80&w=1600&auto=format&fit=crop','Pullover Minimal — plié (photo placeholder)',1),
    ('hoodie-oversize-sable','https://images.unsplash.com/photo-1614975059251-992f11792b9f?q=80&w=1600&auto=format&fit=crop','Hoodie Oversize sable — vue face (photo placeholder)',0),
    ('hoodie-oversize-sable','https://images.unsplash.com/photo-1564557287817-3785e38ec1f5?q=80&w=1600&auto=format&fit=crop','Hoodie Oversize — porté (photo placeholder)',1),
    ('sweatshirt-core-noir','https://images.unsplash.com/photo-1572495641004-284ae3f8477b?q=80&w=1600&auto=format&fit=crop','Sweatshirt Core noir — vue face (photo placeholder)',0),
    ('sweatshirt-core-noir','https://images.unsplash.com/photo-1556821840-5a63f95609a7?q=80&w=1600&auto=format&fit=crop','Sweatshirt Core — détail (photo placeholder)',1),
    ('pullover-structure-noir','https://images.unsplash.com/photo-1516826957135-700dedea698c?q=80&w=1600&auto=format&fit=crop','Pullover Structure noir — vue face (photo placeholder)',0),
    ('pullover-structure-noir','https://images.unsplash.com/photo-1488161628813-04466f872be2?q=80&w=1600&auto=format&fit=crop','Pullover Structure — porté (photo placeholder)',1)
) as x(slug, url, alt, sort_order) on p.slug = x.slug
where not exists (
  select 1 from public.product_images pi where pi.product_id = p.id and pi.url = x.url
);

-- Variants (minimal set for testing)
insert into public.product_variants (product_id, color_name, color_hex, size, price, stock, is_active)
select p.id, v.color_name, v.color_hex, v.size, v.price, v.stock, true
from public.products p
join (
  values
    ('hoodie-signature-noir','Noir','#111111','S',149,6), ('hoodie-signature-noir','Noir','#111111','M',149,10), ('hoodie-signature-noir','Noir','#111111','L',149,8), ('hoodie-signature-noir','Noir','#111111','XL',149,4), ('hoodie-signature-noir','Noir','#111111','XXL',149,2),
    ('hoodie-signature-noir','Sable','#D8D2C8','S',149,3), ('hoodie-signature-noir','Sable','#D8D2C8','M',149,7), ('hoodie-signature-noir','Sable','#D8D2C8','L',149,5), ('hoodie-signature-noir','Sable','#D8D2C8','XL',149,2), ('hoodie-signature-noir','Sable','#D8D2C8','XXL',149,0),
    ('sweatshirt-essential-ivoire','Ivoire','#EAE6DF','S',129,5), ('sweatshirt-essential-ivoire','Ivoire','#EAE6DF','M',129,9), ('sweatshirt-essential-ivoire','Ivoire','#EAE6DF','L',129,7), ('sweatshirt-essential-ivoire','Ivoire','#EAE6DF','XL',129,3), ('sweatshirt-essential-ivoire','Ivoire','#EAE6DF','XXL',129,1),
    ('sweatshirt-essential-ivoire','Noir','#111111','S',129,4), ('sweatshirt-essential-ivoire','Noir','#111111','M',129,8), ('sweatshirt-essential-ivoire','Noir','#111111','L',129,6), ('sweatshirt-essential-ivoire','Noir','#111111','XL',129,0), ('sweatshirt-essential-ivoire','Noir','#111111','XXL',129,2),
    ('pullover-minimal-gris','Gris','#8A8A8A','S',119,4), ('pullover-minimal-gris','Gris','#8A8A8A','M',119,6), ('pullover-minimal-gris','Gris','#8A8A8A','L',119,6), ('pullover-minimal-gris','Gris','#8A8A8A','XL',119,3), ('pullover-minimal-gris','Gris','#8A8A8A','XXL',119,0),
    ('pullover-minimal-gris','Noir','#111111','S',119,5), ('pullover-minimal-gris','Noir','#111111','M',119,8), ('pullover-minimal-gris','Noir','#111111','L',119,5), ('pullover-minimal-gris','Noir','#111111','XL',119,2), ('pullover-minimal-gris','Noir','#111111','XXL',119,1),
    ('hoodie-oversize-sable','Sable','#D8D2C8','S',159,3), ('hoodie-oversize-sable','Sable','#D8D2C8','M',159,7), ('hoodie-oversize-sable','Sable','#D8D2C8','L',159,9), ('hoodie-oversize-sable','Sable','#D8D2C8','XL',159,4), ('hoodie-oversize-sable','Sable','#D8D2C8','XXL',159,2),
    ('hoodie-oversize-sable','Olive','#6B6A58','S',159,2), ('hoodie-oversize-sable','Olive','#6B6A58','M',159,5), ('hoodie-oversize-sable','Olive','#6B6A58','L',159,4), ('hoodie-oversize-sable','Olive','#6B6A58','XL',159,0), ('hoodie-oversize-sable','Olive','#6B6A58','XXL',159,0),
    ('sweatshirt-core-noir','Noir','#111111','S',119,6), ('sweatshirt-core-noir','Noir','#111111','M',119,10), ('sweatshirt-core-noir','Noir','#111111','L',119,8), ('sweatshirt-core-noir','Noir','#111111','XL',119,5), ('sweatshirt-core-noir','Noir','#111111','XXL',119,3),
    ('sweatshirt-core-noir','Gris','#8A8A8A','S',119,0), ('sweatshirt-core-noir','Gris','#8A8A8A','M',119,4), ('sweatshirt-core-noir','Gris','#8A8A8A','L',119,3), ('sweatshirt-core-noir','Gris','#8A8A8A','XL',119,2), ('sweatshirt-core-noir','Gris','#8A8A8A','XXL',119,0),
    ('pullover-structure-noir','Noir','#111111','S',139,3), ('pullover-structure-noir','Noir','#111111','M',139,6), ('pullover-structure-noir','Noir','#111111','L',139,5), ('pullover-structure-noir','Noir','#111111','XL',139,2), ('pullover-structure-noir','Noir','#111111','XXL',139,1),
    ('pullover-structure-noir','Crème','#EDE8E0','S',139,2), ('pullover-structure-noir','Crème','#EDE8E0','M',139,4), ('pullover-structure-noir','Crème','#EDE8E0','L',139,4), ('pullover-structure-noir','Crème','#EDE8E0','XL',139,1), ('pullover-structure-noir','Crème','#EDE8E0','XXL',139,0)
) as v(slug, color_name, color_hex, size, price, stock) on p.slug = v.slug
on conflict (product_id, color_name, size) do nothing;
