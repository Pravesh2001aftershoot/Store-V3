import { persisted, readJSON } from './persisted'

// The unit print sizes are shown in on the client side (Product page, Quick buy, Builder): inches or centimetres.
// One choice for the whole store, saved for later visits. Sizes are stored in inches (`w`, `h` on each size value).
export const SIZE_UNITS = [
  { id: 'in', label: 'in' },
  { id: 'cm', label: 'cm' },
]

export const sizeUnitPref = persisted('store-v3:size-unit', (k) => (readJSON(k) === 'cm' ? 'cm' : 'in'))

/** Inches to whole centimetres (8" → 20 cm). */
export const toCm = (inches) => Math.round(inches * 2.54)

/** Inches to centimetres as text: one decimal under 10 cm ("0.75" → "1.9"), whole above ("1" → "2.5", "12" → "30"). */
const cmText = (inches) => {
  const cm = inches * 2.54
  return cm < 10 ? String(Math.round(cm * 10) / 10) : String(Math.round(cm))
}

/**
 * Any other option label with an inch measurement, in `unit`: each `N"` (whole or decimal) becomes `N cm`
 * ("0.75" Gallery" → "1.9 cm Gallery", "1.5" Thick" → "3.8 cm Thick", "1"" → "2.5 cm"). Fractions ("1/2"")
 * are left alone. Inches: the label as written.
 */
export function measureLabel(label, unit = 'in') {
  if (unit !== 'cm' || typeof label !== 'string') return label
  return label.replace(/(?<![\d./])(\d+(?:\.\d+)?)"/g, (_, n) => `${cmText(Number(n))} cm`)
}

/** A choice's label in `unit`: sizes through `sizeLabel`, every other option through `measureLabel`. */
export const choiceLabel = (option, v, unit = 'in') =>
  option?.type === 'size' || option?.id === 'size' ? sizeLabel(v, unit) : measureLabel(v?.label, unit)

/**
 * A size value's label in `unit`. Inches: the label as written ("8 × 10"", "3 × 8 × 10""). Centimetres: the
 * trailing "W × H"" swapped for "W × H cm" ("20 × 25 cm", "3 × 20 × 25 cm"). Values without `w`/`h`
 * (file versions) keep their label.
 */
export function sizeLabel(v, unit = 'in') {
  if (unit !== 'cm' || !v?.w || !v?.h) return v?.label
  return v.label.replace(/[\d.]+ × [\d.]+"$/, `${toCm(v.w)} × ${toCm(v.h)} cm`)
}
