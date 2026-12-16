import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from 'lucide-react'
import { formatPrice, getProductTotalStock } from '../lib/utils'
import { useCart } from '../context/CartContext'
import ProductCard from '../components/ProductCard'
import { getProductBySlug as fetchProductBySlug, listProducts } from '../services/products'

export default function ProductDetails() {
  const { slug } = useParams()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(true)

  const [selectedColor, setSelectedColor] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [qty, setQty] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const [justAdded, setJustAdded] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    setLoading(true)
    Promise.all([fetchProductBySlug(slug), listProducts()])
      .then(([p, all]) => {
        if (!mounted) return
        setProduct(p)
        setAllProducts(all || [])
      })
      .catch(() => {
        if (mounted) setProduct(null)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => { mounted = false }
  }, [slug])

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors?.[0]?.name || '')
      setSelectedSize('')
      setQty(1)
      setActiveImage(0)
      setError('')
    }
  }, [product])

  const selectedVariant = useMemo(() => {
    if (!product || !selectedColor || !selectedSize) return null
    return product.variants?.find((v) => v.color === selectedColor && v.size === selectedSize) || null
  }, [product, selectedColor, selectedSize])

  const maxStock = selectedVariant ? Number(selectedVariant.stock) || 0 : null
  const safeQty = maxStock != null && maxStock > 0 ? Math.min(qty, maxStock) : qty
  const isOutOfStock = product ? getProductTotalStock(product) <= 0 : false

  const sizeAvailability = useMemo(() => {
    if (!product) return {}
    const map = {}
    for (const size of product.sizes || []) {
      const v = product.variants?.find((vv) => vv.color === selectedColor && vv.size === size)
      map[size] = v ? Number(v.stock) || 0 : 0
    }
    return map
  }, [product, selectedColor])

  const handleAdd = () => {
    setError('')
    if (!product) return
    if (!selectedColor) { setError('Veuillez sélectionner une couleur.'); return }
    if (!selectedSize) { setError('Veuillez sélectionner une taille.'); return }
    if (!selectedVariant || maxStock <= 0) { setError('Cette combinaison est indisponible.'); return }
    if (safeQty > maxStock) { setError('Quantité supérieure au stock disponible.'); return }

    addItem({
      key: `${product.id}__${selectedColor}__${selectedSize}`,
      productId: product.id,
      variantId: selectedVariant.id,
      slug: product.slug,
      name: product.name,
      price: selectedVariant.price ?? product.base_price,
      color: selectedColor,
      size: selectedSize,
      quantity: safeQty,
      maxStock,
      image: product.images?.[0]?.url || '',
      category: product.category,
    })
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1800)
  }

  if (loading) {
    return (
      <div className="pt-[72px] md:pt-[80px]">
        <div className="container-zed py-24 text-center">
          <p className="text-[13px] tracking-[0.16em] uppercase text-stone">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="pt-[72px] md:pt-[80px]">
        <div className="container-zed py-24 text-center">
          <p className="font-display text-[48px] text-ink mb-4">PRODUIT INTROUVABLE</p>
          <p className="text-[#666] mb-8">Ce produit n'existe pas ou n'est plus disponible.</p>
          <Link to="/shop" className="btn-primary">Retour à la boutique</Link>
        </div>
      </div>
    )
  }

  const related = allProducts
    .filter((p) => p.id !== product.id && p.is_active && p.category === product.category)
    .slice(0, 4)
  const images = product.images?.length ? product.images : [{ url: '', alt: product.name }]

  return (
    <div className="pt-[72px] md:pt-[80px]">
      <div className="container-zed py-6 md:py-8">
        <Link to="/shop" className="inline-flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase text-stone hover:text-ink transition-colors">
          <ArrowLeft size={14} />
          Retour à la boutique
        </Link>
      </div>

      <section className="container-zed pb-16 md:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        <div className="lg:col-span-7">
          <div className="grid grid-cols-1 sm:grid-cols-[84px_1fr] gap-4">
            <div className="order-2 sm:order-1 flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`relative w-20 h-24 sm:w-full sm:h-[100px] shrink-0 overflow-hidden bg-[#E8E5E0] border transition-colors ${activeImage === idx ? 'border-ink' : 'border-transparent hover:border-[#BDBAB5]'}`}
                  aria-label={`Voir l'image ${idx + 1}`}
                  aria-pressed={activeImage === idx}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
            <div className="order-1 sm:order-2 relative aspect-[3/4] bg-[#E8E5E0] overflow-hidden">
              <img src={images[activeImage]?.url} alt={images[activeImage]?.alt || product.name} className="absolute inset-0 w-full h-full object-cover" />
              {product.is_new && (
                <span className="absolute top-4 left-4 bg-paper text-ink text-[9px] font-medium tracking-[0.18em] uppercase px-3 py-2">Nouveau</span>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <p className="label-caps text-stone mb-3">{product.category}</p>
          <h1 className="font-display text-[48px] sm:text-[60px] md:text-[72px] leading-[0.9] text-ink mb-4">{product.name.toUpperCase()}</h1>
          <p className="text-[20px] text-ink tracking-wide mb-6">{formatPrice(product.base_price)}</p>
          <div className="h-px bg-[#D9D6D1] mb-6" />
          <p className="text-[14px] leading-[1.9] text-[#5E5E5E] mb-8">{product.description}</p>

          <div className="mb-7">
            <div className="flex items-center justify-between gap-4 mb-3">
              <p className="field-label !mb-0">Couleur</p>
              <p className="text-[12px] text-ink">{selectedColor}</p>
            </div>
            <div className="flex items-center gap-3">
              {product.colors?.map((c) => {
                const active = selectedColor === c.name
                return (
                  <button
                    key={c.name}
                    onClick={() => { setSelectedColor(c.name); setSelectedSize(''); setError('') }}
                    className={`relative w-9 h-9 rounded-full border transition-all ${active ? 'border-ink scale-[1.05]' : 'border-[#CFCBC6] hover:border-[#888]'}`}
                    style={{ backgroundColor: c.hex }}
                    aria-label={`Couleur ${c.name}`}
                    aria-pressed={active}
                    title={c.name}
                  >
                    {active && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <Check size={14} style={{ color: c.hex === '#111111' || c.hex === '#6B6A58' ? '#F4F2ED' : '#111111' }} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mb-7">
            <div className="flex items-center justify-between gap-4 mb-3">
              <p className="field-label !mb-0">Taille</p>
              <p className="text-[11px] text-stone">Guide des tailles — bientôt disponible</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes?.map((size) => {
                const available = (sizeAvailability[size] || 0) > 0
                const active = selectedSize === size
                return (
                  <button
                    key={size}
                    onClick={() => { if (available) { setSelectedSize(size); setError(''); setQty(1) } }}
                    disabled={!available}
                    className={`min-w-[52px] h-11 px-3 text-[12px] tracking-[0.06em] border transition-colors ${active ? 'bg-ink text-paper border-ink' : available ? 'bg-transparent text-ink border-[#D0CCC7] hover:border-ink' : 'bg-transparent text-[#B5B2AD] border-[#E3E0DB] line-through cursor-not-allowed'}`}
                    aria-pressed={active}
                    aria-label={`Taille ${size}${!available ? ' indisponible' : ''}`}
                  >
                    {size}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mb-8 flex flex-col sm:flex-row sm:items-end gap-6">
            <div>
              <p className="field-label">Quantité</p>
              <div className="inline-flex items-center border border-[#D0CCC7]">
                <button onClick={() => setQty((q) => Math.max(1, Math.min(q, maxStock ?? q) - 1))} className="w-11 h-11 flex items-center justify-center text-ink hover:bg-[#ECEAE6] transition-colors" aria-label="Diminuer la quantité">
                  <Minus size={14} />
                </button>
                <span className="w-12 text-center text-[14px] text-ink tabular-nums">{safeQty}</span>
                <button onClick={() => setQty((q) => (maxStock ? Math.min(maxStock, Math.min(q, maxStock) + 1) : q + 1))} className="w-11 h-11 flex items-center justify-center text-ink hover:bg-[#ECEAE6] transition-colors" aria-label="Augmenter la quantité" disabled={maxStock !== null && safeQty >= maxStock}>
                  <Plus size={14} />
                </button>
              </div>
            </div>
            <div className="pb-2 text-[12px]">
              {isOutOfStock ? (
                <span className="text-[#A06055]">Produit épuisé</span>
              ) : selectedVariant ? (
                maxStock > 0 ? (
                  <span className="text-[#5E7A6A]">{maxStock <= 3 ? `Plus que ${maxStock} en stock` : 'En stock'}</span>
                ) : (
                  <span className="text-[#A06055]">Indisponible pour cette combinaison</span>
                )
              ) : (
                <span className="text-stone">Sélectionnez une taille pour voir la disponibilité</span>
              )}
            </div>
          </div>

          {error && <p className="mb-4 text-[13px] text-[#B14A3A]">{error}</p>}

          <button onClick={handleAdd} disabled={isOutOfStock} className="btn-primary w-full justify-center">
            <ShoppingBag size={16} strokeWidth={1.5} />
            {justAdded ? 'Ajouté au panier' : 'Ajouter au panier'}
          </button>

          <div className="mt-6 space-y-3 pt-6 border-t border-[#D9D6D1] text-[13px] text-[#666]">
            <p><span className="text-ink">Paiement :</span> Cash on Delivery (paiement à la livraison).</p>
            <p><span className="text-ink">Livraison :</span> sur toute la Tunisie.</p>
            <p><span className="text-ink">Échange :</span> contactez-nous sous 48h après réception.</p>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-[#D9D6D1] py-16 md:py-20">
          <div className="container-zed">
            <div className="flex items-end justify-between gap-6 mb-10">
              <div>
                <p className="label-caps text-stone mb-3">Vous aimerez aussi</p>
                <h2 className="font-display text-[40px] sm:text-[56px] leading-[0.9] text-ink">AUTRES PIÈCES</h2>
              </div>
              <Link to="/shop" className="text-[11px] tracking-[0.16em] uppercase text-ink border-b border-ink/30 pb-1 hover:border-ink">Voir tout</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
