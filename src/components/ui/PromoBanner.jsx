import { useState } from 'react'
import { Check, Copy, X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Button } from './Button'
import { IconButton } from './IconButton'

// Campaign banner: one message with an optional coupon code and a call to action, in four shapes. Reads the L1
// promo tokens (--ui--{surface|text|border}-promo-{tone}[-part], src/index.css).
// Spec: design-system/components/primitives/PromoBanner.md

export const PROMO_TYPES = ['strip', 'card', 'hero', 'popup']
export const PROMO_TONES = ['dark', 'light', 'accent']

// Fill, text, the quieter text, the code chip, and the CTA's Button variant per tone.
const TONES = {
  dark: { box: 'bg-(--ui--surface-promo-dark) text-(--ui--text-promo-dark)', muted: 'text-(--ui--text-promo-dark-muted)', code: 'bg-(--ui--surface-promo-dark-code) border-(color:--ui--border-promo-dark-code)', cta: 'light', ring: '' },
  light: { box: 'bg-(--ui--surface-promo-light) text-(--ui--text-promo-light)', muted: 'text-(--ui--text-promo-light-muted)', code: 'bg-(--ui--surface-promo-light-code) border-(color:--ui--border-promo-light-code)', cta: 'default', ring: 'border-(length:--stroke) border-(color:--ui--border-promo-light)' },
  accent: { box: 'bg-(--ui--surface-promo-accent) text-(--ui--text-promo-accent)', muted: 'text-(--ui--text-promo-accent)', code: 'bg-(--ui--surface-promo-accent-code) border-(color:--ui--border-promo-accent-code)', cta: 'default', ring: '' },
}

/** The coupon: its code (click to copy) and what it gives ("10% off"). */
function Code({ code, discount, tone, className }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(code).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy code ${code}${discount ? `, ${discount}` : ''}`}
      className={cn('inline-flex h-8 shrink-0 items-center gap-2 rounded-full border-(length:--stroke) border-dashed px-3 text-12-m outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current', tone.code, className)}
    >
      <span className="font-mono tracking-wide">{code}</span>
      {discount && <span className={cn('max-sm:hidden', tone.muted)}>{discount}</span>}
      {copied ? <Check size={12} weight="bold" /> : <Copy size={12} />}
    </button>
  )
}

/**
 * A campaign's message. `type`:
 * - `strip`: a slim full-width bar (headline, body, code, CTA, optional ✕). On phones the body and the discount drop out.
 * - `card`: a rounded card that sits between photos, headline and body left, code and CTA right (stacked on phones).
 * - `hero`: a wide banner with a large headline, for the top of a page.
 * - `popup`: a centred card with the message stacked; the page puts it in a `Dialog`.
 * `tone`: `dark`, `light` or `accent`. `code` and `discount` ("10% off") show the coupon chip; `cta` is the button's
 * text (`ctaProps` go to the `Button`: `as`, `to`, `onClick`). `onDismiss` adds a ✕. Without a headline it renders nothing.
 */
export function PromoBanner({ type = 'strip', tone = 'dark', headline, body, cta, ctaProps, code, discount, onDismiss, className }) {
  const t = TONES[tone] ?? TONES.dark
  if (!headline?.trim()) return null
  const chip = code ? <Code code={code} discount={discount} tone={t} /> : null
  const button = cta ? <Button variant={t.cta} size={type === 'strip' ? 'md' : 'xl'} corner="pill" className={type === 'popup' ? 'max-sm:w-full' : undefined} {...ctaProps}>{cta}</Button> : null
  const close = onDismiss && (
    <IconButton variant="ghost" size="sm" icon={X} label="Dismiss" onClick={onDismiss} className={cn('shrink-0', tone !== 'light' && 'text-current')} />
  )

  if (type === 'strip') {
    return (
      <div className={cn('flex min-h-11 items-center justify-center gap-3 px-4 py-1.5 text-center', t.box, className)}>
        <p className="min-w-0 truncate text-13-r">
          <span className="text-13-m">{headline}</span>
          {body && <span className={cn('max-md:hidden', t.muted)}> · {body}</span>}
        </p>
        {chip}
        {button}
        {close}
      </div>
    )
  }

  if (type === 'hero') {
    return (
      <div className={cn('relative flex flex-col items-center gap-4 px-6 py-12 text-center sm:py-16', t.box, t.ring, className)}>
        <p className="max-w-[760px] text-30-m text-balance sm:text-48-sb">{headline}</p>
        {body && <p className={cn('max-w-[560px] text-14-r-p sm:text-16-r', t.muted)}>{body}</p>}
        {(chip || button) && <div className="flex flex-wrap items-center justify-center gap-3 max-sm:w-full max-sm:flex-col-reverse max-sm:[&>*]:w-full">{button}{chip}</div>}
        {onDismiss && <div className="absolute right-3 top-3">{close}</div>}
      </div>
    )
  }

  if (type === 'popup') {
    return (
      <div className={cn('relative flex flex-col items-center gap-3 rounded-2xl px-6 pb-6 pt-8 text-center', t.box, t.ring, className)}>
        <p className="text-24-m text-balance">{headline}</p>
        {body && <p className={cn('text-14-r-p', t.muted)}>{body}</p>}
        {chip && <div className="mt-1">{chip}</div>}
        {button && <div className="mt-2 w-full">{button}</div>}
        {onDismiss && <div className="absolute right-2 top-2">{close}</div>}
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6', t.box, t.ring, className)}>
      <div className="min-w-0">
        <p className="text-18-m text-balance">{headline}</p>
        {body && <p className={cn('mt-1 text-13-r-p', t.muted)}>{body}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-3 max-sm:flex-col-reverse max-sm:items-stretch [&>*]:max-sm:w-full">
        {button}
        {chip}
        {close}
      </div>
    </div>
  )
}
