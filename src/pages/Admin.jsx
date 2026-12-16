import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Shield, LogOut, Package, ShoppingBag, TrendingUp, Clock, AlertTriangle, RefreshCw,
  Plus, Pencil, Trash2, Search, X, Save, ImagePlus, Settings, LayoutDashboard, Boxes
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStoreSettings } from '../context/storeSettings'
import { formatPrice, slugify } from '../lib/utils'
import {
  fetchAdminOverview, fetchAdminOrders, fetchAdminProducts, updateOrderStatus,
  updateProductFlags, upsertProduct, deleteProduct, upsertVariant, deleteVariant,
  addProductImage, deleteProductImage, uploadProductImage, fetchStoreSettings, saveStoreSettings
} from '../services/admin'

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
const STATUS_LABELS = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  processing: 'En préparation',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
}
const CATEGORIES = ['Hoodies', 'Sweatshirts', 'Pullovers']
const SIZES = ['S', 'M', 'L', 'XL', 'XXL']

function StatusBadge({ status }) {
  const styles = {
    pending: 'bg-[#F2EBDD] text-[#7A6542]',
    confirmed: 'bg-[#E8EFEA] text-[#3D6B57]',
    processing: 'bg-[#EAEAEA] text-[#555]',
    shipped: 'bg-[#E7EDF2] text-[#4A647A]',
    delivered: 'bg-[#E4EFE8] text-[#2F6B4F]',
    cancelled: 'bg-[#F6EAEA] text-[#8A4A4A]',
  }
  return <span className={`inline-flex px-2.5 py-1.5 text-[10px] tracking-[0.1em] uppercase ${styles[status] || 'bg-[#eee] text-[#555]'}`}>{STATUS_LABELS[status] || status}</span>
}

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="border border-[#D9D6D1] p-5 bg-white/30">
      <div className="flex items-center justify-between gap-4 mb-4">
        <p className="text-[10px] tracking-[0.16em] uppercase text-stone">{label}</p>
        <Icon size={16} strokeWidth={1.4} className="text-stone" />
      </div>
      <p className="text-[28px] font-medium text-ink leading-none">{value}</p>
      {sub && <p className="mt-2 text-[11px] text-stone">{sub}</p>}
    </div>
  )
}

const emptyProduct = () => ({
  id: null, name: '', slug: '', category: 'Hoodies', description: '',
  base_price: 129, is_active: true, is_featured: false, is_new: true,
  product_images: [], product_variants: [],
})

