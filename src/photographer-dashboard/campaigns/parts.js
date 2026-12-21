import { Bell, Clock, EnvelopeSimple, Fire, Flower, Gift, Heart, Hourglass, Images, Lightning, Megaphone, ShoppingCart, Snowflake, Sparkle, Storefront, Tag } from '@phosphor-icons/react'
import { createDoc } from '../emails/core/doc'
import { B } from '../emails/core/blocks'
import { couponWindow } from '../../data/campaigns'

// Small things the Campaigns screens share.

/** The icon for each preset and trigger. */
export const PRESET_ICONS = {
  valentines: Heart, 'mothers-day': Flower, 'fathers-day': Gift, 'black-friday': Tag, 'cyber-monday': Lightning,
  holiday: Snowflake, flash: Fire, announce: Megaphone, blank: Sparkle,
}
export const TRIGGER_ICONS = {
  'abandoned-cart': ShoppingCart, 'gallery-expiring': Hourglass, 'gallery-live': Bell, favourites: Heart, 'gallery-expired': Clock,
}
export const CHANNEL_ICONS = { email: EnvelopeSimple, gallery: Images, store: Storefront }

/**
 * A saved email in the Email editor for a campaign: the template's blocks, named after the campaign. Returns the doc (the caller
 * saves it with `useEmailDrafts().upsert`), or null when there's no such template.
 */
export function emailFor(templateId, campaignName) {
  const doc = createDoc(templateId)
  return doc ? { ...doc, name: `${campaignName}: ${doc.name}`.slice(0, 60) } : null
}

const isCouponBlock = (b) => b.kind === 'code' && b.style === 'coupon'

/**
 * An email carrying `coupon`: its coupon blocks show the code (one is added above the footer when it has none), and the note
 * names the days the code works on. With no coupon, the coupon blocks come out, so a reminder email has no code in it.
 * Passcode blocks are left alone.
 */
export function withCoupon(doc, coupon) {
  if (!coupon) return { ...doc, blocks: doc.blocks.filter((b) => !isCouponBlock(b)) }
  const note = couponWindow(coupon) ? `${couponWindow(coupon)}.` : null
  const show = (b) => ({ ...b, value: coupon.code, ...(note ? { note } : {}) })
  if (doc.blocks.some(isCouponBlock)) return { ...doc, blocks: doc.blocks.map((b) => (isCouponBlock(b) ? show(b) : b)) }
  const at = doc.blocks.findIndex((b) => b.kind === 'footer')
  const block = show(B.code('coupon', 'Your code', coupon.code, ''))
  return { ...doc, blocks: at < 0 ? [...doc.blocks, block] : [...doc.blocks.slice(0, at), block, ...doc.blocks.slice(at)] }
}

/** A campaign without one coupon: every channel that used it goes back to none. */
export const dropCoupon = (c, id) => ({
  ...c,
  coupons: c.coupons.filter((k) => k.id !== id),
  channels: Object.fromEntries(Object.entries(c.channels).map(([k, v]) => [k, k === 'email'
    ? { ...v, items: v.items.map((m) => (m.couponId === id ? { ...m, couponId: null } : m)) }
    : v.couponId === id ? { ...v, couponId: null } : v])),
})
