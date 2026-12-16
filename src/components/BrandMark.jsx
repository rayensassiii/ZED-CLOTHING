import { Link } from 'react-router-dom'
import { useStoreSettings } from '../context/storeSettings'

export default function BrandMark({ className = '', tone = 'dark', onClick }) {
  const { settings } = useStoreSettings()
  const color = tone === 'light' ? 'text-paper' : 'text-ink'
  const storeName = settings.store_name || 'ZED'

  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label={`${storeName} — Accueil`}
      className={`font-display inline-flex items-baseline leading-none select-none ${color} ${className}`}
      style={{ fontSize: 'clamp(32px, 4vw, 44px)', letterSpacing: '0.08em' }}
    >
      {storeName}
    </Link>
  )
}
