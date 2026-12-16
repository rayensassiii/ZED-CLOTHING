import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import fallbackImage from '../assets/hero.png'

const IMAGE =
  'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=1400&auto=format&fit=crop'

export default function About() {
  const [imageSrc, setImageSrc] = useState(IMAGE)

  return (
    <div className="pt-[72px] md:pt-[80px]">
      <section className="border-b border-[#D9D6D1]">
        <div className="container-zed py-12 md:py-20">
          <p className="label-caps text-stone mb-4 flex items-center gap-4">
            <span className="inline-block w-8 h-px bg-stone/60" />
            La marque
          </p>
          <h1 className="font-display text-[56px] sm:text-[80px] md:text-[104px] leading-[0.86] text-ink max-w-4xl">
            CONÇU POUR
            <br />
            <span className="text-stone">CEUX QUI SAVENT.</span>
          </h1>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 min-h-[560px] border-b border-[#D9D6D1]">
        <div className="relative min-h-[420px] bg-[#D8D5D0] overflow-hidden">
          <img
            src={imageSrc}
            alt="Silhouette masculine en noir et blanc — style éditorial (photo placeholder)"
            className="absolute inset-0 w-full h-full object-cover grayscale"
            loading="lazy"
            onError={() => setImageSrc(fallbackImage)}
          />
        </div>
        <div className="flex items-center px-6 sm:px-10 md:px-16 lg:px-20 py-16 md:py-24">
          <div className="max-w-lg">
            <p className="label-caps text-stone mb-6">Notre histoire</p>
            <h2 className="font-display text-[44px] sm:text-[56px] leading-[0.9] text-ink mb-8">
              L'IDENTITÉ
              <br />
              AVANT LE BRUIT.
            </h2>
            <div className="space-y-5 text-[15px] leading-[1.85] text-[#5E5E5E]">
              <p>
                ZED est une marque tunisienne de vêtements pour homme. Née de l'envie de créer des pièces simples, fortes et durables — loin des tendances jetables.
              </p>
              <p>
                Nous croyons qu'un vêtement doit faire plus qu'habiller : il doit affirmer. Chaque hoodie, sweatshirt et pullover ZED est pensé pour accompagner l'homme moderne dans son quotidien, avec sobriété et caractère.
              </p>
              <p>
                Pas de bruit. Pas d'excès. Juste l'essentiel — porté avec intention.
              </p>
            </div>
            <div className="mt-10">
              <Link to="/shop" className="btn-primary">
                Voir la collection
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-zed py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          <div>
            <p className="font-display text-[36px] text-ink mb-3">01</p>
            <h3 className="text-[12px] font-medium tracking-[0.16em] uppercase text-ink mb-3">Minimalisme</h3>
            <p className="text-[14px] leading-relaxed text-[#666]">Des lignes épurées, des détails maîtrisés. Chaque pièce va à l'essentiel.</p>
          </div>
          <div>
            <p className="font-display text-[36px] text-ink mb-3">02</p>
            <h3 className="text-[12px] font-medium tracking-[0.16em] uppercase text-ink mb-3">Qualité</h3>
            <p className="text-[14px] leading-relaxed text-[#666]">Des matières choisies pour le confort, la tenue et la durabilité.</p>
          </div>
          <div>
            <p className="font-display text-[36px] text-ink mb-3">03</p>
            <h3 className="text-[12px] font-medium tracking-[0.16em] uppercase text-ink mb-3">Identité</h3>
            <p className="text-[14px] leading-relaxed text-[#666]">Des vêtements qui ne crient pas — mais qui se font remarquer.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
