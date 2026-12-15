import { Link, useLocation } from 'react-router-dom'
import { CheckCircle2, Package, Phone, MapPin } from 'lucide-react'
import { formatPrice } from '../lib/utils'
import { getLocalOrderByReference } from '../services/orders'

export default function OrderConfirmation() {
  const location = useLocation()
  const stateOrder = location.state?.order || null
  const params = new URLSearchParams(location.search)
  const ref = params.get('ref')
  const order = stateOrder || (ref ? getLocalOrderByReference(ref) : null)

  if (!order) {
    return (
      <div className="pt-[72px] md:pt-[80px]">
        <div className="container-zed py-24 text-center max-w-2xl mx-auto">
          <p className="label-caps text-stone mb-4">Confirmation</p>
          <h1 className="font-display text-[52px] sm:text-[72px] leading-[0.9] text-ink mb-6">AUCUNE COMMANDE</h1>
          <p className="text-[15px] leading-[1.85] text-[#666] mb-8">
            Nous n'avons pas trouvé de confirmation de commande. Si vous venez de passer commande, vérifiez votre stockage local ou contactez-nous.
          </p>
          <Link to="/shop" className="btn-primary">Retour à la boutique</Link>
        </div>
      </div>
    )
  }

  const isLocal = order.storage === 'local' || location.state?.persisted === 'local'

  return (
    <div className="pt-[72px] md:pt-[80px]">
      <section className="border-b border-[#D9D6D1]">
        <div className="container-zed py-14 md:py-20 max-w-4xl">
          <div className="flex items-start gap-4 mb-6">
            <CheckCircle2 size={28} strokeWidth={1.4} className="text-[#3D6B57] mt-1 shrink-0" />
            <div>
              <p className="label-caps text-stone mb-3">Commande confirmée</p>
              <h1 className="font-display text-[48px] sm:text-[72px] leading-[0.88] text-ink">
                MERCI.
              </h1>
            </div>
          </div>
          <p className="text-[15px] leading-[1.85] text-[#5E5E5E] max-w-2xl">
            Votre commande a bien été enregistrée. Nous vous contacterons par téléphone pour confirmer la livraison. Le paiement se fait à la réception.
          </p>
          {isLocal && (
            <p className="mt-4 text-[12px] text-[#7A6A52] bg-[#F3F0E8] border border-[#E3DDD1] px-4 py-3 inline-block">
              Note dev : commande enregistrée localement (Supabase non configuré). En production, elle sera enregistrée dans la base de données.
            </p>
          )}
        </div>
      </section>

      <section className="container-zed py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <div className="border border-[#D9D6D1] p-6 md:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D9D6D1]">
              <div>
                <p className="text-[10px] tracking-[0.16em] uppercase text-stone mb-1">Référence</p>
                <p className="text-[18px] font-medium text-ink tracking-wide">{order.reference}</p>
              </div>
              <div className="sm:text-right">
                <p className="text-[10px] tracking-[0.16em] uppercase text-stone mb-1">Statut</p>
                <span className="inline-flex px-3 py-1.5 bg-[#ECEAE6] text-[11px] tracking-[0.1em] uppercase text-ink">
                  En attente
                </span>
              </div>
            </div>

            <ul className="divide-y divide-[#E6E3DE]">
              {order.items.map((item, idx) => (
                <li key={idx} className="py-5 flex gap-4">
                  <div className="w-16 h-20 bg-[#E8E5E0] overflow-hidden shrink-0">
                    {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] text-ink">{item.name}</p>
                    <p className="text-[12px] text-stone mt-1">{item.color} / {item.size}</p>
                    <p className="text-[12px] text-stone mt-1">Qté : {item.quantity}</p>
                  </div>
                  <p className="text-[14px] text-ink tabular-nums">{formatPrice(item.line_total)}</p>
                </li>
              ))}
            </ul>

            <div className="pt-5 border-t border-[#D9D6D1] space-y-3 text-[14px]">
              <div className="flex justify-between"><span className="text-[#666]">Sous-total</span><span className="tabular-nums">{formatPrice(order.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-[#666]">Livraison</span><span className="tabular-nums">{formatPrice(order.delivery_fee)}</span></div>
              <div className="flex justify-between text-[16px] font-medium pt-3 border-t border-[#D9D6D1]"><span>Total</span><span className="tabular-nums">{formatPrice(order.total)}</span></div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="border border-[#D9D6D1] p-6">
            <p className="label-caps text-stone mb-5">Livraison</p>
            {order.customer_name ? (
              <div className="space-y-4 text-[14px]">
                <div className="flex gap-3">
                  <Package size={16} className="text-ink mt-0.5 shrink-0" />
                  <div>
                    <p className="text-ink font-medium">{order.customer_name}</p>
                    <p className="text-[#666] mt-1 leading-relaxed">
                      {order.customer_address}<br />
                      {order.customer_city}, {order.customer_governorate}<br />
                      Tunisie
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone size={16} className="text-ink mt-0.5 shrink-0" />
                  <p className="text-[#666]">{order.customer_phone}</p>
                </div>
                <div className="flex gap-3">
                  <MapPin size={16} className="text-ink mt-0.5 shrink-0" />
                  <p className="text-[#666]">Paiement à la livraison (Cash on Delivery)</p>
                </div>
              </div>
            ) : (
              <p className="text-[13px] leading-relaxed text-[#666]">
                Commande enregistrée. Les coordonnées de livraison ne sont pas conservées sur cet appareil.
              </p>
            )}
          </div>

          {order.notes ? (
            <div className="border border-[#D9D6D1] p-6">
              <p className="label-caps text-stone mb-3">Note</p>
              <p className="text-[14px] text-[#666] leading-relaxed">{order.notes}</p>
            </div>
          ) : null}

          <div className="pt-2">
            <Link to="/shop" className="btn-primary w-full justify-center">Continuer vos achats</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
