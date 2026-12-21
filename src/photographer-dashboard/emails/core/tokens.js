// Email palettes, accents and fonts. Emails ignore CSS variables, so every colour here is a resolved hex.
// These are the *email's* colours (what the client's inbox shows), not the dashboard's UI tokens.

export const PALETTES = {
  light: { canvas: '#f4f4f5', card: '#ffffff', text: '#18181b', muted: '#71717a', line: '#e4e4e7', panel: '#f4f4f5' },
  dark: { canvas: '#0a0a0b', card: '#18181b', text: '#fafafa', muted: '#a1a1aa', line: '#2e2e33', panel: '#222226' },
}

/** Each accent has a contrast-checked fill / on-fill pair per theme. */
export const ACCENTS = [
  { id: 'ink', label: 'Ink', light: { fill: '#18181b', on: '#ffffff' }, dark: { fill: '#fafafa', on: '#18181b' } },
  { id: 'sand', label: 'Sand', light: { fill: '#8a6a43', on: '#ffffff' }, dark: { fill: '#d9b98a', on: '#18181b' } },
  { id: 'clay', label: 'Clay', light: { fill: '#b4532f', on: '#ffffff' }, dark: { fill: '#e08a65', on: '#18181b' } },
  { id: 'olive', label: 'Olive', light: { fill: '#5b6b34', on: '#ffffff' }, dark: { fill: '#a9bb74', on: '#18181b' } },
  { id: 'navy', label: 'Navy', light: { fill: '#1f3a5f', on: '#ffffff' }, dark: { fill: '#8db1e6', on: '#18181b' } },
  { id: 'oxblood', label: 'Oxblood', light: { fill: '#7a1f2b', on: '#ffffff' }, dark: { fill: '#e08a96', on: '#18181b' } },
]

/** Web-safe stacks only, so every client shows the same character. */
export const FONT_PAIRS = [
  { id: 'editorial', label: 'Editorial', hint: 'Serif headings, sans body', display: 'Georgia, "Times New Roman", serif', body: 'Helvetica, Arial, sans-serif', weight: 400 },
  { id: 'modern', label: 'Modern', hint: 'Clean sans throughout', display: 'Helvetica, Arial, sans-serif', body: 'Helvetica, Arial, sans-serif', weight: 600 },
  { id: 'classic', label: 'Classic', hint: 'Serif throughout', display: 'Georgia, "Times New Roman", serif', body: 'Georgia, "Times New Roman", serif', weight: 400 },
  { id: 'friendly', label: 'Friendly', hint: 'Rounded sans headings', display: '"Trebuchet MS", Verdana, sans-serif', body: 'Verdana, Arial, sans-serif', weight: 700 },
]

export const BUTTON_SHAPES = [
  { id: 'square', label: 'Square', radius: 0 },
  { id: 'soft', label: 'Soft', radius: 8 },
  { id: 'pill', label: 'Pill', radius: 999 },
]

export const accentOf = (id) => ACCENTS.find((a) => a.id === id) ?? ACCENTS[0]
export const fontsOf = (id) => FONT_PAIRS.find((f) => f.id === id) ?? FONT_PAIRS[0]
export const radiusOf = (id) => (BUTTON_SHAPES.find((s) => s.id === id) ?? BUTTON_SHAPES[1]).radius

/** Mixes two #rrggbb colours: t = 0 → a, 1 → b. */
export function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const [x, y] = [p(a), p(b)]
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`
}