export default function Admin() {
  const { user, isAdmin, loading, isSupabaseConfigured, signIn, signOut } = useAuth()
  const { refresh: refreshPublicSettings } = useStoreSettings()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authBusy, setAuthBusy] = useState(false)

  const [tab, setTab] = useState('dashboard')
  const [overview, setOverview] = useState(null)
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [settings, setSettings] = useState(null)
  const [dataLoading, setDataLoading] = useState(false)
  const [dataError, setDataError] = useState('')

  // Product editor
  const [editorOpen, setEditorOpen] = useState(false)
  const [savingProduct, setSavingProduct] = useState(false)
  const [productDraft, setProductDraft] = useState(null)
  const [imageUrlInput, setImageUrlInput] = useState('')

  // Orders filters
  const [orderQuery, setOrderQuery] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState('all')

  // Settings
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [settingsMsg, setSettingsMsg] = useState('')

  const canLoad = isSupabaseConfigured && user && isAdmin

  const loadAll = useCallback(async (showSpinner = true) => {
    if (!canLoad) return
    if (showSpinner) setDataLoading(true)
    setDataError('')
    try {
      const [o, ord, prod, sett] = await Promise.all([
        fetchAdminOverview(),
        fetchAdminOrders(),
        fetchAdminProducts(),
        fetchStoreSettings().catch(() => null),
      ])
      setOverview(o)
      setOrders(ord)
      setProducts(prod)
      setSettings(sett)
    } catch (err) {
      setDataError(err.message || 'Erreur lors du chargement des données.')
    } finally {
      if (showSpinner) setDataLoading(false)
    }
  }, [canLoad])

  useEffect(() => { loadAll() }, [loadAll])

  const onLogin = async (e) => {
    e.preventDefault()
    setAuthError('')
    setAuthBusy(true)
    try { await signIn(email.trim(), password) }
    catch (err) { setAuthError(err.message || 'Connexion impossible.') }
    finally { setAuthBusy(false) }
  }

  const onStatusChange = async (orderId, status) => {
    const prevStatus = orders.find((o) => o.id === orderId)?.status
    try {
      await updateOrderStatus(orderId, status)
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)))
      setOverview((prev) => {
        if (!prev) return prev
        let pendingOrders = prev.pendingOrders
        if (prevStatus === 'pending' && status !== 'pending') pendingOrders = Math.max(0, pendingOrders - 1)
        if (prevStatus !== 'pending' && status === 'pending') pendingOrders = pendingOrders + 1
        let deliveredOrders = prev.deliveredOrders
        if (prevStatus === 'delivered' && status !== 'delivered') deliveredOrders = Math.max(0, deliveredOrders - 1)
        if (prevStatus !== 'delivered' && status === 'delivered') deliveredOrders = deliveredOrders + 1
        return { ...prev, pendingOrders, deliveredOrders }
      })
    } catch (err) {
      alert(err.message || 'Mise à jour impossible.')
    }
  }

  const openNewProduct = () => { setProductDraft(emptyProduct()); setImageUrlInput(''); setEditorOpen(true); setTab('products') }
  const openEditProduct = (p) => {
    setProductDraft({ ...p, product_images: [...(p.product_images || [])], product_variants: [...(p.product_variants || [])] })
    setImageUrlInput('')
    setEditorOpen(true)
  }

  const refreshDraftFromProducts = async (productId) => {
    const fresh = await fetchAdminProducts()
    setProducts(fresh)
    const found = fresh.find((p) => p.id === productId)
    if (found) setProductDraft(found)
    return found
  }

  const saveProduct = async (e) => {
    e.preventDefault()
    if (!productDraft) return
    setSavingProduct(true)
    try {
      const id = await upsertProduct(productDraft)
      const savedId = id || productDraft.id
      await loadAll(false)
      const fresh = await fetchAdminProducts()
      setProducts(fresh)
      const found = fresh.find((p) => p.id === savedId)
      if (found) setProductDraft(found)
      else setProductDraft((d) => ({ ...d, id: savedId }))
      alert('Produit enregistré.')
    } catch (err) {
      alert(err.message || 'Enregistrement produit impossible.')
    } finally {
      setSavingProduct(false)
    }
  }

  const removeProduct = async (id) => {
    if (!id || !confirm('Supprimer ce produit ? (images et variantes incluses)')) return
    try {
      await deleteProduct(id)
      setEditorOpen(false)
      setProductDraft(null)
      await loadAll(false)
    } catch (err) {
      alert(err.message || 'Suppression impossible.')
    }
  }

  const onToggleProduct = async (productId, key, value) => {
    try {
      await updateProductFlags(productId, { [key]: value })
      setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, [key]: value } : p)))
    } catch (err) {
      alert(err.message || 'Mise à jour produit impossible.')
    }
  }

  const saveVariant = async (variant) => {
    try {
      if (!productDraft?.id) { alert("Enregistrez d'abord le produit."); return }
      await upsertVariant({ ...variant, product_id: productDraft.id })
      await refreshDraftFromProducts(productDraft.id)
    } catch (err) { alert(err.message || 'Enregistrement variante impossible.') }
  }

  const updateVariant = async (variant) => {
    try {
      await upsertVariant({ ...variant, product_id: productDraft.id })
      await refreshDraftFromProducts(productDraft.id)
    } catch (err) { alert(err.message || 'Mise à jour variante impossible.') }
  }

  const removeVariant = async (variantId) => {
    if (!confirm('Supprimer cette variante ?')) return
    try {
      await deleteVariant(variantId)
      await refreshDraftFromProducts(productDraft.id)
    } catch (err) { alert(err.message || 'Suppression variante impossible.') }
  }

  const addImageByUrl = async (url) => {
    try {
      if (!productDraft?.id) { alert("Enregistrez d'abord le produit."); return }
      await addProductImage({ product_id: productDraft.id, url, alt: productDraft.name, sort_order: (productDraft.product_images?.length || 0) })
      setImageUrlInput('')
      await refreshDraftFromProducts(productDraft.id)
    } catch (err) { alert(err.message || 'Ajout image impossible.') }
  }

  const uploadImages = async (files) => {
    if (!productDraft?.id) { alert("Enregistrez d'abord le produit."); return }
    const list = Array.from(files || [])
    if (list.length === 0) return
    try {
      for (let i = 0; i < list.length; i++) {
        const url = await uploadProductImage(productDraft.id, list[i])
        await addProductImage({ product_id: productDraft.id, url, alt: productDraft.name, sort_order: (productDraft.product_images?.length || 0) + i })
      }
      await refreshDraftFromProducts(productDraft.id)
    } catch (err) {
      alert(err.message || "Upload impossible. Vérifiez le bucket Supabase 'product-images' et les policies storage.")
    }
  }

  const removeImage = async (imageId) => {
    if (!confirm("Supprimer cette image ?")) return
    try {
      await deleteProductImage(imageId)
      await refreshDraftFromProducts(productDraft.id)
    } catch (err) { alert(err.message || 'Suppression image impossible.') }
  }

  const onSaveSettings = async (e) => {
    e.preventDefault()
    setSettingsSaving(true)
    setSettingsMsg('')
    try {
      await saveStoreSettings(settings)
      await refreshPublicSettings().catch(() => {})
      setSettingsMsg('Paramètres enregistrés.')
    } catch (err) {
      setSettingsMsg(err.message || 'Erreur lors de la sauvegarde.')
    } finally {
      setSettingsSaving(false)
      setTimeout(() => setSettingsMsg(''), 3000)
    }
  }

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase()
    return orders.filter((o) => {
      const matchesStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter
      const matchesQuery = !q || [o.reference, o.customer_name, o.customer_phone, o.customer_city, o.customer_governorate]
        .some((v) => String(v || '').toLowerCase().includes(q))
      return matchesStatus && matchesQuery
    })
  }, [orders, orderQuery, orderStatusFilter])

  if (loading) {
    return <div className="pt-[72px] md:pt-[80px]"><div className="container-zed py-24 text-center text-[13px] tracking-[0.16em] uppercase text-stone">Chargement...</div></div>
  }

  return (
    <div className="pt-[72px] md:pt-[80px]">
      <section className="border-b border-[#D9D6D1]">
        <div className="container-zed py-10 md:py-14 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <p className="label-caps text-stone mb-4 flex items-center gap-4">
              <span className="inline-block w-8 h-px bg-stone/60" />
              Administration
            </p>
            <h1 className="font-display text-[52px] sm:text-[72px] leading-[0.86] text-ink">ADMIN ZED</h1>
            <p className="mt-4 text-[13px] text-[#666]">Gestion complète : produits, commandes, paramètres.</p>
          </div>
          {user && (
            <div className="flex items-center gap-4">
              <p className="text-[12px] text-stone">{user.email}</p>
              <button onClick={signOut} className="inline-flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-ink border-b border-ink/30 pb-1 hover:border-ink">
                <LogOut size={14} /> Déconnexion
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="container-zed py-8 md:py-10">
        {!isSupabaseConfigured ? (
          <SetupNotice />
        ) : !user ? (
          <LoginCard email={email} setEmail={setEmail} password={password} setPassword={setPassword} onLogin={onLogin} authError={authError} authBusy={authBusy} />
        ) : !isAdmin ? (
          <div className="max-w-lg border border-[#D9D6D1] p-8 bg-[#F9F1F0]">
            <p className="text-[14px] text-[#8F3F33] font-medium mb-2">Accès refusé</p>
            <p className="text-[13px] text-[#666] leading-relaxed">Ce compte n'a pas le rôle administrateur. Ajoutez le rôle <code>admin</code> dans la table <code>profiles</code> pour cet utilisateur.</p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { id: 'dashboard', label: "Vue d'ensemble", icon: LayoutDashboard },
                  { id: 'orders', label: 'Commandes', icon: ShoppingBag },
                  { id: 'products', label: 'Produits', icon: Boxes },
                  { id: 'settings', label: 'Paramètres', icon: Settings },
                ].map((t) => {
                  const Icon = t.icon
                  return (
                    <button key={t.id} onClick={() => setTab(t.id)}
                      className={`inline-flex items-center gap-2 px-4 py-3 text-[11px] tracking-[0.14em] uppercase border transition-colors ${tab === t.id ? 'bg-ink text-paper border-ink' : 'border-[#D0CCC7] text-ink hover:border-ink'}`}>
                      <Icon size={14} /> {t.label}
                    </button>
                  )
                })}
              </div>
              <button onClick={() => loadAll()} className="inline-flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase text-stone hover:text-ink">
                <RefreshCw size={14} className={dataLoading ? 'animate-spin' : ''} /> Actualiser
              </button>
            </div>

            {dataError && <div className="mb-6 p-4 border border-[#E6CFCB] bg-[#F9F1F0] text-[13px] text-[#8F3F33]">{dataError}</div>}

            {tab === 'dashboard' && <DashboardTab overview={overview} onOpenOrderTab={() => setTab('orders')} />}

            {tab === 'orders' && (
              <OrdersTab
                orders={filteredOrders}
                totalCount={orders.length}
                orderQuery={orderQuery}
                setOrderQuery={setOrderQuery}
                orderStatusFilter={orderStatusFilter}
                setOrderStatusFilter={setOrderStatusFilter}
                onStatusChange={onStatusChange}
              />
            )}

            {tab === 'products' && (
              <ProductsTab
                products={products}
                onNew={openNewProduct}
                onEdit={openEditProduct}
                onToggle={onToggleProduct}
                editorOpen={editorOpen}
                productDraft={productDraft}
                setProductDraft={setProductDraft}
                onCloseEditor={() => { setEditorOpen(false); setProductDraft(null) }}
                onSaveProduct={saveProduct}
                savingProduct={savingProduct}
                onDeleteProduct={removeProduct}
                onSaveVariant={saveVariant}
                onUpdateVariant={updateVariant}
                onDeleteVariant={removeVariant}
                imageUrlInput={imageUrlInput}
                setImageUrlInput={setImageUrlInput}
                onAddImageByUrl={addImageByUrl}
                onUploadImages={uploadImages}
                onDeleteImage={removeImage}
              />
            )}

            {tab === 'settings' && settings && (
              <SettingsTab settings={settings} setSettings={setSettings} onSave={onSaveSettings} saving={settingsSaving} msg={settingsMsg} />
            )}
            {tab === 'settings' && !settings && (
              <div className="border border-[#D9D6D1] p-8 text-[14px] text-[#666]">
                Impossible de charger les paramètres. Vérifiez que la migration <code>0004_settings_and_storage.sql</code> a été appliquée dans Supabase.
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}

function SetupNotice() {
  return (
    <div className="max-w-3xl border border-[#D9D6D1] p-8 md:p-10 bg-[#ECEAE6]">
      <div className="flex items-center gap-3 mb-5">
        <Shield size={20} strokeWidth={1.4} className="text-ink" />
        <h2 className="text-[12px] font-medium tracking-[0.18em] uppercase text-ink">Supabase requis</h2>
      </div>
      <p className="text-[14px] leading-[1.85] text-[#5E5E5E] mb-4">
        Configurez Supabase pour activer l'authentification admin, la gestion des produits, des commandes et des paramètres.
      </p>
      <ol className="text-[13px] text-[#666] space-y-2 list-decimal pl-5">
        <li>Créez un projet Supabase et copiez <code>.env.example</code> vers <code>.env.local</code>.</li>
        <li>Renseignez <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code>.</li>
        <li>Appliquez les migrations SQL du dossier <code>supabase/migrations/</code> (dans l'ordre).</li>
        <li>Créez un utilisateur dans Supabase Auth, puis ajoutez son profil dans <code>profiles</code> avec <code>role = 'admin'</code>.</li>
        <li>Reconnectez-vous ici avec cet utilisateur admin.</li>
      </ol>
    </div>
  )
}

function LoginCard({ email, setEmail, password, setPassword, onLogin, authError, authBusy }) {
  return (
    <div className="max-w-md border border-[#D9D6D1] p-8 md:p-10 bg-white/20">
      <div className="flex items-center gap-3 mb-6">
        <Shield size={20} strokeWidth={1.4} className="text-ink" />
        <h2 className="text-[12px] font-medium tracking-[0.18em] uppercase text-ink">Connexion admin</h2>
      </div>
      <form onSubmit={onLogin} className="space-y-5">
        <div>
          <label htmlFor="admin-email" className="field-label">E-mail</label>
          <input id="admin-email" type="email" className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </div>
        <div>
          <label htmlFor="admin-password" className="field-label">Mot de passe</label>
          <input id="admin-password" type="password" className="field-input" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        {authError && <p className="text-[13px] text-[#B14A3A]">{authError}</p>}
        <button type="submit" className="btn-primary w-full justify-center" disabled={authBusy}>{authBusy ? 'Connexion...' : 'Se connecter'}</button>
      </form>
      <p className="mt-5 text-[12px] text-stone leading-relaxed">Accès réservé aux administrateurs ZED (Supabase Auth + RLS).</p>
    </div>
  )
}

function DashboardTab({ overview, onOpenOrderTab }) {
  const recent = (overview?.recentOrders || []).slice(0, 5)
  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-10">
        <StatCard icon={Package} label="Produits" value={overview?.totalProducts ?? '—'} />
        <StatCard icon={ShoppingBag} label="Commandes" value={overview?.totalOrders ?? '—'} />
        <StatCard icon={Clock} label="En attente" value={overview?.pendingOrders ?? '—'} />
        <StatCard icon={TrendingUp} label="Livrées" value={overview?.deliveredOrders ?? '—'} />
        <StatCard icon={TrendingUp} label="Revenu (hors annulées)" value={overview ? formatPrice(overview.totalSales) : '—'} sub={overview ? `Livré: ${formatPrice(overview.deliveredSales || 0)}` : ''} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="border border-[#D9D6D1] p-6 md:p-8 bg-white/20">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h3 className="text-[12px] font-medium tracking-[0.16em] uppercase text-ink">Commandes récentes</h3>
            <button onClick={onOpenOrderTab} className="text-[11px] tracking-[0.12em] uppercase text-stone hover:text-ink underline underline-offset-4">Voir tout</button>
          </div>
          {recent.length === 0 ? <p className="text-[13px] text-stone">Aucune commande.</p> : (
            <div className="divide-y divide-[#E6E3DE]">
              {recent.map((o) => (
                <div key={o.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[13px] text-ink">{o.reference || o.id.slice(0, 8)}</p>
                    <p className="text-[11px] text-stone">{new Date(o.created_at).toLocaleString('fr-TN')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[13px] text-ink tabular-nums">{formatPrice(o.total)}</p>
                    <div className="mt-1"><StatusBadge status={o.status} /></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-[#D9D6D1] p-6 md:p-8 bg-white/20">
          <div className="flex items-center gap-3 mb-5">
            <AlertTriangle size={16} className="text-[#8A6A3A]" />
            <h3 className="text-[12px] font-medium tracking-[0.16em] uppercase text-ink">Stock faible</h3>
          </div>
          {overview?.lowStock?.length ? (
            <div className="divide-y divide-[#E6E3DE]">
              {overview.lowStock.map((v) => (
                <div key={v.id} className="py-3 flex items-center justify-between gap-4 text-[13px]">
                  <span className="text-ink">{v.productName} <span className="text-stone">— {v.color} / {v.size}</span></span>
                  <span className={`tabular-nums ${v.stock === 0 ? 'text-[#B14A3A]' : 'text-[#8A6A3A]'}`}>{v.stock}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-[13px] text-stone">Aucun stock faible détecté.</p>}
        </div>
      </div>
    </div>
  )
}

function OrdersTab({ orders, totalCount, orderQuery, setOrderQuery, orderStatusFilter, setOrderStatusFilter, onStatusChange }) {
  return (
    <div>
      <div className="flex flex-col md:flex-row gap-4 md:items-end md:justify-between mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 max-w-3xl">
          <div>
            <label className="field-label">Rechercher (nom / Téléphone / Référence)</label>
            <div className="relative">
              <Search size={15} className="absolute left-0 top-1/2 -translate-y-1/2 text-stone" />
              <input className="field-input !pl-6" value={orderQuery} onChange={(e) => setOrderQuery(e.target.value)} placeholder="Ex: ZED-..., Ahmed, 22..." />
            </div>
          </div>
          <div>
            <label className="field-label">Statut</label>
            <select className="field-select" value={orderStatusFilter} onChange={(e) => setOrderStatusFilter(e.target.value)}>
              <option value="all">Tous</option>
              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
          </div>
        </div>
        <p className="text-[12px] text-stone">{orders.length} / {totalCount} commande(s)</p>
      </div>

      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="border border-[#D9D6D1] p-10 text-center text-[14px] text-stone">Aucune commande trouvée.</div>
        ) : orders.map((order) => (
          <details key={order.id} className="border border-[#D9D6D1] bg-white/20">
            <summary className="list-none cursor-pointer p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <span className="text-[14px] font-medium text-ink">{order.reference}</span>
                  <StatusBadge status={order.status} />
                </div>
                <p className="text-[12px] text-stone">
                  {order.customer_name} — {order.customer_phone}
                  <span className="mx-2 text-[#CFCBC6]">/</span>
                  {order.customer_governorate}, {order.customer_city}
                  <span className="mx-2 text-[#CFCBC6]">/</span>
                  {new Date(order.created_at).toLocaleString('fr-TN')}
                </p>
              </div>
              <div className="flex items-center gap-4 md:gap-6">
                <span className="text-[14px] text-ink tabular-nums">{formatPrice(order.total)}</span>
                <select
                  value={order.status}
                  onChange={(e) => onStatusChange(order.id, e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  className="text-[11px] tracking-[0.06em] uppercase bg-transparent border border-[#D0CCC7] py-2 px-3 outline-none"
                >
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                </select>
              </div>
            </summary>
            <div className="px-5 md:px-6 pb-6 border-t border-[#E6E3DE] pt-5 grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <p className="label-caps text-stone mb-3">Articles</p>
                <div className="space-y-2">
                  {(order.order_items || []).map((item) => (
                    <div key={item.id} className="flex justify-between gap-4 text-[13px]">
                      <span className="text-[#555]">{item.product_name} <span className="text-stone">({item.color_name}/{item.size} × {item.quantity})</span></span>
                      <span className="tabular-nums text-ink">{formatPrice(item.line_total)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-[#EAE7E2] text-[13px] space-y-1">
                  <div className="flex justify-between"><span className="text-stone">Sous-total</span><span>{formatPrice(order.subtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-stone">Livraison</span><span>{formatPrice(order.delivery_fee)}</span></div>
                  <div className="flex justify-between font-medium text-ink"><span>Total</span><span>{formatPrice(order.total)}</span></div>
                </div>
              </div>
              <div>
                <p className="label-caps text-stone mb-3">Client & livraison</p>
                <div className="text-[13px] text-[#555] space-y-1.5 leading-relaxed">
                  <p><span className="text-stone">Nom :</span> {order.customer_name}</p>
                  <p><span className="text-stone">Téléphone :</span> {order.customer_phone}</p>
                  <p><span className="text-stone">Adresse :</span> {order.customer_address}, {order.customer_city}, {order.customer_governorate}</p>
                  {order.notes && <p><span className="text-stone">Note :</span> {order.notes}</p>}
                  <p><span className="text-stone">Paiement :</span> Cash on Delivery</p>
                </div>
              </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  )
}
function ProductsTab({
  products, onNew, onEdit, onToggle, editorOpen, productDraft, setProductDraft,
  onCloseEditor, onSaveProduct, savingProduct, onDeleteProduct,
  onSaveVariant, onUpdateVariant, onDeleteVariant,
  imageUrlInput, setImageUrlInput, onAddImageByUrl, onUploadImages, onDeleteImage
}) {
  const updateDraft = (patch) => setProductDraft((d) => ({ ...d, ...patch }))
  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-4 flex-wrap">
        <p className="text-[13px] text-stone max-w-3xl">Gestion complète des produits : création, modification, images (upload Supabase Storage), variantes (couleur/taille/prix/stock), activation.</p>
        <button onClick={onNew} className="btn-primary !py-3 !px-5 inline-flex items-center gap-2"><Plus size={15} /> Nouveau produit</button>
      </div>

      {editorOpen && productDraft && (
        <div className="mb-8 border border-[#D9D6D1] bg-[#F8F6F2] p-6 md:p-8">
          <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
            <h3 className="text-[12px] font-medium tracking-[0.16em] uppercase text-ink">
              {productDraft.id ? 'Modifier le produit' : 'Nouveau produit'}
            </h3>
            <div className="flex items-center gap-3">
              {productDraft.id && <button onClick={() => onDeleteProduct(productDraft.id)} className="inline-flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase text-[#A06055] border-b border-[#D7B9B4] pb-1"><Trash2 size={13} /> Supprimer</button>}
              <button onClick={onCloseEditor} className="inline-flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase text-stone border-b border-[#D0CCC7] pb-1"><X size={13} /> Fermer</button>
            </div>
          </div>

          <form onSubmit={onSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="field-label">Nom du produit *</label>
              <input className="field-input" value={productDraft.name} onChange={(e) => {
                const name = e.target.value
                updateDraft({ name, slug: productDraft.id ? productDraft.slug : slugify(name) })
              }} required />
            </div>
            <div>
              <label className="field-label">Slug *</label>
              <input className="field-input" value={productDraft.slug} onChange={(e) => updateDraft({ slug: slugify(e.target.value) })} required />
            </div>
            <div>
              <label className="field-label">Catégorie *</label>
              <select className="field-select" value={productDraft.category} onChange={(e) => updateDraft({ category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Prix de base (TND) *</label>
              <input type="number" min="0" step="0.001" className="field-input" value={productDraft.base_price} onChange={(e) => updateDraft({ base_price: e.target.value })} required />
            </div>
            <div className="md:col-span-2">
              <label className="field-label">Description</label>
              <textarea rows={4} className="field-input resize-y min-h-[100px]" value={productDraft.description || ''} onChange={(e) => updateDraft({ description: e.target.value })} placeholder="Description du produit..." />
            </div>
            <div className="md:col-span-2 flex flex-wrap gap-6 text-[13px] text-[#555]">
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!productDraft.is_active} onChange={(e) => updateDraft({ is_active: e.target.checked })} /> Actif (visible boutique)</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!productDraft.is_new} onChange={(e) => updateDraft({ is_new: e.target.checked })} /> Nouveau</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!productDraft.is_featured} onChange={(e) => updateDraft({ is_featured: e.target.checked })} /> Featured</label>
            </div>
            <div className="md:col-span-2 flex items-center gap-4 flex-wrap">
              <button type="submit" className="btn-primary !py-3 !px-6 inline-flex items-center gap-2" disabled={savingProduct}>
                <Save size={15} /> {savingProduct ? 'Enregistrement...' : 'Enregistrer le produit'}
              </button>
              {!productDraft.id && <p className="text-[12px] text-stone">Enregistrez le produit avant d'ajouter des images et variantes.</p>}
            </div>
          </form>

          {productDraft.id && (
            <div className="mt-8 grid grid-cols-1 xl:grid-cols-2 gap-8">
              <div className="border border-[#D9D6D1] bg-white/30 p-5">
                <p className="label-caps text-stone mb-4">Images produit</p>
                <div className="space-y-3 mb-4">
                  {(productDraft.product_images || []).map((img) => (
                    <div key={img.id || img.url} className="flex items-center gap-3 text-[12px] border border-[#E6E3DE] p-2 bg-white/40">
                      <div className="w-14 h-16 bg-[#E8E5E0] overflow-hidden shrink-0">
                        {img.url ? <img src={img.url} alt="" className="w-full h-full object-cover" /> : null}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-[#666]">{img.url}</p>
                        <p className="text-[10px] text-stone mt-0.5">Ordre: {img.sort_order ?? 0}</p>
                      </div>
                      {img.id && <button onClick={() => onDeleteImage(img.id)} className="text-[#A06055] hover:underline underline-offset-2 shrink-0">Supprimer</button>}
                    </div>
                  ))}
                  {(productDraft.product_images || []).length === 0 && <p className="text-[12px] text-stone">Aucune image. Ajoutez une URL ou uploadez des fichiers.</p>}
                </div>
                <div className="flex gap-2 mb-3">
                  <input className="field-input !py-2" placeholder="https://... (URL image)" value={imageUrlInput} onChange={(e) => setImageUrlInput(e.target.value)} />
                  <button type="button" className="btn-outline !py-2 !px-4 shrink-0" onClick={() => { if (imageUrlInput.trim()) onAddImageByUrl(imageUrlInput.trim()) }}>Ajouter URL</button>
                </div>
                <div>
                  <label className="text-[11px] text-stone block mb-2">Upload images (Supabase Storage bucket <code>product-images</code>)</label>
                  <label className="inline-flex items-center gap-2 border border-[#D0CCC7] px-4 py-2.5 text-[12px] text-ink cursor-pointer hover:border-ink transition-colors">
                    <ImagePlus size={15} /> Choisir des fichiers
                    <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { onUploadImages(e.target.files); e.target.value = '' }} />
                  </label>
                </div>
              </div>

              <div className="border border-[#D9D6D1] bg-white/30 p-5">
                <p className="label-caps text-stone mb-4">Variantes / Stock (couleur + taille)</p>
                <div className="space-y-2 mb-5">
                  {(productDraft.product_variants || []).map((v) => (
                    <VariantRow key={v.id} variant={v} onSave={onUpdateVariant} onDelete={onDeleteVariant} />
                  ))}
                  {(productDraft.product_variants || []).length === 0 && <p className="text-[12px] text-stone">Aucune variante. Ajoutez au moins une variante pour vendre ce produit.</p>}
                </div>
                <div className="pt-4 border-t border-[#E6E3DE]">
                  <p className="text-[11px] tracking-[0.12em] uppercase text-stone mb-3">Ajouter une variante</p>
                  <VariantForm onSave={onSaveVariant} defaultPrice={productDraft.base_price} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="overflow-x-auto border border-[#D9D6D1] bg-white/10">
        <table className="w-full min-w-[980px] text-left">
          <thead className="bg-[#ECEAE6] border-b border-[#D9D6D1]">
            <tr className="text-[10px] tracking-[0.14em] uppercase text-stone">
              <th className="px-4 py-4 font-medium">Produit</th>
              <th className="px-4 py-4 font-medium">Catégorie</th>
              <th className="px-4 py-4 font-medium">Prix</th>
              <th className="px-4 py-4 font-medium">Stock</th>
              <th className="px-4 py-4 font-medium">Variantes</th>
              <th className="px-4 py-4 font-medium">Actif</th>
              <th className="px-4 py-4 font-medium">Nouveau</th>
              <th className="px-4 py-4 font-medium">Featured</th>
              <th className="px-4 py-4 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E3DE]">
            {products.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-10 text-center text-[14px] text-stone">Aucun produit trouvé.</td></tr>
            ) : products.map((p) => (
              <tr key={p.id} className="text-[13px] hover:bg-black/[0.015]">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-12 bg-[#E8E5E0] overflow-hidden shrink-0">
                      {p.product_images?.[0]?.url ? <img src={p.product_images[0].url} alt="" className="w-full h-full object-cover" /> : null}
                    </div>
                    <div>
                      <p className="text-ink font-medium">{p.name}</p>
                      <p className="text-[11px] text-stone mt-0.5">{p.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-[#666]">{p.category}</td>
                <td className="px-4 py-4 text-ink tabular-nums">{formatPrice(p.base_price)}</td>
                <td className={`px-4 py-4 tabular-nums ${p.totalStock <= 3 ? 'text-[#A06055]' : 'text-[#666]'}`}>{p.totalStock}</td>
                <td className="px-4 py-4 text-[#666]">{p.variantCount}</td>
                <td className="px-4 py-4"><input type="checkbox" checked={!!p.is_active} onChange={(e) => onToggle(p.id, 'is_active', e.target.checked)} /></td>
                <td className="px-4 py-4"><input type="checkbox" checked={!!p.is_new} onChange={(e) => onToggle(p.id, 'is_new', e.target.checked)} /></td>
                <td className="px-4 py-4"><input type="checkbox" checked={!!p.is_featured} onChange={(e) => onToggle(p.id, 'is_featured', e.target.checked)} /></td>
                <td className="px-4 py-4">
                  <button onClick={() => onEdit(p)} className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.08em] uppercase text-ink hover:underline underline-offset-4">
                    <Pencil size={13} /> Modifier
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-[12px] text-stone">
        Note : l'éditeur gère le CRUD complet produit + variantes + images. Les migrations/RLS sont dans <code>supabase/migrations/</code>. Pour l'upload, appliquez aussi la migration storage (<code>0004_settings_and_storage.sql</code>).
      </p>
    </div>
  )
}

function VariantRow({ variant, onSave, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(variant)
  useEffect(() => { setDraft(variant) }, [variant])

  if (!editing) {
    return (
      <div className="grid grid-cols-[1fr_70px_80px_70px_auto] gap-2 items-center text-[12px] border border-[#ECEAE7] bg-white/40 px-3 py-2">
        <span className="text-[#444] truncate flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full border border-[#D0CCC7]" style={{ backgroundColor: variant.color_hex || '#ccc' }} />
          {variant.color_name} / {variant.size}
        </span>
        <span className="tabular-nums text-[#666]">{formatPrice(variant.price)}</span>
        <span className={`tabular-nums ${Number(variant.stock) <= 3 ? 'text-[#A06055]' : 'text-[#666]'}`}>{variant.stock} pcs</span>
        <span className={`text-[10px] uppercase tracking-[0.08em] ${variant.is_active === false ? 'text-stone' : 'text-[#4A7A5E]'}`}>{variant.is_active === false ? 'Off' : 'On'}</span>
        <div className="flex items-center gap-2">
          <button onClick={() => setEditing(true)} className="text-ink underline underline-offset-2">Éditer</button>
          <button onClick={() => onDelete(variant.id)} className="text-[#A06055] underline underline-offset-2">Suppr.</button>
        </div>
      </div>
    )
  }

  return (
    <div className="border border-[#D9D6D1] bg-white/60 p-3 space-y-2">
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
        <input className="field-input !py-2 col-span-2" value={draft.color_name || ''} onChange={(e) => setDraft((d) => ({ ...d, color_name: e.target.value }))} placeholder="Couleur" />
        <input className="field-input !py-2" value={draft.color_hex || ''} onChange={(e) => setDraft((d) => ({ ...d, color_hex: e.target.value }))} placeholder="#111111" />
        <select className="field-select !py-2" value={draft.size || 'M'} onChange={(e) => setDraft((d) => ({ ...d, size: e.target.value }))}>
          {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="number" min="0" step="0.001" className="field-input !py-2" value={draft.price} onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value }))} />
        <input type="number" min="0" step="1" className="field-input !py-2" value={draft.stock} onChange={(e) => setDraft((d) => ({ ...d, stock: e.target.value }))} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-[12px] text-[#555]"><input type="checkbox" checked={draft.is_active !== false} onChange={(e) => setDraft((d) => ({ ...d, is_active: e.target.checked }))} /> Active</label>
        <div className="flex items-center gap-2">
          <button onClick={() => setEditing(false)} className="text-[11px] uppercase tracking-[0.1em] text-stone">Annuler</button>
          <button onClick={async () => { await onSave(draft); setEditing(false) }} className="btn-outline !py-2 !px-3 text-[10px]">Enregistrer</button>
        </div>
      </div>
    </div>
  )
}

function VariantForm({ onSave, defaultPrice }) {
  const [form, setForm] = useState({ color_name: 'Noir', color_hex: '#111111', size: 'M', price: defaultPrice || 129, stock: 5, is_active: true })
  useEffect(() => { setForm((f) => ({ ...f, price: defaultPrice || f.price })) }, [defaultPrice])
  return (
    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-end">
      <div className="col-span-2">
        <label className="field-label !mb-1">Couleur</label>
        <input className="field-input !py-2" value={form.color_name} onChange={(e) => setForm((f) => ({ ...f, color_name: e.target.value }))} placeholder="Noir" />
      </div>
      <div>
        <label className="field-label !mb-1">Hex</label>
        <input className="field-input !py-2" value={form.color_hex} onChange={(e) => setForm((f) => ({ ...f, color_hex: e.target.value }))} placeholder="#111111" />
      </div>
      <div>
        <label className="field-label !mb-1">Taille</label>
        <select className="field-select !py-2" value={form.size} onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))}>
          {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="field-label !mb-1">Prix</label>
        <input type="number" min="0" step="0.001" className="field-input !py-2" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
      </div>
      <div>
        <label className="field-label !mb-1">Stock</label>
        <input type="number" min="0" step="1" className="field-input !py-2" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} />
      </div>
      <div className="col-span-2 sm:col-span-6 flex items-center gap-3">
        <button type="button" className="btn-outline !py-2 !px-4" onClick={() => onSave(form)}>Ajouter variante</button>
        <span className="text-[11px] text-stone">Ajoutez une ligne par taille/couleur.</span>
      </div>
    </div>
  )
}

function SettingsTab({ settings, setSettings, onSave, saving, msg }) {
  const set = (k, v) => setSettings((s) => ({ ...s, [k]: v }))
  return (
    <form onSubmit={onSave} className="max-w-4xl space-y-8">
      <div className="border border-[#D9D6D1] p-6 md:p-8 bg-white/20">
        <h3 className="text-[12px] font-medium tracking-[0.16em] uppercase text-ink mb-6">Informations boutique</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div><label className="field-label">Nom de la boutique</label><input className="field-input" value={settings.store_name || ''} onChange={(e) => set('store_name', e.target.value)} /></div>
          <div><label className="field-label">Email</label><input type="email" className="field-input" value={settings.store_email || ''} onChange={(e) => set('store_email', e.target.value)} /></div>
          <div><label className="field-label">Téléphone</label><input className="field-input" value={settings.store_phone || ''} onChange={(e) => set('store_phone', e.target.value)} /></div>
          <div><label className="field-label">Ville</label><input className="field-input" value={settings.store_city || ''} onChange={(e) => set('store_city', e.target.value)} /></div>
          <div className="md:col-span-2"><label className="field-label">Adresse</label><input className="field-input" value={settings.store_address || ''} onChange={(e) => set('store_address', e.target.value)} /></div>
        </div>
      </div>

      <div className="border border-[#D9D6D1] p-6 md:p-8 bg-white/20">
        <h3 className="text-[12px] font-medium tracking-[0.16em] uppercase text-ink mb-6">Livraison</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div><label className="field-label">Frais Tunis / Banlieue (TND)</label><input type="number" min="0" step="0.001" className="field-input" value={settings.delivery_fee_tunis ?? 7} onChange={(e) => set('delivery_fee_tunis', e.target.value)} /></div>
          <div><label className="field-label">Frais autres régions (TND)</label><input type="number" min="0" step="0.001" className="field-input" value={settings.delivery_fee_other ?? 8} onChange={(e) => set('delivery_fee_other', e.target.value)} /></div>
          <div><label className="field-label">Seuil livraison gratuite (TND, optionnel)</label><input type="number" min="0" step="0.001" className="field-input" value={settings.free_delivery_threshold ?? ''} onChange={(e) => set('free_delivery_threshold', e.target.value)} placeholder="Ex: 250" /></div>
        </div>
        <p className="mt-4 text-[12px] text-stone">Ces frais sont utilisés par la fonction SQL <code>create_cod_order</code> (migration 0004) pour calculer le total côté serveur.</p>
      </div>

      <div className="border border-[#D9D6D1] p-6 md:p-8 bg-white/20">
        <h3 className="text-[12px] font-medium tracking-[0.16em] uppercase text-ink mb-6">Réseaux sociaux</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div><label className="field-label">Instagram URL</label><input className="field-input" value={settings.instagram_url || ''} onChange={(e) => set('instagram_url', e.target.value)} placeholder="https://instagram.com/..." /></div>
          <div><label className="field-label">Facebook URL</label><input className="field-input" value={settings.facebook_url || ''} onChange={(e) => set('facebook_url', e.target.value)} placeholder="https://facebook.com/..." /></div>
          <div><label className="field-label">TikTok URL</label><input className="field-input" value={settings.tiktok_url || ''} onChange={(e) => set('tiktok_url', e.target.value)} placeholder="https://tiktok.com/@..." /></div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button type="submit" className="btn-primary !py-3 !px-6" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}</button>
        {msg && <p className="text-[13px] text-[#4A7A5E]">{msg}</p>}
      </div>
    </form>
  )
}

