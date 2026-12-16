import { supabase, isSupabaseConfigured } from '../lib/supabase'

export const DEFAULT_STORE_SETTINGS = {
  store_name: 'ZED',
  store_email: 'contact@zed.tn',
  store_phone: '+216 00 000 000',
  store_city: 'Tunis',
  store_address: '',
  instagram_url: 'https://www.instagram.com/',
  facebook_url: 'https://www.facebook.com/',
  tiktok_url: 'https://www.tiktok.com/',
  delivery_fee_tunis: 7,
  delivery_fee_other: 8,
  free_delivery_threshold: null,
}

const TUNIS_AREA = ['Tunis', 'Ariana', 'Ben Arous', 'La Manouba']

/**
 * Public store settings shared by the footer, contact page and checkout.
 * Falls back to safe defaults when Supabase is not configured or the row is
 * unavailable. The order RPC remains the source of truth for final totals.
 */
export async function fetchPublicStoreSettings() {
  if (!isSupabaseConfigured || !supabase) return { ...DEFAULT_STORE_SETTINGS }

  const { data, error } = await supabase
    .from('store_settings')
    .select(
      'store_name, store_email, store_phone, store_city, store_address, instagram_url, facebook_url, tiktok_url, delivery_fee_tunis, delivery_fee_other, free_delivery_threshold',
    )
    .eq('id', 1)
    .maybeSingle()

  if (error) throw error

  return {
    ...DEFAULT_STORE_SETTINGS,
    ...data,
    store_name: data?.store_name || DEFAULT_STORE_SETTINGS.store_name,
    store_email: data?.store_email || DEFAULT_STORE_SETTINGS.store_email,
    store_phone: data?.store_phone || DEFAULT_STORE_SETTINGS.store_phone,
    store_city: data?.store_city || DEFAULT_STORE_SETTINGS.store_city,
    store_address: data?.store_address ?? DEFAULT_STORE_SETTINGS.store_address,
    instagram_url: data?.instagram_url || DEFAULT_STORE_SETTINGS.instagram_url,
    facebook_url: data?.facebook_url || DEFAULT_STORE_SETTINGS.facebook_url,
    tiktok_url: data?.tiktok_url || DEFAULT_STORE_SETTINGS.tiktok_url,
    delivery_fee_tunis: Number(
      data?.delivery_fee_tunis ?? DEFAULT_STORE_SETTINGS.delivery_fee_tunis,
    ),
    delivery_fee_other: Number(
      data?.delivery_fee_other ?? DEFAULT_STORE_SETTINGS.delivery_fee_other,
    ),
    free_delivery_threshold:
      data?.free_delivery_threshold == null ? null : Number(data.free_delivery_threshold),
  }
}

export async function fetchCheckoutSettings() {
  const settings = await fetchPublicStoreSettings()
  return {
    delivery_fee_tunis: settings.delivery_fee_tunis,
    delivery_fee_other: settings.delivery_fee_other,
    free_delivery_threshold: settings.free_delivery_threshold,
  }
}

export function calculateDeliveryFee(governorate, subtotal, settings, hasItems = true) {
  if (!governorate || !hasItems) return 0

  const threshold = settings?.free_delivery_threshold
  if (threshold != null && Number(subtotal) >= Number(threshold)) return 0

  const fee = TUNIS_AREA.includes(governorate)
    ? settings?.delivery_fee_tunis
    : settings?.delivery_fee_other

  return Number.isFinite(Number(fee)) && Number(fee) >= 0 ? Number(fee) : 0
}
