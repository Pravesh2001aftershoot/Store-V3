import { useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { packageById, productById } from '../data/catalog'
import { scrollToEl, usePreviewData, usePreviewTarget, useStayOnPage } from '../lib/embed'
import { ProductView } from './Product'
import { PackageView } from './PackageDetail'
import { Home } from './Home'

/**
 * /preview/product/:id and /preview/package/:id — the store's product or package page, as the
 * dashboard's item editor shows it (loaded with `?embed=1&catalog=<id>`). It renders the unsaved
 * draft the editor posts (`usePreviewData`, `{ item }`), or the saved item until the draft arrives.
 * Links stay on the page, and targets `top`, `options` and `details` scroll to that part
 * (`details` also opens every section of the product page's accordion).
 */
export default function StorePreview() {
  const { kind, id } = useParams()
  const data = usePreviewData()
  useStayOnPage()
  const [focus, setFocus] = useState('top')
  const last = useRef('top')
  usePreviewTarget((t) => {
    // `details` opens every accordion section (and leaving it closes them). That height change cuts a
    // smooth scroll short, so the scroll waits for the accordion (0.4s).
    const resize = (t === 'details') !== (last.current === 'details')
    last.current = t
    setFocus(t)
    setTimeout(() => {
      const el = t !== 'top' && document.getElementById(`preview-${t}`)
      if (el && el.offsetParent) scrollToEl(el, 128)
      else window.scrollTo({ top: 0, behavior: 'smooth' })
    }, resize ? 450 : 0)
  })

  const draft = data?.item?.id === id ? data.item : null
  if (kind === 'package') {
    const pkg = draft ?? packageById[id]
    return pkg ? <PackageView pkg={pkg} preview /> : <Missing />
  }
  const product = draft ?? productById[id]
  return product ? <ProductView product={product} preview focus={focus} /> : <Missing />
}

/**
 * /preview/store — the store's home page, as the dashboard's store page editor shows it (loaded with
 * `?embed=1&catalog=<id>`). It renders the unsaved words the editor posts (`{ item: copy }`, already
 * resolved), or the saved ones until they arrive. Targets `hero`, `categories`, `bestsellers`,
 * `packages` and `faq` scroll to that section (`top` to the top); a hidden section leaves the page where it is.
 */
export function StoreHomePreview() {
  const data = usePreviewData()
  useStayOnPage()
  usePreviewTarget((t) => {
    if (t === 'top' || t === 'hero') return window.scrollTo({ top: 0, behavior: 'smooth' })
    const el = document.getElementById(`preview-${t}`)
    if (el && el.offsetParent) scrollToEl(el, 96)
  })
  return <Home copy={data?.item?.hero ? data.item : undefined} />
}

const Missing = () => <p className="p-20 text-center text-14-r text-type-2">Nothing to preview yet.</p>
