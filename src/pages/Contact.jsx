import { Mail, Phone, MapPin, Clock } from 'lucide-react'
import { useStoreSettings } from '../context/storeSettings'

export default function Contact() {
  const { settings } = useStoreSettings()
  const storeName = settings.store_name || 'ZED'
  const storeEmail = settings.store_email || 'contact@zed.tn'
  const storePhone = settings.store_phone || '+216 00 000 000'
  const telHref = `tel:${storePhone.replace(/[^\d+]/g, '')}`
  const location = [settings.store_address, settings.store_city || 'Tunis', 'Tunisie']
    .filter(Boolean)
    .join(', ')

  return (
    <div className="pt-[72px] md:pt-[80px]">
      <section className="border-b border-[#D9D6D1]">
        <div className="container-zed py-12 md:py-20">
          <p className="label-caps text-stone mb-4 flex items-center gap-4">
            <span className="inline-block w-8 h-px bg-stone/60" />
            Contact
          </p>
          <h1 className="font-display text-[56px] sm:text-[80px] md:text-[104px] leading-[0.86] text-ink">
            PARLONS.
          </h1>
          <p className="mt-6 text-[15px] text-[#666] max-w-lg leading-relaxed">
            Une question sur une commande, un produit ou la marque ? L'équipe {storeName} est à votre écoute.
          </p>
        </div>
      </section>

      <section className="container-zed py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-14">
        <div className="lg:col-span-5 space-y-10">
          <div>
            <p className="label-caps text-stone mb-6">Coordonnées</p>
            <ul className="space-y-6">
              <li className="flex gap-4">
                <Mail size={18} strokeWidth={1.3} className="text-ink mt-0.5 shrink-0" />
                <div>
                  <p className="text-[13px] font-medium text-ink mb-1">E-mail</p>
                  <a href={`mailto:${storeEmail}`} className="text-[14px] text-[#666] hover:text-ink transition-colors">{storeEmail}</a>
                </div>
              </li>
              <li className="flex gap-4">
                <Phone size={18} strokeWidth={1.3} className="text-ink mt-0.5 shrink-0" />
                <div>
                  <p className="text-[13px] font-medium text-ink mb-1">Téléphone</p>
                  <a href={telHref} className="text-[14px] text-[#666] hover:text-ink transition-colors">{storePhone}</a>
                </div>
              </li>
              <li className="flex gap-4">
                <MapPin size={18} strokeWidth={1.3} className="text-ink mt-0.5 shrink-0" />
                <div>
                  <p className="text-[13px] font-medium text-ink mb-1">Localisation</p>
                  <p className="text-[14px] text-[#666]">{location}</p>
                </div>
              </li>
              <li className="flex gap-4">
                <Clock size={18} strokeWidth={1.3} className="text-ink mt-0.5 shrink-0" />
                <div>
                  <p className="text-[13px] font-medium text-ink mb-1">Horaires</p>
                  <p className="text-[14px] text-[#666]">Lundi - Samedi, 9h - 18h</p>
                </div>
              </li>
            </ul>
          </div>

          <div id="livraison" className="pt-10 border-t border-[#D9D6D1]">
            <p className="label-caps text-stone mb-4">Livraison & Retours</p>
            <div className="space-y-4 text-[14px] leading-relaxed text-[#666]">
              <p><span className="text-ink font-medium">Livraison :</span> sur toute la Tunisie. Les délais varient selon le gouvernorat (généralement 2 à 5 jours ouvrables).</p>
              <p><span className="text-ink font-medium">Paiement :</span> à la livraison (Cash on Delivery). Vous payez uniquement à la réception.</p>
              <p><span className="text-ink font-medium">Échanges :</span> contactez-nous sous 48h après réception en cas de problème de taille ou d'article.</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-[#ECEAE6] p-8 md:p-10 lg:p-12">
            <p className="label-caps text-stone mb-3">Envoyer un message</p>
            <h2 className="font-display text-[36px] md:text-[44px] leading-[0.95] text-ink mb-8">ON VOUS RÉPOND</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const data = new FormData(e.currentTarget)
                const name = data.get('name')
                const email = data.get('email')
                const message = data.get('message')
                window.location.href = `mailto:${storeEmail}?subject=${encodeURIComponent(`Message de ${name} - ${storeName}`)}&body=${encodeURIComponent(`${message}\n\n- ${name} (${email})`)}`
              }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="field-label">Nom complet</label>
                  <input id="name" name="name" required className="field-input" placeholder="Votre nom" />
                </div>
                <div>
                  <label htmlFor="email" className="field-label">E-mail</label>
                  <input id="email" name="email" type="email" required className="field-input" placeholder="votre@email.com" />
                </div>
              </div>
              <div>
                <label htmlFor="phone" className="field-label">Téléphone (optionnel)</label>
                <input id="phone" name="phone" type="tel" className="field-input" placeholder="+216 ..." />
              </div>
              <div>
                <label htmlFor="message" className="field-label">Message</label>
                <textarea id="message" name="message" required rows={5} className="field-input resize-y min-h-[120px]" placeholder="Comment pouvons-nous vous aider ?" />
              </div>
              <button type="submit" className="btn-primary">Envoyer le message</button>
              <p className="text-[12px] text-stone">Ce formulaire ouvre votre client e-mail (pas de backend requis en Phase 1).</p>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}
