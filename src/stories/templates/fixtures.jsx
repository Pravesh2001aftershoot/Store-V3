import { useLayoutEffect, useMemo, useState } from 'react'
import { DEFAULT_GALLERY, GalleryProvider, getGalleries, getGallery, withBranding } from '../../data/galleries'
import { photos as galleryPhotos } from '../../data/gallery'
import { coverPhoto as sampleCover } from '../../gallery/data/photos'
import { defaultContent as coverDefaults, useCoverConfig } from '../../gallery/templates/cover/config'
import { useCoverPhoto, CENTER } from '../../gallery/templates/cover/photo'
import { MAX_PHOTOS } from '../../gallery/templates/cover/config'
import { defaultContent as footerDefaults, defaultSocials, useFooterConfig } from '../../gallery/templates/footer/config'
import { useSectionConfig } from '../../gallery/templates/set-header/config'
import { usePortfolio } from '../../portfolio/data/config'

// Shared fixtures for the gallery template and editor stories. Real data only: the sample gallery
// from the registry (with the studio's branding), its photos, and the portfolio profile.

/** The sample gallery, as the gallery page renders it. */
export const gallery = withBranding(getGallery(DEFAULT_GALLERY) ?? getGalleries()[0])

/** Every gallery photo, and the sample's default cover photo. */
export const photos = galleryPhotos
export const coverPhoto = photos.find((p) => p.id === sampleCover.id) ?? sampleCover

/** Collection names (no "All"), the photos in collection order and each collection's range. */
export const collections = gallery.collections.filter((c) => c !== 'All')
export const ordered = collections.flatMap((c) => photos.filter((p) => p.collection === c))
export const sections = (() => {
  let start = 0
  return collections.map((title) => {
    const n = photos.filter((p) => p.collection === title).length
    const s = { title, start, end: start + n }
    start += n
    return s
  }).filter((s) => s.end > s.start)
})()

/** Slots for composed covers when no hook is involved: the cover photo, then the next two photos. */
export const slots = [coverPhoto, ...photos.filter((p) => p.id !== coverPhoto.id).slice(0, MAX_PHOTOS - 1)].map((p) => ({ ...p, focus: CENTER }))

/** The cover's own words (unedited), as GalleryPage builds them. */
export const coverText = coverDefaults(gallery, photos.length)

/**
 * Every story renders inside its own gallery id, so its saved settings (cover, footer, headings…)
 * never clash with another story's, or with the docs page's other iframes through storage events.
 */
export const withStoryGallery = (Story, ctx) => (
  <GalleryProvider id={`sb-${ctx.id}`}>
    <Story />
  </GalleryProvider>
)

/** Narrows the story to a phone or tablet frame (`parameters.frame` in px), so container queries respond. */
export const withFrame = (Story, ctx) => {
  const w = ctx.parameters.frame
  if (!w) return <Story />
  return (
    <div style={{ maxWidth: w, margin: '0 auto' }}>
      <Story />
    </div>
  )
}

/** Story parameters for a phone or tablet story: the viewport plus the frame width. */
export const phone = { globals: { viewport: { value: 'phone' } }, parameters: { frame: 390 } }
export const tablet = { globals: { viewport: { value: 'tablet' } }, parameters: { frame: 820 } }

/** `args` minus undefined values, so an untouched control falls back to the template's preset. */
export const defined = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== ''))

/** Select-control argType for an option list from config.js (`[{ id, label }]`). */
export const select = (options, description) => ({
  control: { type: 'select', labels: Object.fromEntries(options.map((o) => [o.id, o.label ?? o.name ?? String(o.id)])) },
  options: options.map((o) => o.id),
  description,
})

/**
 * Runs `seed` once per change of `key`, before the children draw: settings are seeded through the
 * same hook setters the editors use. Returns whether the seed has been applied.
 */
function useSeed(key, seed) {
  const [done, setDone] = useState(null)
  useLayoutEffect(() => {
    seed()
    setDone(key)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return done === key
}

/**
 * Cover settings (`useCoverConfig`) seeded from `{ template, layout, show, content }`.
 * Also resets the cover photos. Returns `[cover, media, ready]`.
 */
export function useSeededCover(seed = {}) {
  const cover = useCoverConfig(coverText)
  const media = useCoverPhoto(coverPhoto, photos)
  const ready = useSeed(JSON.stringify(seed), () => {
    cover.reset()
    media.reset()
    if (seed.template) cover.applyTemplate(seed.template)
    if (seed.layout && Object.keys(seed.layout).length) cover.setLayout(seed.layout)
    if (seed.show && Object.keys(seed.show).length) cover.setShow(seed.show)
    if (seed.content && Object.keys(seed.content).length) cover.setContent(seed.content)
  })
  return [cover, media, ready]
}

/** The footer's words and socials from the portfolio profile, as FooterSection builds them. */
export function useFooterDefaults() {
  const { profile } = usePortfolio()
  const defaults = useMemo(() => footerDefaults(gallery, profile), [profile])
  const socials = useMemo(() => defaultSocials(profile), [profile])
  return { defaults, socials }
}

/**
 * Footer settings (`useFooterConfig`) seeded from `{ template, layout, show, content, socials }`.
 * The same per-gallery state FooterSection reads, so seeding here also seeds it. Returns `[footer, ready]`.
 */
export function useSeededFooter(seed = {}) {
  const { defaults, socials } = useFooterDefaults()
  const footer = useFooterConfig(defaults, socials)
  const ready = useSeed(JSON.stringify(seed), () => {
    footer.reset()
    if (seed.template) footer.applyTemplate(seed.template)
    if (seed.layout && Object.keys(seed.layout).length) footer.setLayout(seed.layout)
    if (seed.show && Object.keys(seed.show).length) footer.setShow(seed.show)
    if (seed.content && Object.keys(seed.content).length) footer.setContent(seed.content)
    if (seed.socials) footer.setSocials(() => seed.socials)
  })
  return [footer, ready]
}

/**
 * Heading settings (`useSectionConfig`) seeded from `{ template, perSet, matchCover, type }`, against
 * a cover seeded from `cover` (`useSeededCover`'s seed). Returns `[headings, cover, ready]`.
 */
export function useSeededHeadings(seed = {}, coverSeed = {}) {
  const [cover, , coverReady] = useSeededCover(coverSeed)
  const headings = useSectionConfig(cover.config)
  const ready = useSeed(JSON.stringify(seed), () => {
    headings.reset()
    if (seed.template) headings.applyTemplate(seed.template)
    if (seed.layout && Object.keys(seed.layout).length) headings.setLayout(seed.layout)
    if (seed.perSet) headings.setPerSet(true)
    if (seed.matchCover === false || seed.type) headings.setType({ ...(seed.type ?? {}), ...(seed.matchCover === false ? { matchCover: false } : {}) })
  })
  return [headings, cover, ready && coverReady]
}

/**
 * A play function that waits for an element in the story's document and clicks it.
 * The editors render in a portal (Radix Dialog), so this searches the whole document.
 */
const find = async (doc, selector, text) => {
  for (let i = 0; i < 60; i++) {
    const el = [...doc.querySelectorAll(selector)].find((e) => !text || e.textContent.trim() === text)
    if (el) return el
    await new Promise((r) => setTimeout(r, 50))
  }
  return null
}
export const clickPlay = (selector, text) => async ({ canvasElement }) => {
  const el = await find(canvasElement.ownerDocument, selector, text)
  el?.click()
}
/** Opens an editor tab by its label. */
export const openTab = (label) => clickPlay('[role="tab"]', label)
