import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const siteUrl = import.meta.env.VITE_SITE_URL
if (siteUrl) {
  try {
    const base = new URL(siteUrl)
    const pageUrl = new URL(window.location.pathname, base).href
    const canonical = document.createElement('link')
    canonical.rel = 'canonical'
    canonical.href = pageUrl
    document.head.appendChild(canonical)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', pageUrl)
    document.querySelector('meta[property="og:image"]')?.setAttribute('content', new URL('/og-image.svg', base).href)
  } catch {
    // Ignore invalid VITE_SITE_URL; static fallback metadata remains usable.
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
