import BrandLogo from '../../../components/BrandLogo'
import { ArrowRight } from '@phosphor-icons/react'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '../../../components/ui'
import PhotographerLink from '../../../components/PhotographerLink'
import { cn } from '../../../lib/utils'
import { coverSurface, useGalleryBackground } from '../../lib/background'
import { CTA_BUTTON_SIZE, SURFACES, shapeRatio } from './config'
import { CENTER } from './photo'
import { font } from '../set-header/config'

const ease = [0.22, 1, 0.36, 1]

// Composed covers: the photo sits on a solid backdrop instead of filling the screen.
//
// The root is a size container, so everything inside is sized against the cover itself
// (cqw / cqh), never the window: the preview beside the editor and the template thumbnails
// render exactly like the real cover, just smaller.
//
// `still` renders without motion or interactive elements (template thumbnails).

/** Title scale per `titleSize`. */
const TK = { s: 0.75, m: 1, l: 1.3 }

/** A title `base`cqw wide on the cover, capped at its 1280px-wide size, with a floor that still reads as a headline on phones. */
const fs = (base) => `clamp(${(base * 5.6).toFixed(1)}px, ${base.toFixed(2)}cqw, ${(base * 12.8).toFixed(1)}px)`

/** Room for the Edit / Print store buttons that sit over the top of every cover. */
const BAR = 'max(72px, var(--my))'

/** Width for a photo of ratio `r` that's `h`cqh tall, but never wider than `maxW`. */
const framed = (h, r, maxW) => ({ width: `min(${maxW}, ${(h * r).toFixed(2)}cqh)`, aspectRatio: r })

const PAD = 'var(--my) var(--mx)'

/** Collage prints: where each sits on the cover and its tilt. Slot order, so slot 0 is top left. */
const PRINTS = [
  { pos: { left: '5%', top: '12%' }, rot: -6 },
  { pos: { right: '6%', top: '18%' }, rot: 5 },
  { pos: { left: '10%', bottom: '5%' }, rot: 4 },
  { pos: { right: '4%', bottom: '8%' }, rot: -4 },
]

/** Binder prints: a slight tilt each, so the ringed row reads as loose prints. */
const TILT = [-1.2, 0.8, -0.6, 1.4]

/** Typefaces for the editorial covers (already loaded for the collection headings). */
const serif = font('garamond').family
const mono = font('mono').family

/** A title split into two halves (by words) for layouts that set it in two places. One word: `[word, '']`. */
const halves = (t) => {
  const w = t.trim().split(/\s+/)
  if (w.length < 2) return [t.trim(), '']
  const n = Math.max(1, Math.floor(w.length / 2))
  return [w.slice(0, n).join(' '), w.slice(n).join(' ')]
}

