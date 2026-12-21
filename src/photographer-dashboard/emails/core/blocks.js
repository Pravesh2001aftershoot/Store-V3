// Block factories. A block is { id, kind, hidden?, ...fields }. Templates call these inside `blocks: () => [...]`
// so every new email gets fresh ids.

import { ILLUSTRATIONS, resolveIllustration } from './illustrations'
import { uid } from './uid'

export { uid }

export const BLOCK_KINDS = ['header', 'illustration', 'text', 'button', 'details', 'order', 'code', 'quote', 'divider', 'spacer', 'footer']

export const BLOCK_LABELS = {
  header: 'Header',
  illustration: 'Illustration',
  text: 'Text',
  button: 'Button',
  details: 'Details',
  order: 'Order lines',
  code: 'Code or coupon',
  quote: 'Quote',
  divider: 'Divider',
  spacer: 'Spacer',
  footer: 'Footer',
}

export const B = {
  header: (o) => ({ id: uid(), kind: 'header', align: 'center', ...o }),
  illo: (art, o) => ({ id: uid(), kind: 'illustration', art, size: 'md', backdrop: 'none', ...o }),
  text: (heading, body, o) => ({ id: uid(), kind: 'text', heading, body, align: 'center', ...o }),
  button: (label, o) => ({ id: uid(), kind: 'button', label, url: '{{gallery_url}}', align: 'center', ...o }),
  details: (title, rows) => ({ id: uid(), kind: 'details', title, rows: rows.map(([label, value]) => ({ id: uid(), label, value })) }),
  order: (title, lines, total = { label: 'Total', value: '$0.00' }) => ({
    id: uid(), kind: 'order', title, total,
    lines: lines.map(([name, meta, price]) => ({ id: uid(), name, meta, price })),
  }),
  code: (kind, label, value, note) => ({ id: uid(), kind: 'code', style: kind, label, value, note }),
  quote: (text, by) => ({ id: uid(), kind: 'quote', text, by }),
  divider: () => ({ id: uid(), kind: 'divider' }),
  spacer: (size = 24) => ({ id: uid(), kind: 'spacer', size }),
  footer: (o) => ({ id: uid(), kind: 'footer', note: '', ...o }),
}

/** A new block of `kind`, with placeholder copy to edit. */
export function createBlock(kind) {
  switch (kind) {
    case 'header': return B.header()
    case 'illustration': return B.illo('gallery-delivered')
    case 'text': return B.text('A heading', 'Write your message here. Leave a blank line between paragraphs.', { align: 'left' })
    case 'button': return B.button('View gallery')
    case 'details': return B.details('Details', [['Label', 'Value']])
    case 'order': return B.order('Your order', [['Item', 'Option', '$0.00']], { label: 'Total', value: '$0.00' })
    case 'code': return B.code('coupon', 'Your code', 'THANKYOU10', 'Valid until the end of the month.')
    case 'quote': return B.quote('“A few kind words from a client.”', 'Client name')
    case 'divider': return B.divider()
    case 'spacer': return B.spacer()
    case 'footer': return B.footer()
    default: return null
  }
}

export function cloneBlock(b) {
  const copy = JSON.parse(JSON.stringify(b))
  copy.id = uid()
  for (const k of ['rows', 'lines']) if (copy[k]) copy[k] = copy[k].map((r) => ({ ...r, id: uid() }))
  return copy
}

/** One line for a block's row in the editor's list. */
export function summary(b) {
  switch (b.kind) {
    case 'header': return 'Studio name'
    case 'illustration': return ILLUSTRATIONS.find((i) => i.id === resolveIllustration(b.art))?.label ?? 'Illustration'
    case 'text': return b.heading || b.body?.split('\n')[0] || 'Empty'
    case 'button': return b.label || 'Button'
    case 'details': return b.title || 'Details'
    case 'order': return b.title || 'Order'
    case 'code': return b.value || 'Code'
    case 'quote': return b.text || 'Quote'
    case 'spacer': return `${b.size}px`
    case 'footer': return 'Address and unsubscribe'
    default: return ''
  }
}
