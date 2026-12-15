import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { generateOrderReference } from '../lib/utils'

const LOCAL_ORDERS_KEY = 'zed_orders_local_v1'
const LAST_ORDER_KEY = 'zed_last_order_v1'

function saveLocalOrder(order) {
  try {
    const existing = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    list.unshift(order)
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(list.slice(0, 20)))
  } catch {
    // Local dev fallback is best effort; never block checkout on storage errors.
  }
}

// Minimal, PII-free confirmation snapshot for Supabase orders. It keeps refresh/direct-open
// confirmation usable without storing customer contact details on the device.
function saveLastOrderConfirmation(order) {
  try {
    const snapshot = {
      reference: order.reference,
      id: order.id,
      status: order.status,
      subtotal: order.subtotal,
      delivery_fee: order.delivery_fee,
      total: order.total,
      currency: order.currency,
      created_at: order.created_at,
      items: order.items,
      storage: 'supabase',
    }
    localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(snapshot))
  } catch {
    // Best effort only.
  }
}

export function getLocalOrderByReference(reference) {
  try {
    const last = JSON.parse(localStorage.getItem(LAST_ORDER_KEY) || 'null')
    if (last?.reference === reference) return last
    const existing = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]')
    return (Array.isArray(existing) ? existing : []).find((o) => o.reference === reference) || null
  } catch {
    return null
  }
}

/**
 * Create an order.
 * - When Supabase is configured: calls secure RPC (create_cod_order) which validates stock/prices
 *   and writes atomically. Requires DB migrations to be applied.
 * - When Supabase is NOT configured: persists a complete order snapshot to localStorage so the
 *   COD flow can be tested end-to-end in development (clearly labeled as local).
 */
export async function createOrder({ customer, items, subtotal, deliveryFee, total, notes }) {
  const reference = generateOrderReference()
  const createdAt = new Date().toISOString()

  const baseOrder = {
    reference,
    status: 'pending',
    payment_method: 'cod',
    currency: 'TND',
    customer_name: customer.fullName,
    customer_phone: customer.phone,
    customer_governorate: customer.governorate,
    customer_city: customer.city,
    customer_address: customer.address,
    notes: notes || '',
    subtotal,
    delivery_fee: deliveryFee,
    total,
    created_at: createdAt,
    items: items.map((i) => ({
      product_id: i.productId,
      variant_id: i.variantId || null,
      product_slug: i.slug,
      name: i.name,
      category: i.category,
      color: i.color,
      size: i.size,
      unit_price: i.price,
      quantity: i.quantity,
      line_total: i.price * i.quantity,
      image: i.image || '',
    })),
  }

  if (isSupabaseConfigured && supabase) {
    const missingVariant = items.find((i) => !i.variantId)
    if (missingVariant) {
      throw new Error(
        "Impossible de créer la commande: identifiant de variante manquant. Vérifiez que les produits proviennent de la base Supabase.",
      )
    }

    const { data, error } = await supabase.rpc('create_cod_order', {
      p_customer_name: customer.fullName,
      p_customer_phone: customer.phone,
      p_customer_governorate: customer.governorate,
      p_customer_city: customer.city,
      p_customer_address: customer.address,
      p_notes: notes || null,
      p_items: items.map((i) => ({
        variant_id: i.variantId,
        quantity: i.quantity,
      })),
    })

    if (error) {
      // Surface a friendly message; keep details in console for dev.
      console.error('create_cod_order error:', error)
      throw new Error(error.message || "Impossible de créer la commande. Veuillez réessayer.")
    }

    // RPC returns computed totals/reference from DB (source of truth).
    const order = {
      ...baseOrder,
      reference: data?.reference || reference,
      status: data?.status || 'pending',
      subtotal: Number(data?.subtotal ?? subtotal),
      delivery_fee: Number(data?.delivery_fee ?? deliveryFee),
      total: Number(data?.total ?? total),
      id: data?.id,
      storage: 'supabase',
    }
    saveLastOrderConfirmation(order)
    return { order, persisted: 'supabase' }
  }

  // Dev fallback: local persisted order snapshot.
  saveLocalOrder({ ...baseOrder, storage: 'local' })
  await new Promise((r) => setTimeout(r, 450))
  return { order: baseOrder, persisted: 'local' }
}

