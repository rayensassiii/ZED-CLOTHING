import { supabase, isSupabaseConfigured } from '../lib/supabase'

const DEFAULT_SETTINGS = {
  delivery_fee_tunis: 7,
  delivery_fee_other: 8,
  free_delivery_threshold: null,
}

const TUNIS_AREA = ['Tunis', 'Ariana', 'Ben Arous', 'La Manouba']

/**
 * Public checkout settings. Falls back to safe defaults when Supabase is not
 * configured or the settings row is unavailable. The order RPC remains the
 * source of truth for the final total.
 */
export async function fetchCheckoutSettings() {
  if (!isSupabaseConfigured || !supabase) return { ...DEFAULT_SETTINGS }

  const { data, error } = await supabase
    .from('store_settings')
    .select('delivery_fee_tunis, delivery_fee_other, free_delivery_threshold')
    .eq('id', 1)
    .maybeSingle()

  if (error) throw error

  return {
    delivery_fee_tunis: Number(data?.delivery_fee_tunis ?? DEFAULT_SETTINGS.delivery_fee_tunis),
    delivery_fee_other: Number(data?.delivery_fee_other ?? DEFAULT_SETTINGS.delivery_fee_other),
    free_delivery_threshold:
      data?.free_delivery_threshold == null ? null : Number(data.free_delivery_threshold),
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
