import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Truck, ShieldCheck, Package } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { listProducts } from '../services/products'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1523398002811-999ca8dec234?q=80&w=2000&auto=format&fit=crop'
const BRAND_IMAGE =
  'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=1400&auto=format&fit=crop'
const EDITORIAL_IMAGE =
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1600&auto=format&fit=crop'

export default function Home() {
  const [products, setProducts] = useState([])
  useEffect(() => {
    let mounted = true
    listProducts().then((data) => { if (mounted) setProducts(data || []) }).catch(() => {})
    return () => { mounted = false }
  }, [])
  const newArrivals = (products.filter((p) => p.is_new).length ? products.filter((p) => p.is_new) : products).slice(0, 4)
  const featured = (products.filter((p) => p.is_featured).length ? products.filter((p) => p.is_featured) : products).slice(0, 3)

  return (
    <div className="bg-paper">
      {/* HERO */}
      <section className="relative min-h-[100svh] flex items-end overflow-hidden bg-ink">
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE}
            alt="Homme portant un vêtement streetwear — ambiance urbaine (photo placeholder)"
            className="w-full h-full object-cover object-[center_30%] grayscale-[15%] contrast-[1.05]"
            fetchPriority="high"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
        </div>

        <div className="relative container-zed pb-16 md:pb-24 pt-32 min-h-[100svh] flex flex-col justify-end">
          <div className="max-w-[980px]">
            <p className="label-caps text-paper/75 mb-6 animate-fade-up flex items-center gap-4">
              <span className="inline-block w-8 h-px bg-paper/60" />
              Tunisian Men's Wear
            </p>
            <h1 className="font-display text-paper text-[56px] sm:text-[84px] md:text-[112px] lg:text-[138px] leading-[0.86] tracking-[0.01em] animate-fade-up delay-100">
              NOT JUST
              <br />
              CLOTHING.
              <br />
              <span className="text-paper/65">IT'S YOUR</span>
              <br />
              IDENTITY.
            </h1>
            <div className="mt-10 md:mt-12 flex flex-col sm:flex-row sm:items-end gap-8 sm:gap-12 animate-fade-up delay-300">
              <Link
                to="/shop"
                className="inline-flex items-center gap-4 bg-paper text-ink px-8 py-5 text-[11px] font-medium tracking-[0.22em] uppercase hover:bg-transparent hover:text-paper border border-paper transition-colors duration-300 w-fit"
              >
                Découvrir la collection
                <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
              <p className="text-paper/70 text-[14px] leading-relaxed max-w-xs">
                Hoodies. Sweatshirts. Pullovers.
                <br />
                Conçus pour l'homme qui sait qui il est.
              </p>
            </div>
          </div>

          <div className="absolute right-6 md:right-10 lg:right-16 bottom-16 md:bottom-24 hidden md:flex items-center gap-4 text-paper/60 animate-fade-in delay-600">
            <span className="text-[10px] tracking-[0.28em] uppercase [writing-mode:vertical-rl] rotate-180">
              Scroll
            </span>
            <span className="w-px h-16 bg-paper/30 relative overflow-hidden">
              <span className="absolute top-0 left-0 w-full h-6 bg-paper/70 animate-[fadeUp_1.6s_ease-in-out_infinite]" />
            </span>
          </div>
        </div>

        {/* Side tag */}
        <div className="absolute top-28 md:top-32 right-6 md:right-10 lg:right-16 hidden lg:block animate-fade-in delay-500">
          <p className="text-paper/60 text-[10px] tracking-[0.24em] uppercase [writing-mode:vertical-rl]">
            Collection 2026 — Tunisie
          </p>
        </div>
      </section>

      {/* TRUST BAR */}
      <div className="border-b border-[#D9D6D1] bg-paper">
        <div className="container-zed py-5 md:py-6 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <div className="flex items-center gap-4">
            <Truck size={18} strokeWidth={1.3} className="text-ink shrink-0" />
            <p className="text-[11px] tracking-[0.12em] uppercase text-[#555]">
              Livraison sur toute la Tunisie
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Package size={18} strokeWidth={1.3} className="text-ink shrink-0" />
            <p className="text-[11px] tracking-[0.12em] uppercase text-[#555]">
              Paiement à la livraison (COD)
            </p>
          </div>
          <div className="flex items-center gap-4">
            <ShieldCheck size={18} strokeWidth={1.3} className="text-ink shrink-0" />
            <p className="text-[11px] tracking-[0.12em] uppercase text-[#555]">
              Qualité premium, coupes maîtrisées
            </p>
          </div>
        </div>
      </div>

      {/* NEW ARRIVALS */}
      <section className="py-20 md:py-28">
        <div className="container-zed">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-16">
            <div>
              <p className="label-caps text-stone mb-4 flex items-center gap-4">
                <span className="inline-block w-8 h-px bg-stone/60" />
                Nouveautés
              </p>
              <h2 className="font-display text-[48px] sm:text-[64px] md:text-[80px] leading-[0.9] text-ink">
                JUST DROPPED
              </h2>
            </div>
            <Link
              to="/shop?filter=new"
              className="group inline-flex items-center gap-3 text-[11px] tracking-[0.2em] uppercase font-medium text-ink pb-1 border-b border-ink/30 hover:border-ink transition-colors w-fit"
            >
              Voir tout
              <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {newArrivals.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* BRAND MANIFESTO */}
      <section className="bg-ink text-paper overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[640px]">
          <div className="relative min-h-[420px] lg:min-h-full overflow-hidden">
            <img
              src={BRAND_IMAGE}
              alt="Silhouette masculine en noir et blanc — style éditorial (photo placeholder)"
              className="absolute inset-0 w-full h-full object-cover object-center grayscale"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black/20" />
            <div className="absolute bottom-6 left-6 md:bottom-10 md:left-10">
              <p className="text-[10px] tracking-[0.24em] uppercase text-paper/70">
                ZED / Tunis / 2026
              </p>
            </div>
          </div>
          <div className="flex items-center px-6 sm:px-10 md:px-16 lg:px-20 xl:px-28 py-16 md:py-24">
            <div className="max-w-xl">
              <p className="label-caps text-[#888] mb-6 flex items-center gap-4">
                <span className="inline-block w-8 h-px bg-[#666]" />
                La marque
              </p>
              <h2 className="font-display text-[52px] sm:text-[68px] md:text-[84px] leading-[0.88] tracking-[0.01em] mb-8">
                MOINS DE BRUIT.
                <br />
                <span className="text-[#888]">PLUS DE</span>
                <br />
                PRÉSENCE.
              </h2>
              <div className="space-y-5 text-[15px] leading-[1.85] text-[#C2C2C2]">
                <p>
                  ZED est née d'une conviction simple : un homme n'a pas besoin d'en faire trop pour se faire remarquer. Une coupe juste. Une matière honnête. Une silhouette qui affirme.
                </p>
                <p>
                  Conçue en Tunisie pour la nouvelle génération, chaque pièce ZED est pensée pour durer, se porter, et devenir une signature.
                </p>
              </div>
              <div className="mt-10">
                <Link to="/about" className="btn-ghost-light">
                  Découvrir ZED
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="py-20 md:py-28">
        <div className="container-zed">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-16">
            <div>
              <p className="label-caps text-stone mb-4 flex items-center gap-4">
                <span className="inline-block w-8 h-px bg-stone/60" />
                Catégories
              </p>
              <h2 className="font-display text-[48px] sm:text-[64px] md:text-[80px] leading-[0.9] text-ink">
                L'ESSENTIEL
              </h2>
            </div>
            <p className="text-[14px] text-[#666] max-w-sm leading-relaxed md:text-right">
              Trois pièces. Une identité. Le vestiaire masculin, réduit à l'essentiel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
            {[
              {
                name: 'Hoodies',
                label: '01',
                image:
                  'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1200&auto=format&fit=crop',
              },
              {
                name: 'Sweatshirts',
                label: '02',
                image:
                  'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=1200&auto=format&fit=crop',
              },
              {
                name: 'Pullovers',
                label: '03',
                image:
                  'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?q=80&w=1200&auto=format&fit=crop',
              },
            ].map((cat) => (
              <Link
                key={cat.name}
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group relative aspect-[3/4] overflow-hidden bg-[#D8D5D0] block"
              >
                <img
                  src={cat.image}
                  alt={`${cat.name} ZED (photo placeholder)`}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-between">
                  <span className="text-paper/70 text-[11px] tracking-[0.2em] font-medium">
                    {cat.label}
                  </span>
                  <div className="flex items-end justify-between gap-4">
                    <h3 className="font-display text-paper text-[42px] sm:text-[48px] leading-[0.9] tracking-[0.01em]">
                      {cat.name.toUpperCase()}
                    </h3>
                    <span className="w-10 h-10 border border-paper/50 flex items-center justify-center text-paper group-hover:bg-paper group-hover:text-ink transition-all duration-300 shrink-0 mb-1">
                      <ArrowRight size={16} strokeWidth={1.4} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED / EDITORIAL */}
      <section className="pb-20 md:pb-28">
        <div className="container-zed">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <p className="label-caps text-stone mb-4 flex items-center gap-4">
                <span className="inline-block w-8 h-px bg-stone/60" />
                Sélection
              </p>
              <h2 className="font-display text-[48px] sm:text-[64px] md:text-[76px] leading-[0.9] text-ink mb-6">
                LES PIÈCES
                <br />
                SIGNATURE
              </h2>
              <p className="text-[15px] leading-[1.85] text-[#5E5E5E] max-w-md mb-8">
                Des coupes nettes, des matières choisies, des couleurs qui traversent le temps. Chaque pièce est conçue pour devenir un réflexe.
              </p>
              <Link
                to="/shop"
                className="group inline-flex items-center gap-3 text-[11px] tracking-[0.2em] uppercase font-medium text-ink pb-1 border-b border-ink/30 hover:border-ink transition-colors"
              >
                Toute la collection
                <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <div className="mt-14 hidden lg:block relative aspect-[4/5] overflow-hidden bg-[#D8D5D0]">
                <img
                  src={EDITORIAL_IMAGE}
                  alt="Lookbook ZED — style streetwear masculin (photo placeholder)"
                  className="absolute inset-0 w-full h-full object-cover grayscale-[20%]"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <div className="absolute bottom-6 left-6">
                  <p className="text-paper/80 text-[10px] tracking-[0.22em] uppercase">
                    Lookbook 2026
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-12">
                {featured.map((product, i) => (
                  <div key={product.id} className={i === 2 ? 'sm:col-span-2 sm:max-w-[calc(50%-12px)]' : ''}>
                    <ProductCard product={product} index={i} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATEMENT BANNER */}
      <section className="relative py-28 md:py-40 bg-ink overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1507680434567-5739c80be1ac?q=80&w=2000&auto=format&fit=crop"
            alt="Ambiance urbaine nocturne (photo placeholder)"
            className="w-full h-full object-cover grayscale opacity-30"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <div className="relative container-zed text-center">
          <p className="label-caps text-paper/60 mb-6">ZED — Tunisia</p>
          <h2 className="font-display text-paper text-[52px] sm:text-[80px] md:text-[120px] lg:text-[150px] leading-[0.85] tracking-[0.01em] mx-auto">
            WEAR YOUR
            <br />
            <span className="text-paper/40">IDENTITY.</span>
          </h2>
          <div className="mt-12">
            <Link
              to="/shop"
              className="inline-flex items-center gap-4 border border-paper/60 text-paper px-8 py-5 text-[11px] font-medium tracking-[0.22em] uppercase hover:bg-paper hover:text-ink transition-colors duration-300"
            >
              Acheter maintenant
              <ArrowRight size={16} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>

      {/* VALUE PROPS / DELIVERY NOTE */}
      <section className="py-16 md:py-20 border-b border-[#D9D6D1]">
        <div className="container-zed grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          <div className="md:pr-8 md:border-r md:border-[#D9D6D1]">
            <p className="font-display text-[28px] text-ink mb-3">01</p>
            <h3 className="text-[13px] font-medium tracking-[0.14em] uppercase text-ink mb-3">
              Qualité d'abord
            </h3>
            <p className="text-[14px] leading-relaxed text-[#666]">
              Des matières sélectionnées, des finitions propres, des pièces faites pour tenir dans le temps.
            </p>
          </div>
          <div className="md:px-4 md:border-r md:border-[#D9D6D1]">
            <p className="font-display text-[28px] text-ink mb-3">02</p>
            <h3 className="text-[13px] font-medium tracking-[0.14em] uppercase text-ink mb-3">
              Livraison Tunisie
            </h3>
            <p className="text-[14px] leading-relaxed text-[#666]">
              Nous livrons sur tout le territoire tunisien. Simple, rapide, fiable.
            </p>
          </div>
          <div className="md:pl-4">
            <p className="font-display text-[28px] text-ink mb-3">03</p>
            <h3 className="text-[13px] font-medium tracking-[0.14em] uppercase text-ink mb-3">
              Paiement à la livraison
            </h3>
            <p className="text-[14px] leading-relaxed text-[#666]">
              Commandez en toute confiance. Vous payez uniquement à la réception de votre commande.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

