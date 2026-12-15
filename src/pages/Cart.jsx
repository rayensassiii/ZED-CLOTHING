import { Link } from 'react-router-dom'
import { Minus, Plus, X, ArrowRight, ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../lib/utils'

export default function Cart() {
  const { items, subtotal, updateQty, removeItem } = useCart()
  const delivery = 0
  const total = subtotal + delivery

  return (
    <div className="pt-[72px] md:pt-[80px]">
      <section className="border-b border-[#D9D6D1]">
        <div className="container-zed py-12 md:py-16">
          <p className="label-caps text-stone mb-4 flex items-center gap-4">
            <span className="inline-block w-8 h-px bg-stone/60" />
            Votre sélection
          </p>
          <h1 className="font-display text-[56px] sm:text-[80px] leading-[0.86] text-ink">PANIER</h1>
        </div>
      </section>

      <section className="container-zed py-10 md:py-14">
        {items.length === 0 ? (
          <div className="py-20 text-center border border-[#D9D6D1]">
            <ShoppingBag size={32} strokeWidth={1} className="mx-auto text-stone mb-5" />
            <p className="font-display text-[40px] text-ink mb-3">VOTRE PANIER EST VIDE</p>
            <p className="text-[14px] text-[#666] mb-8">Les pièces que vous ajoutez apparaîtront ici.</p>
            <Link to="/shop" className="btn-primary">Découvrir la collection</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-8">
              <div className="hidden md:grid grid-cols-[1fr_120px_140px_120px_40px] gap-4 pb-4 border-b border-[#D9D6D1] text-[10px] tracking-[0.16em] uppercase text-stone">
                <span>Produit</span>
                <span>Prix</span>
                <span>Quantité</span>
                <span className="text-right">Total</span>
                <span />
              </div>

              <ul className="divide-y divide-[#D9D6D1]">
                {items.map((item) => (
                  <li key={item.key} className="py-6 grid grid-cols-[100px_1fr] md:grid-cols-[100px_1fr_120px_140px_120px_40px] gap-4 md:gap-4 items-start md:items-center">
                    <Link to={`/product/${item.slug}`} className="block aspect-[3/4] bg-[#E8E5E0] overflow-hidden">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                      ) : (
                        <div className="w-full h-full" />
                      )}
                    </Link>

                    <div className="md:pr-4">
                      <p className="text-[10px] tracking-[0.16em] uppercase text-stone mb-1">{item.category}</p>
                      <Link to={`/product/${item.slug}`} className="text-[15px] font-medium text-ink hover:opacity-70 transition-opacity">
                        {item.name}
                      </Link>
                      <p className="mt-2 text-[13px] text-[#666]">
                        Couleur: {item.color} <span className="mx-2 text-[#C9C6C1]">/</span> Taille: {item.size}
                      </p>
                      <p className="mt-2 text-[13px] text-ink md:hidden">{formatPrice(item.price)}</p>
                      <button
                        onClick={() => removeItem(item.key)}
                        className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-stone hover:text-ink transition-colors md:hidden"
                      >
                        <X size={13} /> Retirer
                      </button>
                    </div>

                    <p className="hidden md:block text-[14px] text-ink">{formatPrice(item.price)}</p>

                    <div className="hidden md:flex">
                      <div className="inline-flex items-center border border-[#D0CCC7]">
                        <button
                          onClick={() => updateQty(item.key, item.quantity - 1)}
                          className="w-10 h-10 flex items-center justify-center text-ink hover:bg-[#ECEAE6] transition-colors"
                          aria-label={`Diminuer la quantité de ${item.name}`}
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-10 text-center text-[13px] tabular-nums">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.key, item.quantity + 1)}
                          className="w-10 h-10 flex items-center justify-center text-ink hover:bg-[#ECEAE6] transition-colors"
                          aria-label={`Augmenter la quantité de ${item.name}`}
                          disabled={typeof item.maxStock === 'number' && item.quantity >= item.maxStock}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>

                    <p className="hidden md:block text-[14px] text-ink text-right tabular-nums">
                      {formatPrice(item.price * item.quantity)}
                    </p>

                    <button
                      onClick={() => removeItem(item.key)}
                      className="hidden md:inline-flex justify-self-end items-center justify-center w-9 h-9 text-stone hover:text-ink transition-colors"
                      aria-label={`Retirer ${item.name}`}
                    >
                      <X size={16} strokeWidth={1.4} />
                    </button>

                    {/* Mobile qty + total */}
                    <div className="col-span-2 md:hidden flex items-center justify-between gap-4 mt-1">
                      <div className="inline-flex items-center border border-[#D0CCC7]">
                        <button
                          onClick={() => updateQty(item.key, item.quantity - 1)}
                          className="w-10 h-10 flex items-center justify-center text-ink hover:bg-[#ECEAE6]"
                          aria-label="Diminuer"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-10 text-center text-[13px] tabular-nums">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.key, item.quantity + 1)}
                          className="w-10 h-10 flex items-center justify-center text-ink hover:bg-[#ECEAE6]"
                          aria-label="Augmenter"
                          disabled={typeof item.maxStock === 'number' && item.quantity >= item.maxStock}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <p className="text-[14px] font-medium text-ink tabular-nums">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="pt-8">
                <Link to="/shop" className="inline-flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase text-stone hover:text-ink transition-colors border-b border-transparent hover:border-ink pb-1">
                  <ArrowRight size={13} className="rotate-180" />
                  Continuer vos achats
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="bg-[#ECEAE6] p-6 md:p-8 lg:sticky lg:top-28">
                <h2 className="text-[12px] font-medium tracking-[0.18em] uppercase text-ink mb-6">Récapitulatif</h2>
                <div className="space-y-4 text-[14px]">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#666]">Sous-total</span>
                    <span className="text-ink tabular-nums">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#666]">Livraison</span>
                    <span className="text-ink">{delivery > 0 ? formatPrice(delivery) : 'Calculée à la commande'}</span>
                  </div>
                  <div className="h-px bg-[#D0CCC7] my-2" />
                  <div className="flex items-center justify-between gap-4 text-[15px]">
                    <span className="text-ink font-medium">Total</span>
                    <span className="text-ink font-medium tabular-nums">{formatPrice(total)}</span>
                  </div>
                </div>
                <p className="mt-5 text-[12px] leading-relaxed text-[#666]">
                  Paiement à la livraison (Cash on Delivery). Disponible sur toute la Tunisie.
                </p>
                <Link to="/checkout" className="btn-primary w-full justify-center mt-8">
                  Passer la commande
                </Link>
                <p className="mt-4 text-[11px] text-stone text-center">
                  Taxes incluses. Frais de livraison confirmés à l'étape suivante.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
