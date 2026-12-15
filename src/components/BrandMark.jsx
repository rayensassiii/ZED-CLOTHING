import { Link } from 'react-router-dom'

export default function BrandMark({ className = '', tone = 'dark', onClick }) {
  const color = tone === 'light' ? 'text-paper' : 'text-ink'
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="ZED — Accueil"
      className={`font-display inline-flex items-baseline leading-none select-none ${color} ${className}`}
      style={{ fontSize: 'clamp(32px, 4vw, 44px)', letterSpacing: '0.08em' }}
    >
      ZED
    </Link>
  )
}
