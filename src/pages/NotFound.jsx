import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="pt-[72px] md:pt-[80px]">
      <div className="container-zed py-24 md:py-32 text-center">
        <p className="label-caps text-stone mb-4">Erreur 404</p>
        <h1 className="font-display text-[72px] sm:text-[120px] leading-[0.85] text-ink mb-6">PAGE INTROUVABLE</h1>
        <p className="text-[15px] text-[#666] mb-10 max-w-md mx-auto leading-relaxed">
          La page que vous cherchez n'existe pas ou a été déplacée.
        </p>
        <Link to="/" className="btn-primary">Retour à l'accueil</Link>
      </div>
    </div>
  )
}
