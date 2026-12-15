import { supabase, isSupabaseConfigured } from '../lib/supabase'

function ensureSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase n'est pas configuré.")
  }
}

export async function fetchAdminOverview() {
  ensureSupabase()
  const [ordersRes, productsRes, pendingRes, deliveredRes] = await Promise.all([
    supabase.from('orders').select('id,total,status,created_at,delivery_fee,subtotal', { count: 'exact' }),
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'delivered'),
  ])

  if (ordersRes.error) throw ordersRes.error
  if (productsRes.error) throw productsRes.error
  if (pendingRes.error) throw pendingRes.error
  if (deliveredRes.error) throw deliveredRes.error

  const orders = ordersRes.data || []
  const validOrders = orders.filter((o) => o.status !== 'cancelled')
  const totalSales = validOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0)
  const deliveredSales = orders.filter((o) => o.status === 'delivered').reduce((sum, o) => sum + (Number(o.total) || 0), 0)

  const lowStockRes = await supabase
    .from('product_variants')
    .select('id,stock,color_name,size,products(name)')
    .lte('stock', 3)
    .order('stock', { ascending: true })
    .limit(8)
  if (lowStockRes.error) throw lowStockRes.error

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5)

  return {
    totalOrders: ordersRes.count ?? orders.length,
    totalSales,
    deliveredSales,
    pendingOrders: pendingRes.count ?? 0,
    deliveredOrders: deliveredRes.count ?? 0,
    totalProducts: productsRes.count ?? 0,
    recentOrders,
    lowStock: (lowStockRes.data || []).map((v) => ({
      id: v.id,
      stock: v.stock,
      color: v.color_name,
      size: v.size,
      productName: v.products?.name || 'Produit',
    })),
  }
}

