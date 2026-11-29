import { getValue } from './pricing'

// How a product option shows in the CSS mockup (components/ProductMockup.jsx).
//
// An option can change one thing in the picture (its `look`), and each of its choices says how
// (`choice.look`, or `choice.hex` for a colour). Options a photographer adds pick their look in the
// dashboard; the delivered ones map by id below, so their choices need no extra data.
//
//   color  — paints the frame, the canvas edge or the album cover with the choice's `hex` (swatches only)
//   mat    — a mat or border around the photo: none | white | cream | black
//   tone   — the photo's colour: colour | bw | sepia | warm | cool
//   finish — the sheen over the photo: matte | satin | gloss

export const OPTION_LOOKS = [
  { value: 'none', label: 'Nothing' },
  { value: 'color', label: 'Frame, edge or cover colour' },
  { value: 'mat', label: 'Mat or border' },
  { value: 'tone', label: 'Photo tone' },
  { value: 'finish', label: 'Sheen' },
]

export const CHOICE_LOOKS = {
  mat: [
    { value: 'none', label: 'No mat' },
    { value: 'white', label: 'White mat' },
    { value: 'cream', label: 'Cream mat' },
    { value: 'black', label: 'Black mat' },
  ],
  tone: [
    { value: 'colour', label: 'Colour' },
    { value: 'bw', label: 'Black & white' },
    { value: 'sepia', label: 'Sepia' },
    { value: 'warm', label: 'Warm' },
    { value: 'cool', label: 'Cool' },
  ],
  finish: [
    { value: 'matte', label: 'Matte' },
    { value: 'satin', label: 'Satin' },
    { value: 'gloss', label: 'Gloss' },
  ],
}

export const MAT_HEX = { white: '#fbfaf7', cream: '#efe8d8', black: '#1f1f1f' }
export const TONE_FILTER = {
  bw: 'grayscale(1) contrast(1.05)',
  sepia: 'sepia(0.75) contrast(0.95)',
  warm: 'sepia(0.25) saturate(1.15) hue-rotate(-6deg)',
  cool: 'saturate(0.9) hue-rotate(10deg) brightness(1.03)',
}
export const SHEEN = { matte: 0, satin: 0.12, gloss: 0.38 }

/** True for a look this option kind accepts. */
export const isOptionLook = (v) => OPTION_LOOKS.some((l) => l.value === v)
export const isChoiceLook = (kind, v) => !!CHOICE_LOOKS[kind]?.some((l) => l.value === v)

// The delivered options, by id.
const DELIVERED = { frame: 'color', edge: 'color', cover: 'color', mat: 'mat', border: 'mat', finish: 'finish' }
const DELIVERED_CHOICE = {
  mat: { none: 'none', white: 'white' },
  border: { none: 'none', white: 'white' },
  finish: { gloss: 'gloss', satin: 'satin' },
}

/** What an option changes in the picture, or null. */
export const optionLook = (opt) => {
  const look = opt.look ?? DELIVERED[opt.id]
  return look && look !== 'none' ? look : null
}

/** How one choice of `opt` looks (a colour for `color`, a look value otherwise). */
export const choiceLook = (opt, v) => {
  const kind = optionLook(opt)
  if (!kind || !v) return null
  if (kind === 'color') return v.hex ?? null
  return v.look ?? DELIVERED_CHOICE[opt.id]?.[v.id] ?? CHOICE_LOOKS[kind][0].value
}

/** The default look of a new choice in an option that changes `kind`. */
export const defaultChoiceLook = (kind) => (CHOICE_LOOKS[kind] ? CHOICE_LOOKS[kind][0].value : undefined)

/**
 * The picture's looks for a product in `variant`: `{ color, mat, tone, finish }`, each from the last
 * option that sets it (so an option the photographer added wins over a delivered one).
 */
export function looksOf(product, variant) {
  const out = {}
  product.options.forEach((opt) => {
    const kind = optionLook(opt)
    if (!kind) return
    const look = choiceLook(opt, getValue(product, opt.id, variant[opt.id]) ?? opt.values[0])
    if (look) out[kind] = look
  })
  return out
}

/** A plain #rgb / #rrggbb colour (gradients can't paint a box-shadow edge). */
export const isSolid = (c) => typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c)
