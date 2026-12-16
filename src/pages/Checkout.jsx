import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../lib/utils'
import { GOVERNORATES, DELIVERY_FEES, isValidTunisianPhone, normalizeTunisianPhone } from '../data/tunisia'
import { createOrder } from '../services/orders'
import { calculateDeliveryFee, fetchCheckoutSettings } from '../services/settings'
import { isSupabaseConfigured } from '../lib/supabase'

const INITIAL = {
  fullName: '',
  phone: '',
  governorate: '',
  city: '',
  address: '',
  notes: '',
}

function validate(values) {
  const errors = {}
  if (!values.fullName.trim()) errors.fullName = 'Le nom complet est requis.'
  else if (values.fullName.trim().length < 3) errors.fullName = 'Veuillez entrer un nom valide.'

  if (!values.phone.trim()) errors.phone = 'Le numéro de téléphone est requis.'
  else if (!isValidTunisianPhone(values.phone)) errors.phone = 'Numéro tunisien invalide (ex: 22 345 678 ou +216 22 345 678).'

  if (!values.governorate) errors.governorate = 'Sélectionnez un gouvernorat.'
  if (!values.city.trim()) errors.city = 'La ville est requise.'
  if (!values.address.trim()) errors.address = "L'adresse de livraison est requise."
  else if (values.address.trim().length < 10) errors.address = 'Veuillez fournir une adresse plus précise.'

  return errors
}

