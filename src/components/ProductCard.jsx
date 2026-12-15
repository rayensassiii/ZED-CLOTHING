import { Link } from 'react-router-dom'
import { formatPrice, getProductPrice, getProductTotalStock } from '../lib/utils'

export default function ProductCard({ product, index = 0 }) {
  const price = getProductPrice(product)
  const totalStock = getProductTotalStock(product)
  const isOut = totalStock <= 0
  const image = product.images?.[0]
  const hoverImage = product.images?.[1] || product.images?.[0]

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group block"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#E8E5E0]">
        <img
          src={image?.url}
          alt={image?.alt || product.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-0"
        />
        <img
          src={hoverImage?.url}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-100 scale-[1.03]"
        />

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {product.is_new && !isOut && (
            <span className="bg-paper text-ink text-[9px] font-medium tracking-[0.18em] uppercase px-3 py-2">
              Nouveau
            </span>
          )}
          {isOut && (
            <span className="bg-ink text-paper text-[9px] font-medium tracking-[0.18em] uppercase px-3 py-2">
              Épuisé
            </span>
          )}
        </div>

        {/* Quick hover cue */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-400 ease-out">
          <div className="bg-ink/90 text-paper text-[10px] tracking-[0.2em] uppercase text-center py-4 backdrop-blur-[2px]">
            Voir le produit
          </div>
        </div>
      </div>

      <div className="pt-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.18em] uppercase text-stone mb-1.5">
            {product.category}
          </p>
          <h3 className="text-[15px] font-medium tracking-[0.01em] text-ink">
            {product.name}
          </h3>
          {product.colors && product.colors.length > 0 && (
            <div className="mt-2.5 flex items-center gap-2">
              {product.colors.map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="inline-block w-[11px] h-[11px] rounded-full border border-[#CFCBC6]"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>
        <p className="text-[14px] text-ink tracking-wide whitespace-nowrap pt-5">
          {formatPrice(price)}
        </p>
      </div>
    </Link>
  )
}
