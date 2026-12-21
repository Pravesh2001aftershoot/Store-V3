import { PALETTES, accentOf, fontsOf, radiusOf } from './tokens'
import { ILLUSTRATION_SIZES, illustrationUri } from './illustrations'

// One renderer for everything: the editor's preview, the library's thumbnails and every export come from
// `renderEmail`, so they can't drift. Email-safe HTML: tables, inline styles, resolved hex colours.
// `mode: 'preview'` only adds `data-block` (click to select) and a hover / selected outline.

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const href = (u = '') => {
  const t = u.trim()
  if (!t) return '#'
  if (/^(https?:|mailto:|tel:|\{\{)/i.test(t)) return t
  return `https://${t}`
}

/** Escaped text where `**bold**` and `[label](url)` become markup. */
function inline(text, ctx) {
  return esc(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, l, u) => `<a href="${esc(href(u.replace(/&amp;/g, '&')))}" style="color:${ctx.accent.fill};text-decoration:underline;">${l}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
}

const paras = (body, ctx, style) =>
  String(body ?? '').split(/\n\s*\n/).filter((p) => p.trim()).map((p) => `<p style="margin:0 0 16px;${style}">${inline(p, ctx).replace(/\n/g, '<br>')}</p>`).join('')

const ALIGN = (b) => (['left', 'right'].includes(b.align) ? b.align : 'center')

function blockHtml(b, ctx) {
  const { p, accent, fonts, brand } = ctx
  const body = `font-family:${fonts.body};font-size:15px;line-height:1.65;color:${p.text};`
  switch (b.kind) {
    case 'header': {
      const mono = brand.showLogo ? `<span style="display:inline-block;width:32px;height:32px;line-height:32px;border-radius:16px;background:${accent.fill};color:${accent.on};font-family:${fonts.display};font-size:15px;text-align:center;vertical-align:middle;margin-right:10px;">${esc((brand.name || 'S').trim()[0]?.toUpperCase())}</span>` : ''
      return `<div style="padding:36px 48px 0;text-align:${ALIGN(b)};" class="px">${mono}<span style="font-family:${fonts.display};font-weight:${fonts.weight};font-size:18px;letter-spacing:.02em;color:${p.text};vertical-align:middle;">${esc(brand.name)}</span></div>`
    }
    case 'illustration': {
      const w = ILLUSTRATION_SIZES[b.size] ?? 340
      const img = `<img src="${illustrationUri(b.art, ctx.dark)}" width="${w}" alt="" style="display:block;margin:0 auto;border:0;max-width:100%;height:auto;">`
      const panel = b.backdrop === 'panel' ? `background:${p.panel};border-radius:12px;padding:20px 0;` : 'padding:8px 0;'
      return `<div style="padding:28px 48px 0;" class="px"><div style="${panel}">${img}</div></div>`
    }
    case 'text':
      return `<div style="padding:28px 48px 0;text-align:${ALIGN(b)};${body}" class="px">${b.heading ? `<h1 style="margin:0 0 14px;font-family:${fonts.display};font-weight:${fonts.weight};font-size:28px;line-height:1.2;color:${p.text};">${inline(b.heading, ctx)}</h1>` : ''}${paras(b.body, ctx, `color:${p.text};`)}</div>`
    case 'button': {
      const r = radiusOf(brand.buttonShape)
      const a = ALIGN(b)
      return `<div style="padding:12px 48px 0;text-align:${a};" class="px"><table role="presentation" cellpadding="0" cellspacing="0" border="0" align="${a}" style="display:inline-table;"><tr><td bgcolor="${accent.fill}" style="background:${accent.fill};border-radius:${r}px;"><a href="${esc(href(b.url))}" style="display:inline-block;padding:14px 28px;font-family:${fonts.body};font-size:15px;font-weight:600;color:${accent.on};text-decoration:none;border-radius:${r}px;">${esc(b.label)}</a></td></tr></table></div>`
    }
    case 'details': {
      const rows = (b.rows ?? []).map((r) => `<tr><td style="padding:11px 0;border-top:1px solid ${p.line};${body}font-size:14px;color:${p.muted};">${esc(r.label)}</td><td align="right" style="padding:11px 0;border-top:1px solid ${p.line};${body}font-size:14px;font-weight:600;">${inline(r.value, ctx)}</td></tr>`).join('')
      return `<div style="padding:28px 48px 0;" class="px">${b.title ? `<p style="margin:0 0 8px;font-family:${fonts.body};font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${p.muted};">${esc(b.title)}</p>` : ''}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}<tr><td colspan="2" style="border-top:1px solid ${p.line};font-size:0;line-height:0;">&nbsp;</td></tr></table></div>`
    }
    case 'order': {
      const lines = (b.lines ?? []).map((l) => `<tr><td style="padding:12px 0;border-top:1px solid ${p.line};${body}font-size:14px;"><strong>${esc(l.name)}</strong>${l.meta ? `<br><span style="color:${p.muted};font-size:13px;">${esc(l.meta)}</span>` : ''}</td><td align="right" valign="top" style="padding:12px 0;border-top:1px solid ${p.line};${body}font-size:14px;white-space:nowrap;">${esc(l.price)}</td></tr>`).join('')
      const total = b.total?.label ? `<tr><td style="padding:14px 0 0;border-top:1px solid ${p.text};${body}font-weight:700;">${esc(b.total.label)}</td><td align="right" style="padding:14px 0 0;border-top:1px solid ${p.text};${body}font-weight:700;">${esc(b.total.value)}</td></tr>` : ''
      return `<div style="padding:28px 48px 0;" class="px">${b.title ? `<p style="margin:0 0 8px;font-family:${fonts.body};font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${p.muted};">${esc(b.title)}</p>` : ''}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${lines}${total}</table></div>`
    }
    case 'code': {
      const otp = b.style === 'otp'
      return `<div style="padding:28px 48px 0;text-align:center;" class="px">${b.label ? `<p style="margin:0 0 10px;font-family:${fonts.body};font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${p.muted};">${esc(b.label)}</p>` : ''}<div style="display:inline-block;padding:${otp ? '16px 28px' : '14px 24px'};border:2px dashed ${accent.fill};border-radius:10px;font-family:'Courier New',monospace;font-size:${otp ? 32 : 24}px;font-weight:700;letter-spacing:${otp ? '.4em' : '.18em'};color:${p.text};">${esc(b.value)}</div>${b.note ? `<p style="margin:12px 0 0;${body}font-size:13px;color:${p.muted};">${inline(b.note, ctx)}</p>` : ''}</div>`
    }
    case 'quote':
      return `<div style="padding:28px 48px 0;" class="px"><div style="border-left:3px solid ${accent.fill};padding:4px 0 4px 20px;"><p style="margin:0;font-family:${fonts.display};font-size:20px;line-height:1.45;font-style:italic;color:${p.text};">${inline(b.text, ctx)}</p>${b.by ? `<p style="margin:10px 0 0;${body}font-size:13px;color:${p.muted};">${esc(b.by)}</p>` : ''}</div></div>`
    case 'divider':
      return `<div style="padding:28px 48px 0;" class="px"><div style="border-top:1px solid ${p.line};font-size:0;line-height:0;">&nbsp;</div></div>`
    case 'spacer':
      return `<div style="height:${Math.max(0, Math.min(120, Number(b.size) || 0))}px;font-size:0;line-height:0;">&nbsp;</div>`
    case 'footer': {
      const link = `style="color:${p.muted};text-decoration:underline;"`
      return `<div style="padding:40px 48px 40px;text-align:center;${body}font-size:12px;line-height:1.7;color:${p.muted};" class="px"><div style="border-top:1px solid ${p.line};font-size:0;line-height:0;margin-bottom:24px;">&nbsp;</div>${b.note ? `<p style="margin:0 0 10px;">${inline(b.note, ctx)}</p>` : ''}<p style="margin:0;"><strong style="color:${p.text};">${esc(brand.name)}</strong>${brand.address ? `<br>${esc(brand.address)}` : ''}</p><p style="margin:10px 0 0;"><a href="{{preferences_url}}" ${link}>Email preferences</a> &nbsp;·&nbsp; <a href="{{unsubscribe_url}}" ${link}>Unsubscribe</a></p></div>`
    }
    default:
      return ''
  }
}

/** The email as one HTML document. `brand` is the shared brand kit; `doc` carries the content and its light / dark choice. */
export function renderEmail(doc, brand, { mode = 'export', selectedId = null, bare = false } = {}) {
  const dark = doc.theme === 'dark'
  const p = PALETTES[dark ? 'dark' : 'light']
  const ctx = { p, dark, brand, fonts: fontsOf(brand.fonts), accent: accentOf(brand.accent)[dark ? 'dark' : 'light'] }
  const preview = mode === 'preview'
  const rows = (doc.blocks ?? [])
    .filter((b) => !b.hidden)
    .map((b) => {
      const sel = preview && b.id === selectedId
      const attrs = preview ? ` data-block="${b.id}" class="eb${sel ? ' sel' : ''}"` : ''
      return `<tr><td${attrs} style="padding:0;">${blockHtml(b, ctx)}</td></tr>`
    })
    .join('')
  const pre = esc(doc.preheader ?? '')
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="${dark ? 'dark' : 'light'}"><meta name="supported-color-schemes" content="${dark ? 'dark' : 'light'}"><title>${esc(doc.subject ?? '')}</title>
<style>
body{margin:0;padding:0;background:${bare ? 'transparent' : p.canvas};-webkit-text-size-adjust:100%;}
a{color:inherit;}
@media (max-width:620px){.px{padding-left:24px!important;padding-right:24px!important;}.card{border-radius:0!important;}.wrap{padding:0!important;}}
${preview ? `.eb{cursor:pointer;transition:outline-color .15s;outline:2px solid transparent;outline-offset:-2px;}.eb:hover{outline-color:${ctx.accent.fill}55;}.eb.sel{outline-color:${ctx.accent.fill};}` : ''}
</style></head>
<body style="margin:0;background:${bare ? 'transparent' : p.canvas};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${p.canvas};">${pre}${'&nbsp;&zwnj;'.repeat(pre ? 60 : 0)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${p.canvas}" style="background:${bare ? 'transparent' : p.canvas};"><tr><td align="center" class="wrap" style="padding:${bare ? 0 : '32px 16px'};">
<table role="presentation" class="card" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="${p.card}" style="width:100%;max-width:600px;background:${p.card};border-radius:16px;overflow:hidden;">
${rows || `<tr><td style="padding:80px 48px;text-align:center;font-family:Helvetica,Arial,sans-serif;font-size:14px;color:${p.muted};">This email has no blocks yet.</td></tr>`}
</table></td></tr></table></body></html>`
}
