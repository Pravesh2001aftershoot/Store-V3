import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PromoBanner } from './ui'
import { BANNER_LINKS, bannersFor, campaignStore, couponLabel } from '../data/campaigns'
import { galleryPath } from '../data/galleries'
import { galleryAccessStore } from '../photographer-dashboard/gallery/access'
import { isEmbedded } from '../lib/embed'
import { useStore } from '../state/store'

// Campaign banners on the client pages (the dashboard's Campaigns tab makes them). Which ones show: see `bannersFor` in
// data/campaigns.js. In the dashboard's preview (`?embed=1&campaign=<id>`) only that campaign's banners show, whatever its dates.

/**
 * The banners for `channel` ('gallery' | 'store') on this page, each `{ campaign, banner, coupon }`. `galleryId` is the
 * gallery the client is in (the store takes it from the gallery they came from).
 */
export function useCampaignBanners(channel, galleryId) {
  const [list] = campaignStore.use()
  const { totals } = useStore()
  const cart = totals.itemCount
  const expiry = galleryAccessStore(galleryId).get()?.expiry?.all ?? ''
  const only = isEmbedded() ? new URLSearchParams(window.location.search).get('campaign') || undefined : undefined
  return useMemo(
    () => bannersFor(list, channel, galleryId, { only, ctx: { cart, expiry } }),
    [list, channel, galleryId, only, cart, expiry]
  )
}

const dismissKey = (item) => `store-v3:banner-dismissed:${item.campaign.id}:${item.banner.type}`

/** Which banners the visitor has closed this session (the strip and the pop-up can be closed; the dashboard's preview never remembers). */
export function useDismissed() {
  const [seen, setSeen] = useState(() => new Set())
  const embedded = isEmbedded()
  const is = useCallback((item) => seen.has(dismissKey(item)) || (!embedded && sessionStorage.getItem(dismissKey(item)) === '1'), [seen, embedded])
  const dismiss = useCallback((item) => {
    if (!isEmbedded()) { try { sessionStorage.setItem(dismissKey(item), '1') } catch { /* storage unavailable: closed for now only */ } }
    setSeen((s) => new Set(s).add(dismissKey(item)))
  }, [])
  return { is, dismiss }
}

/**
 * One banner as the client sees it: the message, its coupon (code and what it gives) and a CTA that goes where the
 * campaign says. `type` overrides the banner's own (the dashboard's preview of a type before it's saved). `onGallery` is
 * what "The gallery" does inside the gallery itself (scroll to the photos); elsewhere it opens the gallery.
 */
export function CampaignBanner({ item, type, galleryId, onGallery, onDismiss, className }) {
  const { banner, coupon } = item
  const link = BANNER_LINKS.find((l) => l.id === banner.to) ?? BANNER_LINKS[0]
  const ctaProps = link.path
    ? { as: Link, to: link.path }
    : onGallery ? { onClick: onGallery } : { as: Link, to: galleryPath(galleryId) }
  return (
    <PromoBanner
      type={type ?? banner.type}
      tone={banner.tone}
      headline={banner.headline}
      body={banner.body}
      cta={banner.cta}
      ctaProps={ctaProps}
      code={coupon?.code}
      discount={coupon ? couponLabel(coupon) : undefined}
      onDismiss={onDismiss}
      className={className}
    />
  )
}
