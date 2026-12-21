import { renderEmail } from './core/render'

// Exports. HTML is the real deliverable (paste it into an email service). PDF uses the browser's print dialog
// ("Save as PDF"), so it needs no library.

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'email'

export function downloadHtml(doc, brand) {
  const url = URL.createObjectURL(new Blob([renderEmail(doc, brand)], { type: 'text/html' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `${slug(doc.name)}.html` })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function copyHtml(doc, brand) {
  try {
    await navigator.clipboard.writeText(renderEmail(doc, brand))
    return true
  } catch {
    return false
  }
}

export function printEmail(doc, brand) {
  const f = Object.assign(document.createElement('iframe'), { title: 'Print email' })
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;'
  document.body.appendChild(f)
  const d = f.contentDocument
  d.open()
  d.write(renderEmail(doc, brand))
  d.close()
  setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 2000) }, 300)
}
