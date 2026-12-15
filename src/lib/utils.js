export function formatPrice(amount) {
  const value = Number(amount) || 0
  // Tunisian Dinar: show 3 decimals when needed (millimes), else clean
  const hasMillimes = Math.abs(value % 1) > 0.001
  return `${value.toLocaleString('fr-TN', {
    minimumFractionDigits: hasMillimes ? 3 : 0,
    maximumFractionDigits: 3,
  })} TND`
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

export function getProductPrice(product) {
  if (!product) return 0
  if (product.variants && product.variants.length > 0) {
    const prices = product.variants.map((v) => v.price ?? product.base_price)
    return Math.min(...prices)
  }
  return product.base_price || 0
}

export function getProductTotalStock(product) {
  if (!product) return 0
  if (product.variants && product.variants.length > 0) {
    return product.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0)
  }
  return Number(product.stock) || 0
}

export function isProductNew(product) {
  if (!product?.created_at) return false
  const created = new Date(product.created_at)
  const now = new Date()
  const diffDays = (now - created) / (1000 * 60 * 60 * 24)
  return diffDays <= 30
}

export function slugify(str) {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function generateOrderReference() {
  const date = new Date()
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase()
  return `ZED-${y}${m}${d}-${rand}`
}
