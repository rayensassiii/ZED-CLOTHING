import { useState } from 'react'

export default function Newsletter({ tone = 'light' }) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [message, setMessage] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    const trimmed = email.trim()
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
    if (!valid) {
      setStatus('error')
      setMessage('Veuillez entrer une adresse e-mail valide.')
      return
    }
    setStatus('loading')
    // Local-only subscription capture for now. Stored so it's not fake/lost.
    // Phase 4 will connect this to Supabase (newsletter_subscribers table).
    try {
      const key = 'zed_newsletter_local'
      const existing = JSON.parse(localStorage.getItem(key) || '[]')
      if (!existing.includes(trimmed.toLowerCase())) {
        existing.push(trimmed.toLowerCase())
        localStorage.setItem(key, JSON.stringify(existing))
      }
      await new Promise((r) => setTimeout(r, 400))
      setStatus('success')
      setMessage('Merci. Vous êtes inscrit(e) à la liste ZED.')
      setEmail('')
    } catch {
      setStatus('error')
      setMessage("Une erreur est survenue. Réessayez.")
    }
  }

  const isDark = tone === 'dark'
  const inputClass = isDark
    ? 'field-input !border-[#444] !text-paper placeholder:!text-[#9A9690] focus:!border-paper'
    : 'field-input'
  const btnClass = isDark
    ? 'btn-outline !border-paper !text-paper hover:!bg-paper hover:!text-ink'
    : 'btn-primary'

  return (
    <div>
      <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-start sm:items-end">
        <div className="flex-1 w-full">
          <label htmlFor={`newsletter-${tone}`} className={`field-label ${isDark ? '!text-[#999]' : ''}`}>
            Adresse e-mail
          </label>
          <input
            id={`newsletter-${tone}`}
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (status !== 'idle') { setStatus('idle'); setMessage('') }
            }}
            placeholder="votre@email.com"
            className={inputClass}
            autoComplete="email"
            aria-describedby={message ? `newsletter-msg-${tone}` : undefined}
          />
        </div>
        <button type="submit" className={`${btnClass} shrink-0 w-full sm:w-auto`} disabled={status === 'loading'}>
          {status === 'loading' ? 'Envoi...' : "S'inscrire"}
        </button>
      </form>
      {message && (
        <p
          id={`newsletter-msg-${tone}`}
          className={`mt-4 text-[13px] ${
            status === 'error' ? 'text-[#D47A6A]' : isDark ? 'text-[#B9CFC2]' : 'text-[#3D6B57]'
          }`}
          role="status"
        >
          {message}
        </p>
      )}
      <p className={`mt-4 text-[11px] leading-relaxed ${isDark ? 'text-[#9A9690]' : 'text-stone'}`}>
        Pas de spam. Juste l'essentiel. (Inscription enregistrée localement en phase de développement.)
      </p>
    </div>
  )
}
