import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X, Search } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { CATEGORIES } from '../data/products'
import { listProducts } from '../services/products'

const SORTS = [
  { value: 'newest', label: 'Nouveautés' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' },
]

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') || 'Tous'
  const initialFilter = searchParams.get('filter') || ''

  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [category, setCategory] = useState(initialCategory)
  const [sort, setSort] = useState('newest')
  const [query, setQuery] = useState('')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    listProducts()
      .then((data) => { if (mounted) { setAllProducts(data); setLoadError('') } })
      .catch((err) => { if (mounted) setLoadError(err.message || 'Erreur de chargement.') })
      .finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    const c = searchParams.get('category')
    if (c) setCategory(c)
  }, [searchParams])

  const products = useMemo(() => {
    let list = [...allProducts].filter((p) => p.is_active)
    if (initialFilter === 'new') list = list.filter((p) => p.is_new)
    if (category && category !== 'Tous') list = list.filter((p) => p.category === category)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q),
      )
    }
    switch (sort) {
      case 'price-asc':
        list.sort((a, b) => a.base_price - b.base_price)
        break
      case 'price-desc':
        list.sort((a, b) => b.base_price - a.base_price)
        break
      case 'newest':
      default:
        list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    }
    return list
  }, [allProducts, category, sort, query, initialFilter])

  const selectCategory = (c) => {
    setCategory(c)
    const next = new URLSearchParams(searchParams)
    if (c === 'Tous') next.delete('category')
    else next.set('category', c)
    next.delete('filter')
    setSearchParams(next, { replace: true })
  }

  const clearFilters = () => {
    setCategory('Tous')
    setQuery('')
    setSort('newest')
    setSearchParams({}, { replace: true })
  }

  const hasActiveFilters = category !== 'Tous' || query.trim() || initialFilter === 'new'

  return (
    <div className="pt-[72px] md:pt-[80px]">
      {/* Header */}
      <section className="border-b border-[#D9D6D1]">
        <div className="container-zed py-12 md:py-20">
          <p className="label-caps text-stone mb-4 flex items-center gap-4">
            <span className="inline-block w-8 h-px bg-stone/60" />
            Collection
          </p>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <h1 className="font-display text-[56px] sm:text-[80px] md:text-[104px] leading-[0.86] text-ink">
                LA BOUTIQUE
              </h1>
              <p className="mt-5 text-[15px] text-[#666] max-w-lg leading-relaxed">
                Des essentiels masculins, conçus pour durer. Découvrez les pièces ZED — hoodies, sweatshirts et pullovers.
              </p>
            </div>
            <p className="text-[12px] tracking-[0.14em] uppercase text-stone">
              {products.length} produit{products.length > 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <section className="border-b border-[#D9D6D1] sticky top-[72px] md:top-[80px] z-30 bg-paper/95 backdrop-blur-sm">
        <div className="container-zed py-4 md:py-5 flex items-center justify-between gap-4">
          {/* Desktop categories */}
          <div className="hidden md:flex items-center gap-6">
            {['Tous', ...CATEGORIES].map((c) => (
              <button
                key={c}
                onClick={() => selectCategory(c)}
                className={`text-[11px] tracking-[0.16em] uppercase font-medium pb-1 border-b transition-colors ${
                  category === c ? 'text-ink border-ink' : 'text-stone border-transparent hover:text-ink'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Mobile filter toggle */}
          <button
            className="md:hidden inline-flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase font-medium text-ink"
            onClick={() => setMobileFiltersOpen((v) => !v)}
          >
            <SlidersHorizontal size={16} strokeWidth={1.5} />
            Filtrer
            {category !== 'Tous' && <span className="w-1.5 h-1.5 rounded-full bg-ink" />}
          </button>

          <div className="flex items-center gap-4 md:gap-6 ml-auto">
            {/* Search */}
            <div className="hidden sm:flex items-center gap-2 border-b border-[#D0CCC7] focus-within:border-ink transition-colors">
              <Search size={15} className="text-stone" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher"
                className="bg-transparent py-2 text-[13px] w-36 lg:w-48 placeholder:text-[#A8A5A0] outline-none"
                aria-label="Rechercher un produit"
              />
              {query && (
                <button onClick={() => setQuery('')} aria-label="Effacer la recherche" className="text-stone hover:text-ink">
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Sort */}
            <div className="flex items-center gap-3">
              <label htmlFor="sort" className="hidden lg:block text-[10px] tracking-[0.16em] uppercase text-stone">
                Trier
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="text-[11px] tracking-[0.08em] uppercase font-medium bg-transparent border-b border-[#D0CCC7] py-2 pr-6 pl-0 outline-none cursor-pointer appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2712%27%20height=%2712%27%20viewBox=%270%200%2024%2024%27%20fill=%27none%27%20stroke=%27%23111111%27%20stroke-width=%271.5%27%3E%3Cpolyline%20points=%276%209%2012%2015%2018%209%27%3E%3C/polyline%3E%3C/svg%3E')] bg-no-repeat bg-[right_0_center]"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Mobile filters panel */}
        {mobileFiltersOpen && (
          <div className="md:hidden border-t border-[#E6E3DE] bg-paper">
            <div className="container-zed py-5 space-y-5">
              <div className="flex items-center gap-2 border-b border-[#D0CCC7]">
                <Search size={15} className="text-stone" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher un produit"
                  className="bg-transparent py-2.5 text-[14px] w-full placeholder:text-[#A8A5A0] outline-none"
                />
              </div>
              <div>
                <p className="label-caps text-stone mb-3">Catégorie</p>
                <div className="flex flex-wrap gap-2">
                  {['Tous', ...CATEGORIES].map((c) => (
                    <button
                      key={c}
                      onClick={() => { selectCategory(c); setMobileFiltersOpen(false) }}
                      className={`px-4 py-2.5 text-[11px] tracking-[0.12em] uppercase border transition-colors ${
                        category === c
                          ? 'bg-ink text-paper border-ink'
                          : 'bg-transparent text-ink border-[#D0CCC7]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Active filters */}
      {hasActiveFilters && (
        <div className="container-zed pt-6 flex items-center gap-3 flex-wrap">
          <span className="text-[11px] text-stone tracking-[0.08em] uppercase">Filtres :</span>
          {category !== 'Tous' && (
            <button
              onClick={() => selectCategory('Tous')}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#EAE7E2] text-[11px] tracking-[0.06em] uppercase text-ink"
            >
              {category} <X size={12} />
            </button>
          )}
          {initialFilter === 'new' && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#EAE7E2] text-[11px] tracking-[0.06em] uppercase text-ink"
            >
              Nouveautés <X size={12} />
            </button>
          )}
          {query.trim() && (
            <button
              onClick={() => setQuery('')}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#EAE7E2] text-[11px] tracking-[0.06em] uppercase text-ink"
            >
              « {query} » <X size={12} />
            </button>
          )}
          <button onClick={clearFilters} className="text-[11px] text-stone underline underline-offset-4 ml-2 hover:text-ink">
            Tout effacer
          </button>
        </div>
      )}

      {/* Grid */}
      <section className="container-zed py-10 md:py-14">
              {loading ? (
        <div className="py-24 text-center border border-[#D9D6D1]">
          <p className="text-[13px] tracking-[0.16em] uppercase text-stone">Chargement des produits...</p>
        </div>
      ) : loadError ? (
        <div className="py-24 text-center border border-[#D9D6D1]">
          <p className="font-display text-[32px] text-ink mb-3">ERREUR</p>
          <p className="text-[14px] text-[#666]">{loadError}</p>
        </div>
      ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center border border-[#D9D6D1]">
            <p className="font-display text-[40px] text-ink mb-3">AUCUN RÉSULTAT</p>
            <p className="text-[14px] text-[#666] mb-8">
              Aucun produit ne correspond à votre recherche.
            </p>
            <button onClick={clearFilters} className="btn-primary">
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </section>

      {/* Bottom note */}
      <div className="border-t border-[#D9D6D1]">
        <div className="container-zed py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-[12px] text-stone">
            Photos affichées à titre de démonstration. Les visuels produits ZED réels seront ajoutés via l'espace admin.
          </p>
          <p className="text-[11px] tracking-[0.14em] uppercase text-stone">
            Paiement à la livraison — Tunisie
          </p>
        </div>
      </div>
    </div>
  )
}



