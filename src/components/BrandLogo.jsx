import { LOGO_FONTS, LOGO_SIZES, useBrandKit } from '../data/brandKits'
import { cn } from '../lib/utils'

/**
 * The studio's logo as the gallery's brand kit sets it (Dashboard › Brand kit). Where the logo is drawn
 * (cover, footer) passes `tone` for what it sits on: `on-dark` (over a photo or a dark surface) uses the
 * kit's light logo, `on-light` its dark logo. A kit with one logo recolours it to fit; one with none
 * (or a kit set to a text logo with no text) falls back to the studio's own logo (`gallery.logo`).
 * A text logo is set in the kit's font.
 *
 * The height is `--logo-h` (set by `className`, e.g. `[--logo-h:28px]`, or by `h`) × the kit's size for
 * `where` — `cover` or `footer` — so each template keeps its own proportions and the kit scales them.
 */
export default function BrandLogo({ gallery, tone, where = 'cover', h, className, style }) {
  const { logo } = useBrandKit()
  const dark = tone === 'on-dark'
  const scale = LOGO_SIZES.find((s) => s.id === (where === 'footer' ? logo.footerSize : logo.coverSize))?.scale ?? 1
  const height = `calc(var(--logo-h, 28px) * ${scale})`
  const vars = h ? { '--logo-h': h } : undefined

  if (logo.mode === 'text' && logo.text.value.trim()) {
    const t = logo.text
    return (
      <span
        role="img"
        aria-label={t.value}
        className={cn('inline-block whitespace-nowrap leading-none', dark ? 'text-static-white' : 'text-type-0', className)}
        style={{
          ...vars,
          ...style,
          fontFamily: LOGO_FONTS.find((f) => f.id === t.font)?.family,
          fontSize: `calc(${height} * 0.8)`,
          fontWeight: t.bold ? 700 : 400,
          letterSpacing: t.wide ? '0.14em' : '-0.01em',
          textTransform: t.upper ? 'uppercase' : 'none',
        }}
      >
        {t.value}
      </span>
    )
  }

  // The logo made for this background, else the other one recoloured, else the studio's own.
  const own = logo.mode === 'image' ? (dark ? logo.light : logo.dark) : null
  const other = logo.mode === 'image' ? (dark ? logo.dark : logo.light) : null
  const src = own ?? other ?? gallery.logo
  const recolour = !own
  return (
    <img
      src={src}
      alt={gallery.studio}
      draggable={false}
      className={cn('w-auto max-w-[60vw] object-contain object-left', recolour && (dark ? 'brightness-0 invert' : 'brightness-0'), className)}
      style={{ ...vars, ...style, height }}
    />
  )
}
