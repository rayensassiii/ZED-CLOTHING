import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { DEMO_PRODUCTS } from '../data/products'

/**
 * Product data access.
 * - Supabase mode (Phase 4): reads active products + images + variants.
 * - Dev fallback: returns demo products (clearly marked as demo in UI/data file).
 */
export async function listProducts() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        id, slug, name, category, description, base_price, is_featured, is_new, is_active, created_at,
        product_images ( url, alt, sort_order ),
        product_variants ( id, color_name, color_hex, size, price, stock, is_active )
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error) throw error

    return (data || []).map(mapDbProduct)
  }

  return DEMO_PRODUCTS.filter((p) => p.is_active)
}

export async function getProductBySlug(slug) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        id, slug, name, category, description, base_price, is_featured, is_new, is_active, created_at,
        product_images ( url, alt, sort_order ),
        product_variants ( id, color_name, color_hex, size, price, stock, is_active )
      `)
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle()

    if (error) throw error
    return data ? mapDbProduct(data) : null
  }

  return DEMO_PRODUCTS.find((p) => p.slug === slug && p.is_active) || null
}

function mapDbProduct(row) {
  const images = [...(row.product_images || [])]
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((img) => ({ url: img.url, alt: img.alt || row.name }))

  const variants = (row.product_variants || [])
    .filter((v) => v.is_active !== false)
    .map((v) => ({
      id: v.id,
      color: v.color_name,
      colorHex: v.color_hex,
      size: v.size,
      price: Number(v.price),
      stock: Number(v.stock) || 0,
    }))

  // Derive colors/sizes for UI from variants
  const colorMap = new Map()
  for (const v of variants) {
    if (!colorMap.has(v.color)) {
      colorMap.set(v.color, { name: v.color, hex: v.colorHex || '#111111' })
    }
  }
  const sizeOrder = ['S', 'M', 'L', 'XL', 'XXL']
  const sizes = [...new Set(variants.map((v) => v.size))].sort(
    (a, b) => sizeOrder.indexOf(a) - sizeOrder.indexOf(b),
  )

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    description: row.description || '',
    base_price: Number(row.base_price),
    is_featured: !!row.is_featured,
    is_new: !!row.is_new,
    is_active: !!row.is_active,
    created_at: row.created_at,
    images: images.length > 0 ? images : [{ url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1200&auto=format&fit=crop', alt: row.name }],
    colors: [...colorMap.values()],
    sizes,
    variants,
  }
}