export default function Checkout() {
  const { items, subtotal, clear } = useCart()
  const navigate = useNavigate()
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [checkoutSettings, setCheckoutSettings] = useState({
    delivery_fee_tunis: DELIVERY_FEES.tunis,
    delivery_fee_other: DELIVERY_FEES.other,
    free_delivery_threshold: null,
  })

  useEffect(() => {
    let mounted = true
    fetchCheckoutSettings()
      .then((settings) => { if (mounted) setCheckoutSettings(settings) })
      .catch(() => { /* Keep safe fallback fees if settings are unavailable. */ })
    return () => { mounted = false }
  }, [])

  const deliveryFee = useMemo(
    () => calculateDeliveryFee(values.governorate, subtotal, checkoutSettings, items.length > 0),
    [values.governorate, subtotal, checkoutSettings, items.length],
  )
  const total = subtotal + deliveryFee
  const deliveryFree = items.length > 0 && deliveryFee === 0 && Boolean(values.governorate)

  const setField = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    if (touched[name]) {
      const next = { ...values, [name]: value }
      setErrors(validate(next))
    }
  }

  const onBlur = (name) => {
    setTouched((t) => ({ ...t, [name]: true }))
    setErrors(validate(values))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setSubmitError('')
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setTouched({ fullName: true, phone: true, governorate: true, city: true, address: true, notes: true })
    if (Object.keys(nextErrors).length > 0) return
    if (items.length === 0) return

    setSubmitting(true)
    try {
      const normalizedPhone = normalizeTunisianPhone(values.phone)
      const result = await createOrder({
        customer: {
          fullName: values.fullName.trim(),
          phone: normalizedPhone,
          governorate: values.governorate,
          city: values.city.trim(),
          address: values.address.trim(),
        },
        items,
        subtotal,
        deliveryFee,
        total,
        notes: values.notes.trim(),
      })

      clear()
      navigate(`/order-confirmation?ref=${encodeURIComponent(result.order.reference)}`, {
        replace: true,
        state: { order: result.order, persisted: result.persisted },
      })
    } catch (err) {
      setSubmitError(err?.message || "Une erreur est survenue lors de la commande.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="pt-[72px] md:pt-[80px]">
      <section className="border-b border-[#D9D6D1]">
        <div className="container-zed py-12 md:py-16">
          <p className="label-caps text-stone mb-4 flex items-center gap-4">
            <span className="inline-block w-8 h-px bg-stone/60" />
            Finaliser la commande
          </p>
          <h1 className="font-display text-[56px] sm:text-[80px] leading-[0.86] text-ink">CHECKOUT</h1>
          <p className="mt-5 text-[14px] text-[#666] max-w-xl leading-relaxed">
            Paiement à la livraison uniquement. Remplissez vos informations pour confirmer la commande.
          </p>
        </div>
      </section>

      <section className="container-zed py-10 md:py-14">
        {items.length === 0 ? (
          <div className="py-20 text-center border border-[#D9D6D1]">
            <p className="font-display text-[40px] text-ink mb-3">AUCUN ARTICLE À COMMANDER</p>
            <p className="text-[14px] text-[#666] mb-8">Votre panier est vide.</p>
            <Link to="/shop" className="btn-primary">Retour à la boutique</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-7">
              <Link to="/cart" className="inline-flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase text-stone hover:text-ink transition-colors mb-8">
                <ArrowLeft size={14} />
                Retour au panier
              </Link>

              {!isSupabaseConfigured && (
                <div className="mb-8 p-4 border border-[#D8D2C4] bg-[#F3F0E8] text-[13px] leading-relaxed text-[#6A6358]">
                  <span className="font-medium text-ink">Mode développement :</span> Supabase n'est pas configuré. La commande sera enregistrée localement (sur cet appareil) pour tester le flux complet. En production, les commandes sont enregistrées dans Supabase via la fonction sécurisée create_cod_order.
                </div>
              )}

              <form onSubmit={onSubmit} noValidate className="space-y-8">
                <div>
                  <p className="label-caps text-stone mb-5">Coordonnées</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="fullName" className="field-label">Nom complet *</label>
                      <input
                        id="fullName"
                        name="fullName"
                        className={`field-input ${touched.fullName && errors.fullName ? 'error' : ''}`}
                        value={values.fullName}
                        onChange={(e) => setField('fullName', e.target.value)}
                        onBlur={() => onBlur('fullName')}
                        placeholder="Nom et prénom"
                        autoComplete="name"
                        required
                      />
                      {touched.fullName && errors.fullName && <p className="mt-2 text-[12px] text-[#B14A3A]">{errors.fullName}</p>}
                    </div>
                    <div>
                      <label htmlFor="phone" className="field-label">Téléphone *</label>
                      <input
                        id="phone"
                        name="phone"
                        className={`field-input ${touched.phone && errors.phone ? 'error' : ''}`}
                        value={values.phone}
                        onChange={(e) => setField('phone', e.target.value)}
                        onBlur={() => onBlur('phone')}
                        placeholder="+216 22 345 678"
                        autoComplete="tel"
                        inputMode="tel"
                        required
                      />
                      {touched.phone && errors.phone && <p className="mt-2 text-[12px] text-[#B14A3A]">{errors.phone}</p>}
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <p className="label-caps text-stone mb-5">Adresse de livraison</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="governorate" className="field-label">Gouvernorat *</label>
                      <select
                        id="governorate"
                        name="governorate"
                        className={`field-select ${touched.governorate && errors.governorate ? '!border-[#B14A3A]' : ''}`}
                        value={values.governorate}
                        onChange={(e) => setField('governorate', e.target.value)}
                        onBlur={() => onBlur('governorate')}
                        required
                      >
                        <option value="">Sélectionner</option>
                        {GOVERNORATES.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                      {touched.governorate && errors.governorate && <p className="mt-2 text-[12px] text-[#B14A3A]">{errors.governorate}</p>}
                    </div>
                    <div>
                      <label htmlFor="city" className="field-label">Ville *</label>
                      <input
                        id="city"
                        name="city"
                        className={`field-input ${touched.city && errors.city ? 'error' : ''}`}
                        value={values.city}
                        onChange={(e) => setField('city', e.target.value)}
                        onBlur={() => onBlur('city')}
                        placeholder="Ville / Délégation"
                        autoComplete="address-level2"
                        required
                      />
                      {touched.city && errors.city && <p className="mt-2 text-[12px] text-[#B14A3A]">{errors.city}</p>}
                    </div>
                  </div>
                  <div className="mt-6">
                    <label htmlFor="address" className="field-label">Adresse complète *</label>
                    <textarea
                      id="address"
                      name="address"
                      rows={3}
                      className={`field-input resize-y min-h-[90px] ${touched.address && errors.address ? 'error' : ''}`}
                      value={values.address}
                      onChange={(e) => setField('address', e.target.value)}
                      onBlur={() => onBlur('address')}
                      placeholder="Rue, numéro, immeuble, étage..."
                      autoComplete="street-address"
                      required
                    />
                    {touched.address && errors.address && <p className="mt-2 text-[12px] text-[#B14A3A]">{errors.address}</p>}
                  </div>
                </div>

                <div className="pt-2">
                  <p className="label-caps text-stone mb-5">Note (optionnel)</p>
                  <textarea
                    id="notes"
                    name="notes"
                    rows={3}
                    className="field-input resize-y min-h-[84px]"
                    value={values.notes}
                    onChange={(e) => setField('notes', e.target.value)}
                    placeholder="Instructions de livraison, préférence d'horaire..."
                  />
                </div>

                <div className="pt-6 border-t border-[#D9D6D1]">
                  <div className="flex items-start gap-3 p-4 bg-[#ECEAE6] mb-6">
                    <CheckCircle2 size={18} className="text-ink mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[13px] font-medium text-ink">Paiement à la livraison — Cash on Delivery</p>
                      <p className="text-[12px] text-[#666] mt-1 leading-relaxed">Vous payez en espèces à la réception de votre commande. Aucun paiement en ligne.</p>
                    </div>
                  </div>

                  {submitError && (
                    <div className="mb-5 p-4 border border-[#E6CFCB] bg-[#F9F1F0] text-[13px] text-[#8F3F33] flex gap-3">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <button type="submit" className="btn-primary w-full sm:w-auto justify-center min-w-[260px]" disabled={submitting}>
                    {submitting ? 'Confirmation...' : 'Confirmer la commande'}
                  </button>
                  <p className="mt-4 text-[12px] text-stone leading-relaxed">
                    En confirmant, vous passez une commande en paiement à la livraison. Nous vous contacterons par téléphone pour confirmer.
                  </p>
                </div>
              </form>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-[#D9D6D1] p-6 md:p-8 lg:sticky lg:top-28 bg-white/30">
                <h2 className="text-[12px] font-medium tracking-[0.18em] uppercase text-ink mb-6">Votre commande</h2>
                <ul className="divide-y divide-[#E3E0DB] mb-6">
                  {items.map((item) => (
                    <li key={item.key} className="py-4 flex gap-4">
                      <div className="w-16 h-20 bg-[#E8E5E0] overflow-hidden shrink-0">
                        {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : null}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] text-ink truncate">{item.name}</p>
                        <p className="text-[12px] text-stone mt-1">{item.color} / {item.size}</p>
                        <p className="text-[12px] text-stone mt-1">Qté: {item.quantity}</p>
                      </div>
                      <span className="text-[14px] text-ink tabular-nums whitespace-nowrap">{formatPrice(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className="space-y-3 text-[14px] border-t border-[#D9D6D1] pt-4">
                  <div className="flex justify-between"><span className="text-[#666]">Sous-total</span><span className="tabular-nums">{formatPrice(subtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-[#666]">Livraison</span><span className="tabular-nums">{deliveryFree ? 'Offerte' : deliveryFee > 0 ? formatPrice(deliveryFee) : '—'}</span></div>
                  <div className="flex justify-between text-[15px] font-medium pt-3 border-t border-[#D9D6D1]"><span>Total</span><span className="tabular-nums">{formatPrice(total)}</span></div>
                </div>
                <p className="mt-6 text-[12px] text-stone leading-relaxed">
                  Paiement : <span className="text-ink">Paiement à la livraison — Cash on Delivery</span>.
                </p>
                <p className="mt-2 text-[12px] text-stone leading-relaxed">
                  Devise : TND. Livraison sur toute la Tunisie. Les frais et le total définitifs sont recalculés côté serveur lors de la création de la commande.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
