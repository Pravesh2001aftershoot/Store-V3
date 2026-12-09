import * as Phosphor from '@phosphor-icons/react'
import {
  ArrowRight, ArrowLeft, ArrowSquareOut, ArrowCounterClockwise, Bell, CaretDown, CaretRight, Check, Copy, DownloadSimple,
  Gear, Handbag, Heart, PaperPlaneTilt, PencilSimple, Plus, ShoppingBag, Sparkle, Trash, UploadSimple, X,
} from '@phosphor-icons/react'

// Preferred icons for a Button / IconButton icon swap (Figma "preferred values"), keyed by name.
// Storybook maps its icon controls through this list; screens import the Phosphor icon directly.
export const PREFERRED_ICONS = {
  ArrowRight, ArrowLeft, ArrowSquareOut, ArrowCounterClockwise, Bell, CaretDown, CaretRight, Check, Copy, DownloadSimple,
  Gear, Handbag, Heart, PaperPlaneTilt, PencilSimple, Plus, ShoppingBag, Sparkle, Trash, UploadSimple, X,
}

// The interaction that suits each icon best, used as the hint in Storybook.
export const SUGGESTED_INTERACTION = {
  ArrowRight: 'slide', ArrowLeft: 'slide', ArrowSquareOut: 'nudge', CaretRight: 'nudge', ArrowCounterClockwise: 'rotate',
  Plus: 'rotate', Gear: 'rotate', UploadSimple: 'lift', PaperPlaneTilt: 'lift', DownloadSimple: 'lift', Heart: 'pop',
  Sparkle: 'pop', Check: 'pop', Bell: 'wiggle', Trash: 'wiggle',
}

// Every icon in the Phosphor library (about 1,500), by name, for the "swap to any icon" controls. Only
// Storybook imports this file, so the app bundle doesn't carry the whole library.
const FORWARD_REF = Symbol.for('react.forward_ref')
export const ALL_ICONS = Object.fromEntries(
  Object.keys(Phosphor)
    .filter((name) => /^[A-Z]/.test(name) && !name.endsWith('Icon') && name !== 'IconBase' && Phosphor[name]?.$$typeof === FORWARD_REF)
    .sort()
    .map((name) => [name, Phosphor[name]])
)
// Preferred icons first, then the rest A–Z.
export const ICON_NAMES = [...Object.keys(PREFERRED_ICONS), ...Object.keys(ALL_ICONS).filter((n) => !(n in PREFERRED_ICONS))]
