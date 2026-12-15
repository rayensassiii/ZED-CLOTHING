import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, ShoppingBag } from 'lucide-react'
import BrandMark from './BrandMark'
import { useCart } from '../context/CartContext'

const NAV_LINKS = [
  { to: '/', label: 'Accueil' },
  { to: '/shop', label: 'Boutique' },
  { to: '/about', label: 'À propos' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const { itemCount } = useCart()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  const isHome = location.pathname === '/'
  const transparent = isHome && !scrolled && !open

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  // Lock body scroll when menu open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const linkBase =
    'text-[11px] tracking-[0.2em] uppercase font-medium transition-colors duration-200'
  const linkTone = transparent
    ? 'text-paper/80 hover:text-paper'
    : 'text-ink/70 hover:text-ink'
  const activeTone = transparent ? '!text-paper' : '!text-ink'

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        transparent
          ? 'bg-transparent'
          : 'bg-paper/95 backdrop-blur-md border-b border-[#D9D6D1]/70'
      }`}
    >
      <nav className="container-zed h-[72px] md:h-[80px] flex items-center justify-between gap-6">
        {/* Mobile menu toggle */}
        <button
          className={`md:hidden p-2 -ml-2 ${transparent ? 'text-paper' : 'text-ink'}`}
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
        </button>

        {/* Logo */}
        <div className="flex items-center md:flex-1">
          <BrandMark tone={transparent ? 'light' : 'dark'} onClick={() => setOpen(false)} />
        </div>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-10">
          {NAV_LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `${linkBase} ${linkTone} ${isActive ? activeTone : ''} relative after:absolute after:left-0 after:-bottom-1 after:h-px after:bg-current after:transition-all after:duration-300 ${
                  isActive ? 'after:w-full' : 'after:w-0 hover:after:w-full'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        {/* Cart */}
        <div className="flex items-center justify-end md:flex-1">
          <Link
            to="/cart"
            className={`relative inline-flex items-center gap-2 p-2 -mr-2 transition-colors ${
              transparent ? 'text-paper' : 'text-ink'
            }`}
            aria-label={`Panier, ${itemCount} article${itemCount > 1 ? 's' : ''}`}
          >
            <ShoppingBag size={22} strokeWidth={1.3} />
            <span
              className={`absolute -top-0 -right-0 min-w-[18px] h-[18px] px-1 rounded-full text-[9px] font-semibold flex items-center justify-center leading-none transition-colors ${
                transparent ? 'bg-paper text-ink' : 'bg-ink text-paper'
              } ${itemCount === 0 ? 'opacity-70' : ''}`}
            >
              {itemCount}
            </span>
          </Link>
        </div>
      </nav>

      {/* Mobile menu panel */}
      <div
        id="mobile-nav"
        className={`md:hidden absolute top-full left-0 w-full bg-paper border-b border-[#D9D6D1] transition-all duration-300 origin-top ${
          open ? 'opacity-100 scale-y-100 pointer-events-auto' : 'opacity-0 scale-y-95 pointer-events-none'
        }`}
      >
        <div className="container-zed py-8 flex flex-col gap-1">
          {NAV_LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `py-3 text-[13px] tracking-[0.18em] uppercase font-medium border-b border-[#E6E3DE] last:border-b-0 ${
                  isActive ? 'text-ink' : 'text-stone'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <Link
            to="/cart"
            onClick={() => setOpen(false)}
            className="pt-5 mt-2 text-[13px] tracking-[0.18em] uppercase font-medium text-ink flex items-center gap-3"
          >
            <ShoppingBag size={18} strokeWidth={1.3} />
            Panier ({itemCount})
          </Link>
        </div>
      </div>
    </header>
  )
}
