/**
 * DEMO PRODUCT DATA — for development and UI preview only.
 * This file is NOT production data. Real products will come from Supabase.
 * When Supabase is configured (Phase 4), the app will read from the database
 * and this file will only be used as an explicit local fallback for development.
 *
 * Images: curated Unsplash fashion photography used as placeholders.
 * They do NOT represent actual ZED products.
 */

export const DEMO_PRODUCTS = [
  {
    id: 'demo-hoodie-noir',
    slug: 'hoodie-signature-noir',
    name: 'Hoodie Signature',
    category: 'Hoodies',
    description:
      "Le hoodie essentiel ZED. Coupe droite, coton épais premium, finitions minimalistes. Conçu pour ceux qui préfèrent la présence à l'excès. Une pièce qui parle sans bruit.",
    base_price: 149,
    is_featured: true,
    is_new: true,
    is_active: true,
    created_at: '2026-04-20T10:00:00Z',
    colors: [
      { name: 'Noir', hex: '#111111' },
      { name: 'Sable', hex: '#D8D2C8' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1600&auto=format&fit=crop',
        alt: 'Hoodie Signature noir — vue face (photo placeholder)',
      },
      {
        url: 'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?q=80&w=1600&auto=format&fit=crop',
        alt: 'Hoodie Signature — détail (photo placeholder)',
      },
      {
        url: 'https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?q=80&w=1600&auto=format&fit=crop',
        alt: 'Hoodie Signature — porté (photo placeholder)',
      },
    ],
    variants: [
      { id: 'v1', color: 'Noir', size: 'S', stock: 6, price: 149 },
      { id: 'v2', color: 'Noir', size: 'M', stock: 10, price: 149 },
      { id: 'v3', color: 'Noir', size: 'L', stock: 8, price: 149 },
      { id: 'v4', color: 'Noir', size: 'XL', stock: 4, price: 149 },
      { id: 'v5', color: 'Noir', size: 'XXL', stock: 2, price: 149 },
      { id: 'v6', color: 'Sable', size: 'S', stock: 3, price: 149 },
      { id: 'v7', color: 'Sable', size: 'M', stock: 7, price: 149 },
      { id: 'v8', color: 'Sable', size: 'L', stock: 5, price: 149 },
      { id: 'v9', color: 'Sable', size: 'XL', stock: 2, price: 149 },
      { id: 'v10', color: 'Sable', size: 'XXL', stock: 0, price: 149 },
    ],
  },
  {
    id: 'demo-sweatshirt-ivoire',
    slug: 'sweatshirt-essential-ivoire',
    name: 'Sweatshirt Essential',
    category: 'Sweatshirts',
    description:
      "L'essentiel, perfectionné. Sweatshirt en molleton brossé, col rond structuré, tombé net. Une silhouette calme, une qualité qui se sent.",
    base_price: 129,
    is_featured: true,
    is_new: true,
    is_active: true,
    created_at: '2026-04-18T10:00:00Z',
    colors: [
      { name: 'Ivoire', hex: '#EAE6DF' },
      { name: 'Noir', hex: '#111111' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=1600&auto=format&fit=crop',
        alt: 'Sweatshirt Essential ivoire — vue face (photo placeholder)',
      },
      {
        url: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=1600&auto=format&fit=crop',
        alt: 'Sweatshirt Essential — texture (photo placeholder)',
      },
    ],
    variants: [
      { id: 'v11', color: 'Ivoire', size: 'S', stock: 5, price: 129 },
      { id: 'v12', color: 'Ivoire', size: 'M', stock: 9, price: 129 },
      { id: 'v13', color: 'Ivoire', size: 'L', stock: 7, price: 129 },
      { id: 'v14', color: 'Ivoire', size: 'XL', stock: 3, price: 129 },
      { id: 'v15', color: 'Ivoire', size: 'XXL', stock: 1, price: 129 },
      { id: 'v16', color: 'Noir', size: 'S', stock: 4, price: 129 },
      { id: 'v17', color: 'Noir', size: 'M', stock: 8, price: 129 },
      { id: 'v18', color: 'Noir', size: 'L', stock: 6, price: 129 },
      { id: 'v19', color: 'Noir', size: 'XL', stock: 0, price: 129 },
      { id: 'v20', color: 'Noir', size: 'XXL', stock: 2, price: 129 },
    ],
  },
  {
    id: 'demo-pullover-gris',
    slug: 'pullover-minimal-gris',
    name: 'Pullover Minimal',
    category: 'Pullovers',
    description:
      "Le pull qui traverse les saisons. Maille dense, toucher doux, coupe ajustée sans contrainte. Le minimalisme, porté avec intention.",
    base_price: 119,
    is_featured: true,
    is_new: false,
    is_active: true,
    created_at: '2026-03-10T10:00:00Z',
    colors: [
      { name: 'Gris', hex: '#8A8A8A' },
      { name: 'Noir', hex: '#111111' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?q=80&w=1600&auto=format&fit=crop',
        alt: 'Pullover Minimal gris — vue face (photo placeholder)',
      },
      {
        url: 'https://images.unsplash.com/photo-1620799139834-6b8f844fbe61?q=80&w=1600&auto=format&fit=crop',
        alt: 'Pullover Minimal — plié (photo placeholder)',
      },
    ],
    variants: [
      { id: 'v21', color: 'Gris', size: 'S', stock: 4, price: 119 },
      { id: 'v22', color: 'Gris', size: 'M', stock: 6, price: 119 },
      { id: 'v23', color: 'Gris', size: 'L', stock: 6, price: 119 },
      { id: 'v24', color: 'Gris', size: 'XL', stock: 3, price: 119 },
      { id: 'v25', color: 'Gris', size: 'XXL', stock: 0, price: 119 },
      { id: 'v26', color: 'Noir', size: 'S', stock: 5, price: 119 },
      { id: 'v27', color: 'Noir', size: 'M', stock: 8, price: 119 },
      { id: 'v28', color: 'Noir', size: 'L', stock: 5, price: 119 },
      { id: 'v29', color: 'Noir', size: 'XL', stock: 2, price: 119 },
      { id: 'v30', color: 'Noir', size: 'XXL', stock: 1, price: 119 },
    ],
  },
  {
    id: 'demo-hoodie-sable',
    slug: 'hoodie-oversize-sable',
    name: 'Hoodie Oversize',
    category: 'Hoodies',
    description:
      "Volume assumé. Hoodie oversize à l'épaule tombée, capuche doublée, coton lourd. Confort absolu, allure maîtrisée.",
    base_price: 159,
    is_featured: false,
    is_new: true,
    is_active: true,
    created_at: '2026-04-25T10:00:00Z',
    colors: [
      { name: 'Sable', hex: '#D8D2C8' },
      { name: 'Olive', hex: '#6B6A58' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1614975059251-992f11792b9f?q=80&w=1600&auto=format&fit=crop',
        alt: 'Hoodie Oversize sable — vue face (photo placeholder)',
      },
      {
        url: 'https://images.unsplash.com/photo-1564557287817-3785e38ec1f5?q=80&w=1600&auto=format&fit=crop',
        alt: 'Hoodie Oversize — porté (photo placeholder)',
      },
    ],
    variants: [
      { id: 'v31', color: 'Sable', size: 'S', stock: 3, price: 159 },
      { id: 'v32', color: 'Sable', size: 'M', stock: 7, price: 159 },
      { id: 'v33', color: 'Sable', size: 'L', stock: 9, price: 159 },
      { id: 'v34', color: 'Sable', size: 'XL', stock: 4, price: 159 },
      { id: 'v35', color: 'Sable', size: 'XXL', stock: 2, price: 159 },
      { id: 'v36', color: 'Olive', size: 'S', stock: 2, price: 159 },
      { id: 'v37', color: 'Olive', size: 'M', stock: 5, price: 159 },
      { id: 'v38', color: 'Olive', size: 'L', stock: 4, price: 159 },
      { id: 'v39', color: 'Olive', size: 'XL', stock: 0, price: 159 },
      { id: 'v40', color: 'Olive', size: 'XXL', stock: 0, price: 159 },
    ],
  },
  {
    id: 'demo-sweatshirt-noir',
    slug: 'sweatshirt-core-noir',
    name: 'Sweatshirt Core',
    category: 'Sweatshirts',
    description:
      "La base du vestiaire. Sweatshirt noir profond, logo discret, construction solide. Fait pour être porté, encore et encore.",
    base_price: 119,
    is_featured: false,
    is_new: false,
    is_active: true,
    created_at: '2026-02-15T10:00:00Z',
    colors: [
      { name: 'Noir', hex: '#111111' },
      { name: 'Gris', hex: '#8A8A8A' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1572495641004-284ae3f8477b?q=80&w=1600&auto=format&fit=crop',
        alt: 'Sweatshirt Core noir — vue face (photo placeholder)',
      },
      {
        url: 'https://images.unsplash.com/photo-1556821840-5a63f95609a7?q=80&w=1600&auto=format&fit=crop',
        alt: 'Sweatshirt Core — détail (photo placeholder)',
      },
    ],
    variants: [
      { id: 'v41', color: 'Noir', size: 'S', stock: 6, price: 119 },
      { id: 'v42', color: 'Noir', size: 'M', stock: 10, price: 119 },
      { id: 'v43', color: 'Noir', size: 'L', stock: 8, price: 119 },
      { id: 'v44', color: 'Noir', size: 'XL', stock: 5, price: 119 },
      { id: 'v45', color: 'Noir', size: 'XXL', stock: 3, price: 119 },
      { id: 'v46', color: 'Gris', size: 'S', stock: 0, price: 119 },
      { id: 'v47', color: 'Gris', size: 'M', stock: 4, price: 119 },
      { id: 'v48', color: 'Gris', size: 'L', stock: 3, price: 119 },
      { id: 'v49', color: 'Gris', size: 'XL', stock: 2, price: 119 },
      { id: 'v50', color: 'Gris', size: 'XXL', stock: 0, price: 119 },
    ],
  },
  {
    id: 'demo-pullover-noir',
    slug: 'pullover-structure-noir',
    name: 'Pullover Structure',
    category: 'Pullovers',
    description:
      "Structure et sobriété. Pullover à maille fine, col rond affirmé, finitions précises. L'élégance du quotidien.",
    base_price: 139,
    is_featured: false,
    is_new: false,
    is_active: true,
    created_at: '2026-01-20T10:00:00Z',
    colors: [
      { name: 'Noir', hex: '#111111' },
      { name: 'Crème', hex: '#EDE8E0' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1516826957135-700dedea698c?q=80&w=1600&auto=format&fit=crop',
        alt: 'Pullover Structure noir — vue face (photo placeholder)',
      },
      {
        url: 'https://images.unsplash.com/photo-1488161628813-04466f872be2?q=80&w=1600&auto=format&fit=crop',
        alt: 'Pullover Structure — porté (photo placeholder)',
      },
    ],
    variants: [
      { id: 'v51', color: 'Noir', size: 'S', stock: 3, price: 139 },
      { id: 'v52', color: 'Noir', size: 'M', stock: 6, price: 139 },
      { id: 'v53', color: 'Noir', size: 'L', stock: 5, price: 139 },
      { id: 'v54', color: 'Noir', size: 'XL', stock: 2, price: 139 },
      { id: 'v55', color: 'Noir', size: 'XXL', stock: 1, price: 139 },
      { id: 'v56', color: 'Crème', size: 'S', stock: 2, price: 139 },
      { id: 'v57', color: 'Crème', size: 'M', stock: 4, price: 139 },
      { id: 'v58', color: 'Crème', size: 'L', stock: 4, price: 139 },
      { id: 'v59', color: 'Crème', size: 'XL', stock: 1, price: 139 },
      { id: 'v60', color: 'Crème', size: 'XXL', stock: 0, price: 139 },
    ],
  },
]

export const CATEGORIES = ['Hoodies', 'Sweatshirts', 'Pullovers']
export const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL']

export function getProductBySlug(slug) {
  return DEMO_PRODUCTS.find((p) => p.slug === slug) || null
}

export function getProductById(id) {
  return DEMO_PRODUCTS.find((p) => p.id === id) || null
}

export function getFeaturedProducts() {
  return DEMO_PRODUCTS.filter((p) => p.is_featured && p.is_active)
}

export function getNewProducts() {
  return DEMO_PRODUCTS.filter((p) => p.is_new && p.is_active)
}

export function getRelatedProducts(product, limit = 4) {
  if (!product) return []
  return DEMO_PRODUCTS.filter(
    (p) => p.id !== product.id && p.is_active && p.category === product.category,
  ).slice(0, limit).length > 0
    ? DEMO_PRODUCTS.filter(
        (p) => p.id !== product.id && p.is_active && p.category === product.category,
      ).slice(0, limit)
    : DEMO_PRODUCTS.filter((p) => p.id !== product.id && p.is_active).slice(0, limit)
}
