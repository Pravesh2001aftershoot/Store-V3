import { useEffect, useMemo } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useCatalogs, useStoreDraft } from '../../data/storeConfig'
import { notify } from '../../gallery/lib/actions'
import { ScreenContext } from './EditorScreen'
import ProductEditor from './ProductEditor'
import CustomProductEditor from './CustomProductEditor'
import PackageEditor from './PackageEditor'

/**
 * /dashboard/store/:catalogId/products/:itemId and …/packages/:itemId — one product or package,
 * edited full screen. Edits are a draft (`useStoreDraft`) until Save; leaving with unsaved changes
 * asks first, and so does closing or reloading the tab.
 */
export default function ItemScreen({ kind }) {
  const { catalogId, itemId } = useParams()
  const { catalogs } = useCatalogs()
  if (!catalogs.some((c) => c.id === catalogId)) return <Navigate to="/dashboard/store" replace />
  return <Screen key={`${catalogId}/${itemId}`} kind={kind} catalogId={catalogId} itemId={itemId} />
}

function Screen({ kind, catalogId, itemId }) {
  const s = useStoreDraft(catalogId)
  const navigate = useNavigate()
  const listUrl = `/dashboard/store/${catalogId}${kind === 'packages' ? '?view=packages' : ''}`
  const item = kind === 'packages' ? s.allPackages.find((p) => p.id === itemId) : s.allProducts.find((p) => p.id === itemId)

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!s.dirty) return
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [s.dirty])

  const ctx = useMemo(() => ({
    eyebrow: `${s.catalog?.name ?? 'Catalog'} · ${kind === 'packages' ? 'Package' : 'Product'}`,
    backLabel: s.catalog?.name ?? 'Catalog',
    // The live preview loads the store's own page for this item; Open shows the saved one in a new tab.
    previewSrc: `/preview/${kind === 'packages' ? 'package' : 'product'}/${itemId}?catalog=${catalogId}`,
    previewHref: `/${kind === 'packages' ? 'packages' : 'product'}/${itemId}?catalog=${catalogId}`,
    previewLabel: kind === 'packages' ? 'Package page' : 'Product page',
    dirty: s.dirty,
    onBack: () => {
      if (s.dirty && !window.confirm(`Leave without saving? Your changes to ${item?.name ?? 'this item'} will be lost.`)) return
      navigate(listUrl)
    },
    onSave: () => { s.save(); notify(`${item?.name ?? 'Changes'} saved`) },
    onDismiss: s.dismiss,
  }), [s, item, kind, catalogId, itemId, listUrl, navigate])

  if (!item) return <Navigate to={listUrl} replace />
  // Deleting saves straight away, so leave without asking.
  const onClose = () => navigate(listUrl, { replace: true })
  const props = { id: itemId, s, onClose }
  return (
    <ScreenContext.Provider value={ctx}>
      {kind === 'packages' ? <PackageEditor {...props} /> : s.isOwnProduct(itemId) ? <CustomProductEditor {...props} /> : <ProductEditor {...props} />}
    </ScreenContext.Provider>
  )
}

