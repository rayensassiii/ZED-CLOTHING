import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { isSupabaseConfigured } from '../lib/supabase'

const CartContext = createContext(null)
const STORAGE_KEY = 'zed_cart_v1'

function sanitizeCart(value) {
  if (!Array.isArray(value)) return []
  return value.reduce((acc, item) => {
    if (!item || typeof item.key !== 'string' || !item.productId || !item.color || !item.size) return acc
    if (isSupabaseConfigured && item.variantId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(item.variantId)) return acc
    const price = Number(item.price)
    const parsedMaxStock = Number(item.maxStock)
    if (!Number.isFinite(price) || price < 0) return acc
    const maxStock = Number.isFinite(parsedMaxStock) && parsedMaxStock > 0 ? parsedMaxStock : Infinity
    const quantity = clampQty(item.quantity, maxStock)
    if (quantity < 1) return acc
    acc.push({
      ...item,
      price,
      quantity,
      maxStock: Number.isFinite(parsedMaxStock) ? parsedMaxStock : undefined,
    })
    return acc
  }, [])
}

function loadInitialCart() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return sanitizeCart(JSON.parse(raw))
  } catch {
    return []
  }
}

function clampQty(qty, maxStock) {
  const max = typeof maxStock === 'number' ? maxStock : Infinity
  return Math.max(1, Math.min(Number(qty) || 1, max))
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { item } = action.payload
      if (!item || !item.productId || !item.color || !item.size) return state
      if (typeof item.maxStock === 'number' && item.maxStock <= 0) return state
      const qty = clampQty(item.quantity, item.maxStock)
      const existingIndex = state.findIndex(
        (i) =>
          i.productId === item.productId &&
          i.color === item.color &&
          i.size === item.size,
      )
      if (existingIndex >= 0) {
        const next = [...state]
        const existing = next[existingIndex]
        const max = typeof item.maxStock === 'number' ? item.maxStock : existing.maxStock
        const newQty = clampQty(existing.quantity + qty, max)
        next[existingIndex] = { ...existing, quantity: newQty, maxStock: max }
        return next
      }
      return [...state, { ...item, quantity: qty }]
    }
    case 'REMOVE_ITEM': {
      const { key } = action.payload
      return state.filter((i) => i.key !== key)
    }
    case 'UPDATE_QTY': {
      const { key, quantity } = action.payload
      return state
        .map((i) => {
          if (i.key !== key) return i
          const nextQty = clampQty(quantity, i.maxStock)
          return { ...i, quantity: nextQty }
        })
        .filter((i) => i.quantity > 0)
    }
    case 'CLEAR':
      return []
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, loadInitialCart)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // ignore persistence errors
    }
  }, [items])

  const api = useMemo(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)

    return {
      items,
      itemCount,
      subtotal,
      addItem: (item) => dispatch({ type: 'ADD_ITEM', payload: { item } }),
      removeItem: (key) => dispatch({ type: 'REMOVE_ITEM', payload: { key } }),
      updateQty: (key, quantity) =>
        dispatch({ type: 'UPDATE_QTY', payload: { key, quantity } }),
      clear: () => dispatch({ type: 'CLEAR' }),
    }
  }, [items])

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
