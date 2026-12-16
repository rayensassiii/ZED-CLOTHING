import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import BrandMark from './BrandMark'
import Newsletter from './Newsletter'
import { useStoreSettings } from '../context/storeSettings'

const CURRENT_YEAR = new Date().getFullYear()

function InstagramIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  )
}

function FacebookIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 3h-3a5 5 0 0 0-5 5v3H7v4h3v6h4v-6h3.5l.5-4H14V8a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

const SHOP_LINKS = [
  { label: 'Tous les produits', to: '/shop' },
  { label: 'Hoodies', to: '/shop?category=Hoodies' },
  { label: 'Sweatshirts', to: '/shop?category=Sweatshirts' },
  { label: 'Pullovers', to: '/shop?category=Pullovers' },
]

const BRAND_LINKS = [
  { label: 'À propos', to: '/about' },
  { label: 'Contact', to: '/contact' },
  { label: 'Livraison & Retours', to: '/contact#livraison' },
]

export default function Footer() {
  const { settings } = useStoreSettings()
  const storeName = settings.store_name || 'ZED'
  const storeEmail = settings.store_email || 'contact@zed.tn'
  const storePhone = settings.store_phone || '+216 00 000 000'
  const telHref = `tel:${storePhone.replace(/[^\d+]/g, '')}`
  const location = [settings.store_address, settings.store_city || 'Tunis', 'Tunisie']
    .filter(Boolean)
    .join(', ')
  const socials = [
    { label: 'Instagram', url: settings.instagram_url, Icon: InstagramIcon },
    { label: 'Facebook', url: settings.facebook_url, Icon: FacebookIcon },
    { label: 'TikTok', url: settings.tiktok_url, text: 'TikTok' },
  ].filter((s) => s.url)

  return (
    <footer className="bg-ink text-paper">
      {/* Newsletter band */}
      <div className="border-b border-[#2A2A2A]">
        <div className="container-zed py-16 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end">
          <div className="lg:col-span-5">
            <p className="label-caps text-[#888] mb-4">Newsletter</p>
            <h2 className="font-display text-[48px] sm:text-[64px] md:text-[72px] leading-[0.9] tracking-[0.01em]">
              REJOIGNEZ
              <br />
              <span className="text-[#888]">LE MOUVEMENT</span>
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-[#A8A8A8] text-[15px] leading-relaxed max-w-xl mb-8">
              Nouveautés, drops et éditions limitées. Inscrivez-vous pour être parmi les premiers à découvrir la prochaine collection ZED.
            </p>
            <Newsletter tone="dark" />
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="container-zed py-14 md:py-20 grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">
        <div className="md:col-span-5 lg:col-span-5">
          <BrandMark tone="light" />
          <p className="mt-6 text-[#A0A0A0] text-[14px] leading-relaxed max-w-sm">
            Marque tunisienne de vêtements pour homme. Des pièces minimalistes, conçues pour durer et affirmer votre identité.
          </p>
          <div className="mt-8 flex items-center gap-4">
            {socials.map(({ label, url, Icon, text }) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={`${label} ${storeName}`}
                className="w-10 h-10 border border-[#3A3A3A] flex items-center justify-center text-[#A8A8A8] hover:text-paper hover:border-[#777] transition-colors text-[10px] font-semibold tracking-wider"
              >
                {Icon ? <Icon size={18} /> : text}
              </a>
            ))}
          </div>
        </div>

        <div className="md:col-span-3 lg:col-span-2">
          <p className="label-caps text-[#9A9690] mb-5">Boutique</p>
          <ul className="space-y-3">
            {SHOP_LINKS.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className="text-[14px] text-[#B8B8B8] hover:text-paper transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2 lg:col-span-2">
          <p className="label-caps text-[#9A9690] mb-5">La marque</p>
          <ul className="space-y-3">
            {BRAND_LINKS.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className="text-[14px] text-[#B8B8B8] hover:text-paper transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2 lg:col-span-3">
          <p className="label-caps text-[#9A9690] mb-5">Contact</p>
          <ul className="space-y-3 text-[14px] text-[#B8B8B8]">
            <li>
              <a href={`mailto:${storeEmail}`} className="hover:text-paper transition-colors inline-flex items-center gap-2">
                {storeEmail}
                <ArrowUpRight size={14} className="opacity-60" />
              </a>
            </li>
            <li>
              <a href={telHref} className="hover:text-paper transition-colors">
                {storePhone}
              </a>
            </li>
            <li className="pt-2 text-[#888] leading-relaxed">
              {location}
              <br />
              <span className="text-[#9A9690]">Livraison sur toute la Tunisie</span>
            </li>
          </ul>
          <div className="mt-8 pt-6 border-t border-[#2A2A2A]">
            <p className="text-[10px] tracking-[0.16em] uppercase text-[#9A9690]">
              Paiement à la livraison
            </p>
            <p className="text-[13px] text-[#A8A8A8] mt-1">Cash on Delivery — Tunisie</p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-[#2A2A2A]">
        <div className="container-zed py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-[12px] text-[#9A9690]">
            © {CURRENT_YEAR} {storeName}. Tous droits réservés.
          </p>
          <p className="text-[11px] tracking-[0.14em] uppercase text-[#9A9690]">
            Tunisian Streetwear — Built for Identity
          </p>
        </div>
      </div>
    </footer>
  )
}