export default function Composed({ gallery, slots, config, still, onEnter }) {
  const { layout: L, show, content: C } = config
  const [bg] = useGalleryBackground()
  const surface = coverSurface(L.surface, bg, SURFACES)
  const k = TK[L.titleSize] ?? 1
  const [p0] = slots
  const r = shapeRatio(L.shape, p0)

  const title = (base, className, style) => (
    <Up still={still} as="h1" delay={0.1} className={cn('max-w-full break-words font-light uppercase leading-[0.95]', className)} style={{ fontSize: fs(base * k), ...style }}>
      {C.title || gallery.client}
    </Up>
  )
  const eyebrow = (className) =>
    show.eyebrow && C.eyebrow ? (
      <Up still={still} delay={0.2} className={cn('text-[clamp(12px,1.15cqw,15px)] tracking-[0.04em] opacity-75', className)}>
        {C.eyebrow}
      </Up>
    ) : null
  const subtitle = (className) =>
    show.subtitle && C.subtitle ? (
      <Up still={still} delay={0.28} className={cn('text-[clamp(13px,1.25cqw,16px)] opacity-70', className)}>
        <Subtitle text={C.subtitle} photographer={gallery.photographer} still={still} />
      </Up>
    ) : null
  const logo = (h = 'clamp(18px, 2.4cqw, 30px)') =>
    L.logo !== 'hidden' ? (
      <Up still={still} delay={0.05}>
        <BrandLogo gallery={gallery} tone={surface.dark ? 'on-dark' : 'on-light'} where="cover" h={h} className="opacity-85" />
      </Up>
    ) : null
  const ctas = (align = 'left', className, fill) => (
    <Ctas show={show} C={C} L={L} dark={surface.dark} align={align} still={still} onEnter={onEnter} className={className} fill={fill} />
  )
  const pic = (p, className, style, delay) => <Pic photo={p} className={className} style={style} still={still} delay={delay} />

  let body
  switch (L.composition) {
    case 'banner': {
      const h = { s: 56, m: 70, l: 80 }[L.photoSize]
      const align = L.flip ? 'right' : 'left'
      body = (
        <div className="flex h-full flex-col" style={{ padding: PAD, gap: 'clamp(14px, 2.4cqw, 32px)' }}>
          {pic(p0, 'w-full shrink-0', { height: `${h}%` })}
          <div className="flex min-h-0 flex-1 flex-col gap-[inherit]">
            <div className={cn('flex items-start justify-between gap-6', L.flip && 'flex-row-reverse')}>
              <div className={cn('flex min-w-0 flex-col gap-[clamp(6px,1cqw,14px)]', align === 'right' ? 'items-end text-right' : 'items-start')}>
                {title(3.6)}
                {eyebrow()}
                {subtitle()}
                <div className="@max-xl:hidden">{ctas(align, 'mt-2')}</div>
              </div>
              <div className="shrink-0 pt-2">{logo('clamp(16px, 2cqw, 26px)')}</div>
            </div>
            {/* On a phone-width cover the buttons leave the text column and span the whole cover width, pinned to the bottom margin when there is space left under the text. */}
            <div className="mt-auto @xl:hidden">{ctas(align)}</div>
          </div>
        </div>
      )
      break
    }

    case 'split': {
      const share = { s: 40, m: 50, l: 62 }[L.photoSize]
      body = (
        <div className={cn('flex h-full flex-col @3xl:flex-row', L.flip && '@3xl:flex-row-reverse')} style={{ '--share': `${share}%` }}>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-between gap-6" style={{ padding: PAD }}>
            <div className="flex items-start justify-between gap-4">
              {logo() ?? <span />}
              {eyebrow('text-right')}
            </div>
            <div className="flex flex-col items-start gap-[clamp(8px,1.2cqw,16px)]">
              {title(6.6)}
              {subtitle()}
              {ctas('left', 'mt-2')}
            </div>
          </div>
          {pic(p0, 'order-first h-[var(--share)] w-full shrink-0 @3xl:order-none @3xl:h-full @3xl:w-[var(--share)]')}
        </div>
      )
      break
    }

    case 'frame': {
      const h = { s: 50, m: 64, l: 76 }[L.photoSize]
      const photoBox = framed(h, r, 'min(84cqw, 100cqw - 2 * var(--mx))')
      const hasCtas = show.primaryCta || show.secondaryCta
      body = (
        <div className="relative h-full">
          <div className="absolute inset-x-0 top-0 flex justify-center" style={{ paddingTop: BAR }}>{logo()}</div>
          <div className="absolute inset-0 grid place-items-center">{pic(p0, '', photoBox)}</div>
          {/* Difference blend keeps the title readable across both the backdrop and the photo. */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-[clamp(10px,3cqh,32px)] text-center" style={{ paddingInline: 'var(--mx)' }}>
            {title(4.6, 'text-static-white mix-blend-difference', { letterSpacing: '0.32em', marginRight: '-0.32em' })}
            {show.eyebrow && C.eyebrow && (
              <Up still={still} delay={0.2} className="text-[clamp(13px,1.6cqw,22px)] tracking-[0.12em] text-static-white mix-blend-difference">{C.eyebrow}</Up>
            )}
            {subtitle('text-static-white mix-blend-difference opacity-100')}
          </div>
          <div className="absolute inset-x-0 bottom-0 flex justify-center" style={{ paddingBottom: 'max(16px, calc(var(--my) * 0.6))' }}>
            {/* The buttons fill the photo's width, so they line up with its edges. */}
            {hasCtas ? <div style={{ width: photoBox.width }}>{ctas('center', undefined, true)}</div> : (
              <Up still={still} delay={0.5}>
                {still ? <span className="block h-[clamp(20px,5cqh,40px)] w-px bg-current opacity-50" /> : (
                  <button onClick={onEnter} aria-label="View gallery" className="block px-3 py-1 opacity-50 transition hover:opacity-100">
                    <span className="block h-[clamp(20px,5cqh,40px)] w-px bg-current" />
                  </button>
                )}
              </Up>
            )}
          </div>
        </div>
      )
      break
    }

    case 'strip': {
      const panel = { s: 38, m: 30, l: 22 }[L.photoSize]
      body = (
        <div className={cn('flex h-full flex-col-reverse @3xl:flex-row', L.flip && '@3xl:flex-row-reverse')} style={{ '--panel': `${panel}%` }}>
          <div className="flex shrink-0 flex-col items-center justify-between gap-5 text-center @3xl:h-full @3xl:w-[var(--panel)]" style={{ padding: PAD }}>
            {logo() ?? <span />}
            <div className="flex min-h-0 flex-col items-center gap-[clamp(10px,2cqh,22px)] @max-xl:w-full">
              {title(6, '@3xl:max-h-full @3xl:text-start @3xl:rotate-180 @3xl:[inline-size:fit-content] @3xl:[writing-mode:vertical-rl]')}
              {eyebrow()}
              {subtitle()}
              {ctas('center')}
            </div>
          </div>
          {pic(p0, 'min-h-0 flex-1')}
        </div>
      )
      break
    }

    case 'triptych': {
      const w = { s: 0.7, m: 0.84, l: 0.96 }[L.photoSize]
      const head = `${(3.6 * k * 1.1).toFixed(2)}cqw`
      // As wide as asked, unless three photos of this shape would then be too tall to fit under the title.
      const rowW = `min(calc((100cqw - 2 * var(--mx)) * ${w}), calc((100cqh - 2 * var(--my) - 6rem - ${head}) * ${(3 * r).toFixed(3)}))`
      // Below 576px the photos stack: the column is full width and each photo is sized so all three fit in the height left under the title.
      const stackW = `min(100%, calc((100cqh - 2 * var(--my) - 6rem - ${head} - 20px) / 3 * ${r.toFixed(3)}))`
      body = (
        <div className="flex h-full flex-col items-center justify-center" style={{ padding: PAD }}>
          <div className="flex w-full max-w-full flex-col gap-[clamp(14px,2.4cqw,32px)] @xl:w-(--row)" style={{ '--row': rowW }}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 flex-col items-start gap-[clamp(6px,1cqw,12px)]">
                {title(3.6)}
                {eyebrow()}
                {subtitle()}
              </div>
              <div className="shrink-0 pt-1">{logo('clamp(16px, 2cqw, 26px)')}</div>
            </div>
            <div className="grid grid-cols-1 justify-items-center gap-[10px] @xl:grid-cols-3 @xl:gap-[clamp(4px,1cqw,14px)]" style={{ '--pw': stackW }}>
              {slots.slice(0, 3).map((p, i) => <Fragment key={i}>{pic(p, 'w-(--pw) @xl:w-full', { aspectRatio: r }, i * 0.08)}</Fragment>)}
            </div>
            {ctas('left')}
          </div>
        </div>
      )
      break
    }

    case 'corner': {
      const h = { s: 40, m: 55, l: 68 }[L.photoSize]
      const end = L.flip ? 'left' : 'right'
      body = (
        <div className="relative h-full">
          <div className={cn('absolute top-0 flex flex-col gap-[clamp(8px,1.4cqw,16px)]', end === 'right' ? 'right-0 items-end text-right' : 'left-0 items-start')} style={{ padding: `${BAR} var(--mx) var(--my)` }}>
            {pic(p0, '', framed(h, r, 'max(46cqw, min(72cqw, 300px))'))}
            {eyebrow()}
          </div>
          <div className={cn('absolute top-0', end === 'right' ? 'left-0' : 'right-0')} style={{ padding: 'max(20px, var(--my)) var(--mx)' }}>{logo()}</div>
          <div
            className={cn('absolute bottom-0 flex max-w-full flex-col gap-[clamp(8px,1.2cqw,16px)]', end === 'right' ? 'left-0 items-start' : 'right-0 items-end text-right')}
            style={{ padding: PAD }}
          >
            {title(7.4)}
            {subtitle()}
            {/* The buttons fill the title block's width. */}
            {ctas(end === 'right' ? 'left' : 'right', 'mt-2', true)}
          </div>
        </div>
      )
      break
    }

    case 'collage': {
      // Prints are sized against the cover's average side, so they read the same on a wide desktop cover and a tall phone one.
      const w = { s: 0.12, m: 0.15, l: 0.18 }[L.photoSize]
      body = (
        <div className="relative h-full">
          {PRINTS.map(({ pos, rot }, i) => (
            <div key={i} className="absolute" style={{ ...pos, width: `calc((100cqw + 100cqh) * ${w})`, rotate: `${rot}deg` }}>
              <div className="bg-static-white p-[clamp(4px,0.7cqw,10px)] shadow-xl">
                {pic(slots[i] ?? p0, 'w-full', { aspectRatio: 4 / 5 }, i * 0.08)}
              </div>
            </div>
          ))}
          <div className="absolute left-0 top-0" style={{ padding: 'max(20px, var(--my)) var(--mx)' }}>{logo()}</div>
          <div className="absolute inset-0 grid place-items-center" style={{ paddingInline: 'var(--mx)' }}>
            <div
              className="flex flex-col items-center gap-[clamp(8px,1.4cqw,16px)] text-center shadow-2xl"
              style={{ ...surface.style, background: surface.bg, color: surface.ink, width: 'min(86cqw, max(40cqw, 420px))', padding: 'clamp(24px, 4cqw, 56px)' }}
            >
              {eyebrow('uppercase tracking-[0.16em]')}
              {title(4.2)}
              {subtitle()}
              {ctas('center', 'mt-2')}
            </div>
          </div>
        </div>
      )
      break
    }

    case 'filmstrip': {
      const h = { s: 34, m: 44, l: 54 }[L.photoSize]
      const end = L.flip ? 'right' : 'left'
      body = (
        <div className="relative h-full">
          <div className={cn('absolute top-0', end === 'left' ? 'left-0' : 'right-0')} style={{ padding: 'max(20px, var(--my)) var(--mx)' }}>{logo()}</div>
          <div className="flex h-full flex-col justify-between" style={{ padding: `${BAR} 0 var(--my)`, gap: 'clamp(16px, 3cqh, 32px)' }}>
            <div className={cn('flex flex-col gap-[clamp(6px,1cqw,12px)]', end === 'right' ? 'items-end text-right' : 'items-start')} style={{ paddingInline: 'var(--mx)' }}>
              {title(6.4, 'font-semibold leading-[0.9]')}
              {eyebrow()}
              {subtitle()}
            </div>
            {/* The strip runs edge to edge. Five frames from a 576px cover; below that the first three, 14cqh taller. */}
            <div className="flex h-(--h) shrink-0 gap-[clamp(4px,0.6cqw,8px)] @max-xl:h-(--hp)" style={{ '--h': `${h}cqh`, '--hp': `${h + 14}cqh` }}>
              {slots.slice(0, 5).map((p, i) => (
                <div key={i} className={cn('flex min-w-0 flex-1 flex-col gap-1.5', i >= 3 && '@max-xl:hidden')}>
                  <span className="self-end pr-0.5 text-[clamp(10px,0.9cqw,12px)] tabular-nums opacity-70">{String(i + 1).padStart(2, '0')}</span>
                  {pic(p, 'min-h-0 flex-1', undefined, i * 0.06)}
                </div>
              ))}
            </div>
            <div style={{ paddingInline: 'var(--mx)' }}>{ctas(end)}</div>
          </div>
        </div>
      )
      break
    }

    case 'masthead': {
      const w = { s: 64, m: 82, l: 100 }[L.photoSize]
      const [, p1 = p0, p2 = p0] = slots
      const [a, b] = halves(C.title || gallery.client)
      body = (
        <div className="flex h-full flex-col items-center" style={{ padding: 'max(20px, var(--my)) var(--mx) var(--my)', gap: 'clamp(10px, 2cqh, 24px)' }}>
          {/* Level with the Edit / Print store buttons; on the left on a phone-width cover so it stays clear of them. */}
          <div className="flex min-h-10 items-center @max-xl:self-start">{logo()}</div>
          <div className="flex min-h-0 w-(--w) max-w-full flex-1 flex-col gap-[inherit] @max-xl:w-full" style={{ '--w': `${w}%` }}>
            <Up
              still={still}
              as="h1"
              delay={0.1}
              className={cn('flex flex-wrap items-baseline gap-x-[0.4em] font-semibold uppercase leading-[0.9]', b ? 'justify-between' : 'justify-center')}
              style={{ fontSize: fs(6.6 * k) }}
            >
              <span className="max-w-full break-words">{a}</span>
              {/* ml-auto: if the halves don't fit on one line, the second one wraps to the right edge. */}
              {b && <span className="ml-auto max-w-full break-words">{b}</span>}
            </Up>
            {/* Main photo with two details: beside it in a column from a 576px cover, side by side under it below. */}
            <div className="grid min-h-0 flex-1 grid-cols-[2fr_1fr] grid-rows-2 gap-[clamp(6px,1cqw,14px)] @max-xl:grid-cols-2 @max-xl:grid-rows-[2fr_1fr]">
              {pic(p0, 'row-span-2 min-h-0 @max-xl:col-span-2 @max-xl:row-span-1')}
              {pic(p1, 'min-h-0', undefined, 0.08)}
              {pic(p2, 'min-h-0', undefined, 0.16)}
            </div>
          </div>
          <div className="flex flex-col items-center gap-[clamp(8px,1.4cqh,14px)] text-center @max-xl:w-full">
            {eyebrow('italic')}
            {subtitle()}
            {ctas('center')}
          </div>
        </div>
      )
      break
    }

    case 'feature': {
      const share = { s: 44, m: 54, l: 64 }[L.photoSize]
      const [, p1 = p0, p2 = p0] = slots
      body = (
        <div
          className={cn('flex h-full flex-col @3xl:flex-row', L.flip && '@3xl:flex-row-reverse')}
          style={{ padding: PAD, gap: 'clamp(12px, 2cqw, 28px)', '--share': `${share}%` }}
        >
          <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-between gap-[inherit]">
            <div className="flex flex-col items-start gap-[clamp(6px,1cqw,14px)]">
              <div className="mb-[clamp(4px,2cqh,24px)]">{logo()}</div>
              {title(5.2)}
              {eyebrow()}
              {subtitle()}
              {ctas('left', 'mt-2')}
            </div>
            <div className="grid min-h-0 flex-1 grid-cols-2 gap-[clamp(6px,1cqw,14px)] @3xl:h-[42%] @3xl:flex-none">
              {pic(p1, 'h-full', undefined, 0.08)}
              {pic(p2, 'h-full', undefined, 0.16)}
            </div>
          </div>
          {pic(p0, 'order-first h-[42%] w-full shrink-0 @3xl:order-none @3xl:h-full @3xl:w-(--share)')}
        </div>
      )
      break
    }

    case 'porthole': {
      const d = { s: 44, m: 56, l: 64 }[L.photoSize]
      const end = L.flip ? 'right' : 'left'
      body = (
        <div className="flex h-full flex-col" style={{ padding: PAD, gap: 'clamp(12px, 2cqh, 24px)' }}>
          <div className={cn('flex min-h-10 flex-col justify-center gap-2', end === 'left' ? 'items-start' : 'items-end text-right')}>
            {logo()}
            {eyebrow()}
          </div>
          {/* The round photo overlaps a second print set behind it, on the side away from the title. Centred in the space left. */}
          <div className="grid min-h-0 flex-1 place-items-center">
            <div className="relative" style={{ width: `min(${(d * 1.22).toFixed(1)}cqh, 88cqw)` }}>
              {pic(slots[1] ?? p0, 'absolute', { width: '41%', aspectRatio: 2 / 3, top: '-4%', [end === 'left' ? 'right' : 'left']: 0 }, 0.1)}
              {pic(p0, 'relative w-[82%] rounded-full', { aspectRatio: 1, [end === 'left' ? 'marginRight' : 'marginLeft']: 'auto' })}
            </div>
          </div>
          <div className={cn('flex flex-col gap-[clamp(10px,1.6cqw,20px)] @xl:flex-row @xl:items-end @xl:justify-between', end === 'right' && 'items-end text-right @xl:flex-row-reverse')}>
            <div className={cn('flex min-w-0 flex-col gap-[clamp(6px,1cqw,12px)]', end === 'right' ? 'items-end' : 'items-start')}>
              <Up still={still} as="h1" delay={0.1} className="max-w-full break-words font-light uppercase leading-[0.95]" style={{ fontSize: fs(7.4 * k) }}>
                {C.title || gallery.client}
                {/* A closing rule after the last word, as in an editorial headline. */}
                <span aria-hidden className="ml-[0.25em] inline-block h-[0.05em] w-[1.1em] bg-current align-middle" />
              </Up>
              {subtitle()}
            </div>
            {ctas(end === 'left' ? 'right' : 'left', 'shrink-0')}
          </div>
        </div>
      )
      break
    }

    case 'column': {
      const h = { s: 16, m: 20, l: 24 }[L.photoSize]
      const text = C.title || gallery.client
      const [a, b] = halves(text)
      const word = (w, className) => (
        <Up still={still} delay={0.1} className={cn('font-light uppercase leading-[0.9] [writing-mode:vertical-rl]', className)} style={{ fontSize: fs(7 * k) }}>
          <span aria-hidden>{w}</span>
        </Up>
      )
      body = (
        <div className="relative h-full">
          <div className="absolute left-0 top-0" style={{ padding: 'max(20px, var(--my)) var(--mx)' }}>{logo()}</div>
          <div className="flex h-full flex-col" style={{ padding: `${BAR} var(--mx) var(--my)`, gap: 'clamp(12px, 2cqh, 24px)' }}>
            <h1 className="sr-only">{text}</h1>
            {/* The words hug the photo column: the first half reads bottom to top, ending at its foot on the left;
                the second reads top to bottom from its head on the right. */}
            <div className="flex min-h-0 flex-1 items-center justify-center">
              <div className="flex max-h-full items-stretch gap-[clamp(8px,1.6cqw,24px)]">
                <div className="flex items-end">{word(a, 'rotate-180')}</div>
                <div className="flex shrink-0 flex-col justify-center gap-[clamp(4px,0.8cqh,10px)]">
                  {slots.slice(0, 3).map((p, i) => <Fragment key={i}>{pic(p, '', framed(h, r, '56cqw'), i * 0.08)}</Fragment>)}
                </div>
                <div className="flex items-start">{b ? word(b) : <span className="w-[1em]" style={{ fontSize: fs(7 * k) }} />}</div>
              </div>
            </div>
            <div className="flex flex-col items-center gap-[clamp(6px,1.2cqh,12px)] text-center">
              {eyebrow()}
              {subtitle()}
              {ctas('center')}
            </div>
          </div>
        </div>
      )
      break
    }

    case 'spread': {
      // A portfolio spread: two stacked photos, a tall photo, then a narrow text column with the title at its foot.
      // Below a 768px cover: the tall photo on top, the two others side by side, the text under them.
      const main = { s: 1, m: 1.3, l: 1.6 }[L.photoSize]
      const [, p1 = p0, p2 = p0] = slots
      const f = L.flip
      const cols = f ? `minmax(0,0.75fr) minmax(0,${main}fr) minmax(0,1fr)` : `minmax(0,1fr) minmax(0,${main}fr) minmax(0,0.75fr)`
      const side = f ? '@3xl:col-start-3' : '@3xl:col-start-1'
      body = (
        <div className="flex h-full flex-col" style={{ padding: 'max(20px, var(--my)) var(--mx) var(--my)', gap: 'clamp(10px, 1.6cqw, 20px)' }}>
          <div className={cn('flex min-h-10 items-center', f && '@3xl:justify-end')}>{logo('clamp(16px, 2cqw, 26px)')}</div>
          <div
            className="grid min-h-0 flex-1 grid-cols-2 grid-rows-[2fr_1fr_auto] gap-[clamp(6px,1.2cqw,16px)] @3xl:grid-cols-(--cols) @3xl:grid-rows-2"
            style={{ '--cols': cols }}
          >
            {pic(p1, cn('col-start-1 row-start-2 min-h-0 @3xl:row-start-1', side), undefined, 0.08)}
            {pic(p2, cn('col-start-2 row-start-2 min-h-0 @3xl:row-start-2', side), undefined, 0.16)}
            {pic(p0, 'col-span-2 row-start-1 min-h-0 @3xl:col-span-1 @3xl:col-start-2 @3xl:row-span-2')}
            <div className={cn('col-span-2 row-start-3 flex flex-col items-start justify-end gap-[clamp(6px,1cqw,12px)] @3xl:col-span-1 @3xl:row-span-2 @3xl:row-start-1 @3xl:pl-[clamp(4px,1cqw,16px)]', f ? '@3xl:col-start-1 @3xl:pl-0 @3xl:pr-[clamp(4px,1cqw,16px)]' : '@3xl:col-start-3')}>
              {title(2.8)}
              {subtitle()}
              {eyebrow()}
              {ctas('left', 'mt-2')}
            </div>
          </div>
        </div>
      )
      break
    }

    case 'lookbook': {
      // Half the cover is one photo, edge to edge; the other half holds a 2 × 2 grid of four more, then the title, centred.
      const share = { s: 42, m: 50, l: 58 }[L.photoSize]
      body = (
        <div className={cn('flex h-full flex-col @3xl:flex-row', L.flip && '@3xl:flex-row-reverse')} style={{ '--share': `${share}%` }}>
          {pic(p0, 'h-[38%] w-full shrink-0 @3xl:h-full @3xl:w-(--share)')}
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center gap-[clamp(12px,2.4cqh,28px)] text-center" style={{ padding: `max(56px, var(--my)) var(--mx) var(--my)` }}>
            <div className="absolute left-0 top-0" style={{ padding: 'max(20px, var(--my)) var(--mx)' }}>{logo('clamp(16px, 2cqw, 26px)')}</div>
            <div className="grid w-[min(100%,26cqh)] shrink grid-cols-2 gap-[clamp(6px,1cqw,14px)] @3xl:w-[min(76%,40cqh)]">
              {[1, 2, 3, 4].map((i) => <Fragment key={i}>{pic(slots[i] ?? p0, 'aspect-square w-full', undefined, i * 0.06)}</Fragment>)}
            </div>
            <div className="flex flex-col items-center gap-[clamp(6px,1cqw,12px)] @max-xl:w-full">
              {title(3.4)}
              {subtitle()}
              {eyebrow()}
              {ctas('center', 'mt-2')}
            </div>
          </div>
        </div>
      )
      break
    }

    case 'index': {
      // A numbered contact row of six photos, each captioned with its collection, over a huge bold title.
      // Below a 576px cover the six sit in two rows of three.
      const h = { s: 30, m: 38, l: 46 }[L.photoSize]
      body = (
        <div className="flex h-full flex-col" style={{ padding: 'max(20px, var(--my)) var(--mx) var(--my)', gap: 'clamp(12px, 2.4cqh, 28px)' }}>
          <div className="flex min-h-10 items-center">{logo('clamp(16px, 2cqw, 26px)')}</div>
          <div className="grid grid-cols-3 gap-x-[clamp(6px,1.2cqw,18px)] gap-y-[clamp(10px,2cqh,20px)] @xl:grid-cols-6" style={{ '--h': `${h}cqh`, '--hp': `${(h * 0.55).toFixed(1)}cqh` }}>
            {slots.slice(0, 6).map((p, i) => (
              <div key={i} className="flex min-w-0 flex-col gap-[clamp(4px,0.8cqh,8px)]">
                {pic(p, 'h-(--h) w-full @max-xl:h-(--hp)', undefined, i * 0.06)}
                <span className="text-[clamp(9px,0.8cqw,11px)] tabular-nums opacity-60">{String(i + 1).padStart(2, '0')}</span>
                {p.collection && <span className="truncate text-[clamp(10px,1cqw,13px)] uppercase leading-tight tracking-[0.04em]">{p.collection}</span>}
              </div>
            ))}
          </div>
          <div className="mt-auto flex flex-col gap-[clamp(10px,2cqh,20px)]">
            <div className="flex flex-col gap-3 @xl:flex-row @xl:items-end @xl:justify-between">
              <div className="flex min-w-0 flex-col items-start gap-1">
                {eyebrow()}
                {subtitle()}
              </div>
              {ctas('right', 'shrink-0')}
            </div>
            {/* Bigger than the shared title scale allows: the title is the cover here, nearly edge to edge. */}
            {title(9, 'font-semibold leading-[0.84] tracking-[-0.02em]', { fontSize: `clamp(${(44 * k).toFixed(0)}px, ${(11 * k).toFixed(2)}cqw, ${(190 * k).toFixed(0)}px)` })}
          </div>
        </div>
      )
      break
    }

    case 'binder': {
      // Four prints in a row, joined by pairs of rings across the gaps, with quiet mono type above and below.
      // Below a 576px cover: two by two, rings only between the prints that sit side by side.
      const w = { s: 0.66, m: 0.8, l: 0.94 }[L.photoSize]
      const rowW = `min(calc((100cqw - 2 * var(--mx)) * ${w}), calc(50cqh * ${(4 * r).toFixed(3)}))`
      const stackW = `min(100%, calc(44cqh * ${r.toFixed(3)}))`
      const gap = 'clamp(14px, 1.8cqw, 26px)'
      body = (
        <div className="flex h-full flex-col" style={{ padding: 'max(20px, var(--my)) var(--mx) var(--my)', gap: 'clamp(12px, 2.4cqh, 28px)' }}>
          <div className="flex flex-col items-start gap-[clamp(6px,1cqh,12px)] @xl:max-w-[50%]" style={{ fontFamily: mono }}>
            {logo('clamp(16px, 2cqw, 26px)')}
            {title(1.9, 'font-normal leading-[1.2] tracking-[0.02em]')}
            {subtitle('uppercase text-[clamp(11px,0.95cqw,13px)] tracking-[0.02em]')}
          </div>
          <div className="grid min-h-0 flex-1 place-items-center">
            <div
              className="grid w-(--pw) grid-cols-2 gap-x-(--gap) gap-y-[clamp(14px,2.4cqh,24px)] @xl:w-(--row) @xl:grid-cols-4"
              style={{ '--row': rowW, '--pw': stackW, '--gap': gap }}
            >
              {slots.slice(0, 4).map((p, i) => (
                <div key={i} className="relative bg-static-white p-[clamp(3px,0.5cqw,8px)] shadow-lg" style={{ rotate: `${TILT[i]}deg` }}>
                  {pic(p, 'w-full', { aspectRatio: r }, i * 0.08)}
                  {i < 3 && [28, 72].map((t) => (
                    <span
                      key={t}
                      aria-hidden
                      className={cn('absolute z-10 h-[clamp(6px,0.8cqw,10px)] w-[clamp(24px,3cqw,40px)] -translate-y-1/2 translate-x-1/2 rounded-full border-2 border-current opacity-60', i === 1 && '@max-xl:hidden')}
                      style={{ top: `${t}%`, right: 'calc(var(--gap) / -2)' }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3 @xl:flex-row @xl:items-end @xl:justify-between">
            <div style={{ fontFamily: mono }}>{eyebrow('uppercase text-[clamp(11px,0.95cqw,13px)]')}</div>
            {ctas('right', 'shrink-0')}
          </div>
        </div>
      )
      break
    }

    case 'titlecard': {
      // Two photos edge to edge, side by side (stacked below a 768px cover), with the title on a card centred over the seam.
      const share = { s: 40, m: 50, l: 60 }[L.photoSize]
      const [, p1 = p0] = slots
      body = (
        <div className="relative h-full">
          <div className="flex h-full flex-col @3xl:flex-row" style={{ '--share': `${share}%` }}>
            {pic(p0, 'h-(--share) w-full shrink-0 @3xl:h-full @3xl:w-(--share)')}
            {pic(p1, 'min-h-0 min-w-0 flex-1', undefined, 0.1)}
          </div>
          <div className="absolute inset-0 grid place-items-center" style={{ padding: `${BAR} var(--mx) var(--my)` }}>
            <div
              className="relative flex w-[min(100%,max(44cqw,440px))] flex-col items-center gap-[clamp(8px,1.4cqh,16px)] text-center shadow-2xl"
              style={{ background: surface.bg, color: surface.ink, padding: 'clamp(28px, 4cqw, 56px)' }}
            >
              {/* The inset rule, as on a printed card. */}
              <span aria-hidden className="pointer-events-none absolute inset-[clamp(6px,0.7cqw,10px)] border border-current opacity-30" />
              {logo('clamp(14px, 1.6cqw, 22px)')}
              <div style={{ fontFamily: serif }}>{title(3.2, 'font-normal leading-[1.05]', { letterSpacing: '0.12em', marginRight: '-0.12em' })}</div>
              {eyebrow()}
              {subtitle('max-w-[42ch]')}
              {ctas('center', 'relative mt-2')}
            </div>
          </div>
        </div>
      )
      break
    }

    case 'margin': {
      // A ruled frame: a top band with the logo, a narrow rail with the label and the photographer set vertically,
      // then one print with the title beside its foot (under it below a 768px cover).
      const h = { s: 46, m: 58, l: 70 }[L.photoSize]
      const f = L.flip
      const vertical = 'max-h-[46%] overflow-hidden text-[clamp(10px,0.95cqw,13px)] uppercase tracking-[0.16em] [writing-mode:vertical-rl] rotate-180'
      body = (
        <div className="flex h-full flex-col">
          <div className="flex h-20 shrink-0 items-center justify-center border-b border-current/25 @max-xl:justify-start" style={{ paddingInline: 'var(--mx)' }}>
            {logo('clamp(14px, 1.8cqw, 24px)')}
          </div>
          <div className={cn('flex min-h-0 flex-1', f && 'flex-row-reverse')}>
            <div
              className={cn('flex shrink-0 flex-col items-center justify-between border-current/25 py-[clamp(16px,3cqh,32px)]', f ? 'border-l' : 'border-r')}
              style={{ width: 'clamp(36px, 4.4cqw, 60px)', fontFamily: serif }}
            >
              <span className={vertical}>{show.eyebrow && C.eyebrow}</span>
              <span className={vertical}>{gallery.photographer}</span>
            </div>
            <div className="grid min-h-0 min-w-0 flex-1 place-items-center" style={{ padding: 'var(--my) var(--mx)' }}>
            <div
              className={cn('flex w-full flex-col gap-[clamp(16px,3cqh,28px)] @3xl:w-auto @3xl:items-end', f ? '@3xl:flex-row-reverse' : '@3xl:flex-row')}
              style={{ '--pw': `min(100%, ${(h * r).toFixed(2)}cqh)`, '--pwp': `min(100%, ${((h - 18) * r).toFixed(2)}cqh)` }}
            >
              {pic(p0, 'w-(--pwp) shrink-0 @3xl:w-(--pw)', { aspectRatio: r })}
              <div className={cn('flex flex-col gap-[clamp(8px,1.4cqh,16px)] @3xl:w-[min(30cqw,360px)] @3xl:shrink-0 @3xl:pb-[1%]', f ? '@3xl:items-end @3xl:text-right' : 'items-start')}>
                <div className="flex flex-col gap-[clamp(6px,1cqh,10px)]" style={{ fontFamily: serif }}>
                  {title(3, 'font-normal leading-[1.1]', { letterSpacing: '0.06em' })}
                  {subtitle('italic text-[clamp(14px,1.35cqw,18px)]')}
                </div>
                {ctas(f ? 'right' : 'left')}
              </div>
            </div>
            </div>
          </div>
        </div>
      )
      break
    }

    case 'journal': {
      // An oversized serif title in one corner, the words at the foot of that column, and three square photos,
      // each with its collection and number, along the bottom of the other. Below a 768px cover: title, photos, words.
      const share = { s: 50, m: 58, l: 66 }[L.photoSize]
      const f = L.flip
      const small = 'text-[clamp(9px,0.85cqw,12px)] uppercase tracking-[0.2em]'
      body = (
        <div
          className={cn('grid h-full grid-rows-[auto_auto_1fr] gap-[clamp(16px,3cqh,32px)] @3xl:grid-rows-[1fr_auto]', f ? '@3xl:grid-cols-[var(--share)_1fr]' : '@3xl:grid-cols-[1fr_var(--share)]')}
          style={{ padding: PAD, '--share': `${share}%` }}
        >
          <div className={cn('min-w-0 @3xl:row-start-1', f ? '@3xl:col-start-2 @3xl:text-right' : '@3xl:col-start-1')} style={{ fontFamily: serif }}>
            {title(7.2, 'font-light leading-[0.9]')}
          </div>
          <div className={cn('grid grid-cols-3 items-end gap-[clamp(8px,2cqw,32px)] @3xl:row-span-2 @3xl:row-start-1 @3xl:self-end', f ? '@3xl:col-start-1' : '@3xl:col-start-2')}>
            {slots.slice(0, 3).map((p, i) => (
              <div key={i} className="flex min-w-0 flex-col gap-[clamp(4px,0.8cqh,8px)]">
                <span className={cn(small, 'truncate font-semibold')}>/ {p.collection ?? gallery.client}</span>
                <span className={cn(small, 'tabular-nums opacity-70')}>{String(i + 1).padStart(2, '0')} / 03</span>
                {/* Taller below a 768px cover, so the row fills the phone's height. */}
                {pic(p, 'mt-[clamp(4px,1.6cqh,18px)] aspect-[2/3] w-full @3xl:aspect-square', undefined, i * 0.08)}
              </div>
            ))}
          </div>
          <div className={cn('flex min-w-0 flex-col items-start justify-end gap-[clamp(6px,1.2cqh,12px)] @3xl:row-start-2', f ? '@3xl:col-start-2 @3xl:items-end @3xl:text-right' : '@3xl:col-start-1')}>
            {logo('clamp(16px, 2cqw, 26px)')}
            {eyebrow(cn(small, 'opacity-100'))}
            {subtitle()}
            {ctas(f ? 'right' : 'left', 'mt-2')}
          </div>
        </div>
      )
      break
    }

    case 'atelier': {
      // A large italic serif title centred at the top, then a row of five photos edge to edge along the foot,
      // each headed by its collection. Below a 576px cover the row shows the first three.
      const h = { s: 36, m: 44, l: 52 }[L.photoSize]
      body = (
        <div className="relative flex h-full flex-col">
          <div className="absolute left-0 top-0" style={{ padding: 'max(20px, var(--my)) var(--mx)' }}>{logo('clamp(16px, 2cqw, 26px)')}</div>
          <div className="flex min-h-0 flex-1 flex-col items-center justify-between text-center" style={{ padding: `${BAR} var(--mx) clamp(12px, 2.4cqh, 28px)`, gap: 'clamp(10px, 2cqh, 20px)' }}>
            <div className="flex flex-col items-center gap-[clamp(6px,1.2cqh,14px)]">
              <div className="opacity-70" style={{ fontFamily: serif }}>{title(8.4, 'font-light normal-case italic leading-[0.95]')}</div>
              {eyebrow()}
              {subtitle()}
            </div>
            <span aria-hidden className="text-[clamp(20px,2.4cqw,32px)] font-extralight leading-none opacity-40">+</span>
            {ctas('center')}
          </div>
          <div className="grid shrink-0 grid-cols-3 @xl:grid-cols-5" style={{ '--h': `${h}cqh`, '--hp': `${h - 8}cqh` }}>
            {slots.slice(0, 5).map((p, i) => (
              <div key={i} className={cn('flex min-w-0 flex-col', i >= 3 && '@max-xl:hidden')}>
                <div className="flex items-baseline justify-between gap-2 px-[clamp(8px,1.2cqw,16px)] pb-[clamp(8px,1.6cqh,16px)]">
                  <span className="truncate text-[clamp(10px,0.95cqw,13px)] font-medium uppercase">{p.collection ?? ''}</span>
                  <span className="shrink-0 text-[clamp(11px,1cqw,14px)] italic opacity-50" style={{ fontFamily: serif }}>No. {i + 1}</span>
                </div>
                {pic(p, 'h-(--h) w-full @max-xl:h-(--hp)', undefined, i * 0.06)}
              </div>
            ))}
          </div>
        </div>
      )
      break
    }

    case 'stacked':
    default: {
      const h = { s: 46, m: 58, l: 68 }[L.photoSize]
      body = (
        <div className="flex h-full flex-col items-center justify-center text-center" style={{ padding: `${BAR} var(--mx) var(--my)`, gap: 'clamp(12px, 3cqh, 28px)' }}>
          <div className="flex flex-col items-center gap-x-[clamp(16px,3cqw,36px)] gap-y-2 @xl:flex-row">
            {title(2.4, 'font-normal', { letterSpacing: '0.26em', marginRight: '-0.26em' })}
            {show.eyebrow && C.eyebrow && (
              <>
                <span className="hidden h-[clamp(28px,3.4cqw,44px)] w-px bg-current opacity-30 @xl:block" />
                {eyebrow('opacity-90 text-[clamp(13px,1.4cqw,18px)]')}
              </>
            )}
          </div>
          {subtitle()}
          {pic(p0, 'shrink-0', framed(h, r, '80cqw'))}
          {ctas('center')}
          {logo('clamp(16px, 2cqw, 26px)')}
        </div>
      )
    }
  }

  return wrap(body)

  function wrap(children) {
    return (
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ ...surface.style, containerType: 'size', background: surface.bg, color: surface.ink, '--mx': fluid(L.marginX), '--my': fluid(L.marginY) }}
      >
        {children}
      </div>
    )
  }
}

/** Fades and rises into place on first show. */
function Up({ still, delay = 0, className, style, children, as = 'div' }) {
  const M = motion[as]
  return (
    <M
      initial={still ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease, delay: 0.25 + delay }}
      className={className}
      style={style}
    >
      {children}
    </M>
  )
}

/** Same margin scaling as the full-bleed cover: set for a 1280px cover, shrinking with it. */
export const fluid = (px) => `clamp(${Math.min(16, px)}px, ${(px / 12.8).toFixed(2)}cqw, ${px}px)`

/** A cropped photo. Its focal point (`photo.focus`) stays in view whatever the frame's shape. */
export function Pic({ photo, className, style, still, delay = 0 }) {
  const f = photo.focus ?? CENTER
  return (
    <div className={cn('relative overflow-hidden bg-scrim-10', className)} style={style}>
      <motion.img
        key={photo.src}
        src={still ? photo.thumb ?? photo.src : photo.src}
        alt=""
        draggable={false}
        initial={still ? false : { scale: 1.06, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.4, ease, delay }}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: `${f.x}% ${f.y}%` }}
      />
    </div>
  )
}

function Subtitle({ text, photographer, still }) {
  const i = text.indexOf(photographer)
  if (i === -1 || still) return text
  return (
    <>
      {text.slice(0, i)}
      <PhotographerLink />
      {text.slice(i + photographer.length)}
    </>
  )
}

const JUSTIFY = { left: 'justify-start', center: 'justify-center', right: 'justify-end' }

/** The cover buttons, in the backdrop's colors. Thumbnails get look-alike spans (no nested buttons). */
function Ctas({ show, C, L, dark, align, still, onEnter, className, fill }) {
  const primary = show.primaryCta && C.primaryCta
  const secondary = show.secondaryCta && C.secondaryCta
  if (!primary && !secondary) return null
  const outline = dark
    ? 'border border-static-white-35 bg-transparent text-static-white shadow-none hover:bg-static-white-10'
    : 'border border-scrim-20 bg-transparent text-[inherit] shadow-none hover:bg-scrim-5'
  return (
    <motion.div
      initial={still ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease, delay: 0.6 }}
      className={cn(
        'gap-3 @max-xl:w-full',
        // `fill`: the buttons span their container at every width (Framed, Corner print), not only on phone-width covers.
        fill ? cn('w-full', L.ctaLayout === 'stack' ? 'grid' : 'flex') : L.ctaLayout === 'stack' ? 'inline-grid @max-xl:grid' : cn('flex flex-wrap', JUSTIFY[align]),
        className
      )}
    >
      {primary && (
        <Button as={still ? 'span' : 'button'} variant={dark ? 'light' : 'default'} size={CTA_BUTTON_SIZE[L.ctaSize] ?? 'xl'} onClick={still ? undefined : onEnter} className={fill ? 'flex-1' : '@max-xl:flex-1'}>
          {C.primaryCta}
        </Button>
      )}
      {secondary && (
        <Button as={still ? 'span' : Link} to={still ? undefined : '/store'} size={CTA_BUTTON_SIZE[L.ctaSize] ?? 'xl'} className={cn(outline, fill ? 'flex-1' : '@max-xl:flex-1')} icon={ArrowRight} iconPosition="right" interaction="slide">
          {C.secondaryCta}
        </Button>
      )}
    </motion.div>
  )
}