export async function fetchAdminOrders() {
  ensureSupabase()
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id, reference, status, customer_name, customer_phone, customer_governorate, customer_city, customer_address,
      subtotal, delivery_fee, total, created_at, notes,
      order_items ( id, product_name, color_name, size, quantity, unit_price, line_total )
    `)
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw error
  return data || []
}

export async function updateOrderStatus(orderId, status) {
  ensureSupabase()
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId)
  if (error) throw error
}

export async function fetchAdminProducts() {
  ensureSupabase()
  const { data, error } = await supabase
    .from('products')
    .select(`
      id, slug, name, category, description, base_price, is_active, is_featured, is_new, created_at,
      product_images ( id, url, alt, sort_order ),
      product_variants ( id, product_id, color_name, color_hex, size, stock, price, is_active )
    `)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map((p) => ({
    ...p,
    product_images: [...(p.product_images || [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    product_variants: [...(p.product_variants || [])].sort(
      (a, b) =>
        String(a.color_name).localeCompare(String(b.color_name)) ||
        ['S', 'M', 'L', 'XL', 'XXL'].indexOf(a.size) - ['S', 'M', 'L', 'XL', 'XXL'].indexOf(b.size),
    ),
    totalStock: (p.product_variants || []).reduce((s, v) => s + (Number(v.stock) || 0), 0),
    variantCount: (p.product_variants || []).length,
  }))
}

export async function updateProductFlags(productId, patch) {
  ensureSupabase()
  const allowed = ['is_active', 'is_featured', 'is_new']
  const payload = {}
  for (const key of allowed) {
    if (key in patch) payload[key] = Boolean(patch[key])
  }
  if (Object.keys(payload).length === 0) throw new Error('Aucune modification valide.')
  const { error } = await supabase.from('products').update(payload).eq('id', productId)
  if (error) throw error
}

export async function upsertProduct(product) {
  ensureSupabase()
  const payload = {
    slug: product.slug?.trim(),
    name: product.name?.trim(),
    category: product.category,
    description: product.description?.trim() || null,
    base_price: Number(product.base_price),
    is_active: !!product.is_active,
    is_featured: !!product.is_featured,
    is_new: !!product.is_new,
  }
  if (!payload.slug || !payload.name) throw new Error('Nom et slug requis.')
  if (!['Hoodies', 'Sweatshirts', 'Pullovers'].includes(payload.category)) throw new Error('Catégorie invalide.')
  if (!Number.isFinite(payload.base_price) || payload.base_price < 0) throw new Error('Prix invalide.')

  if (product.id) {
    const { error } = await supabase.from('products').update(payload).eq('id', product.id)
    if (error) throw error
    return product.id
  }

  const { data, error } = await supabase.from('products').insert(payload).select('id').single()
  if (error) throw error
  return data.id
}

export async function deleteProduct(productId) {
  ensureSupabase()
  const { error } = await supabase.from('products').delete().eq('id', productId)
  if (error) throw error
}

export async function upsertVariant(variant) {
  ensureSupabase()
  const payload = {
    product_id: variant.product_id,
    color_name: variant.color_name?.trim(),
    color_hex: variant.color_hex?.trim() || null,
    size: variant.size,
    price: Number(variant.price),
    stock: Math.max(0, parseInt(variant.stock, 10) || 0),
    is_active: variant.is_active !== false,
  }
  if (!payload.product_id) throw new Error('Produit requis.')
  if (!payload.color_name) throw new Error('Couleur requise.')
  if (!['S', 'M', 'L', 'XL', 'XXL'].includes(payload.size)) throw new Error('Taille invalide.')
  if (!Number.isFinite(payload.price) || payload.price < 0) throw new Error('Prix variante invalide.')

  if (variant.id) {
    const { error } = await supabase.from('product_variants').update(payload).eq('id', variant.id)
    if (error) throw error
    return variant.id
  }
  const { data, error } = await supabase.from('product_variants').insert(payload).select('id').single()
  if (error) throw error
  return data.id
}

export async function deleteVariant(variantId) {
  ensureSupabase()
  const { error } = await supabase.from('product_variants').delete().eq('id', variantId)
  if (error) throw error
}

export async function addProductImage(image) {
  ensureSupabase()
  const payload = {
    product_id: image.product_id,
    url: image.url?.trim(),
    alt: image.alt?.trim() || null,
    sort_order: Number.isFinite(Number(image.sort_order)) ? Number(image.sort_order) : 0,
  }
  if (!payload.product_id || !payload.url) throw new Error('Image invalide (URL requise).')
  const { error } = await supabase.from('product_images').insert(payload)
  if (error) throw error
}

export async function deleteProductImage(imageId) {
  ensureSupabase()
  const { error } = await supabase.from('product_images').delete().eq('id', imageId)
  if (error) throw error
}

export async function uploadProductImage(productId, file) {
  ensureSupabase()
  const ext = (file.name || 'jpg').split('.').pop()
  const safeExt = String(ext || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
  const path = `${productId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${safeExt}`
  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(path, file, { upsert: false })
  if (uploadError) throw uploadError

  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  const url = data?.publicUrl
  if (!url) throw new Error("Impossible d'obtenir l'URL de l'image.")
  return url
}

export async function fetchStoreSettings() {
  ensureSupabase()
  const { data, error } = await supabase.from('store_settings').select('*').eq('id', 1).maybeSingle()
  if (error) throw error
  return data || {
    id: 1,
    store_name: 'ZED',
    store_email: 'contact@zed.tn',
    store_phone: '+216 00 000 000',
    store_city: 'Tunis',
    store_address: '',
    instagram_url: '',
    facebook_url: '',
    tiktok_url: '',
    delivery_fee_tunis: 7,
    delivery_fee_other: 8,
    free_delivery_threshold: null,
  }
}

export async function saveStoreSettings(settings) {
  ensureSupabase()
  const payload = {
    id: 1,
    store_name: settings.store_name?.trim() || 'ZED',
    store_email: settings.store_email?.trim() || null,
    store_phone: settings.store_phone?.trim() || null,
    store_city: settings.store_city?.trim() || null,
    store_address: settings.store_address?.trim() || null,
    instagram_url: settings.instagram_url?.trim() || null,
    facebook_url: settings.facebook_url?.trim() || null,
    tiktok_url: settings.tiktok_url?.trim() || null,
    delivery_fee_tunis: Number(settings.delivery_fee_tunis ?? 7),
    delivery_fee_other: Number(settings.delivery_fee_other ?? 8),
    free_delivery_threshold:
      settings.free_delivery_threshold === '' || settings.free_delivery_threshold == null
        ? null
        : Number(settings.free_delivery_threshold),
    updated_at: new Date().toISOString(),
  }
  const { error } = await supabase.from('store_settings').upsert(payload, { onConflict: 'id' })
  if (error) throw error
}
