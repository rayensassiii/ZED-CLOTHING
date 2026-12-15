export const GOVERNORATES = [
  'Ariana',
  'Béja',
  'Ben Arous',
  'Bizerte',
  'Gabès',
  'Gafsa',
  'Jendouba',
  'Kairouan',
  'Kasserine',
  'Kébili',
  'Le Kef',
  'Mahdia',
  'La Manouba',
  'Médenine',
  'Monastir',
  'Nabeul',
  'Sfax',
  'Sidi Bouzid',
  'Siliana',
  'Sousse',
  'Tataouine',
  'Tozeur',
  'Tunis',
  'Zaghouan',
]

export const DELIVERY_FEES = {
  // Fallback values only. Admin/DB settings are used by checkout when available.
  tunis: 7,
  other: 8,
  default: 8,
}

export function getDeliveryFee(governorate) {
  if (!governorate) return 0
  const tunisArea = ['Tunis', 'Ariana', 'Ben Arous', 'La Manouba']
  return tunisArea.includes(governorate) ? DELIVERY_FEES.tunis : DELIVERY_FEES.other
}

export function isValidTunisianPhone(value) {
  const digits = String(value).replace(/\D/g, '')
  // Accept: 8 digits (local), 216 + 8 digits, or +216 + 8 digits (total 11)
  if (digits.length === 8) return /^[2459]\d{7}$/.test(digits)
  if (digits.length === 11 && digits.startsWith('216')) return /^216[2459]\d{7}$/.test(digits)
  return false
}

export function normalizeTunisianPhone(value) {
  const digits = String(value).replace(/\D/g, '')
  if (digits.length === 8) return `+216 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`
  if (digits.length === 11 && digits.startsWith('216')) {
    const local = digits.slice(3)
    return `+216 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`
  }
  return value.trim()
}
