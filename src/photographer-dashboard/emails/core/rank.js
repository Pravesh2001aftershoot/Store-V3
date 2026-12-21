// Brief → templates, deterministic and offline: no model call. Each word of the brief scores against a
// template's name, tags, description and category; the best matches get a "Best match" tag.

const words = (s) => String(s).toLowerCase().replace(/[^a-z0-9% ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2)
const STOP = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'email', 'send', 'want', 'need', 'about', 'when', 'our', 'your', 'you', 'who', 'from'])

function score(t, label, ws) {
  const name = t.name.toLowerCase()
  const tags = t.tags.map((x) => x.toLowerCase())
  const desc = t.description.toLowerCase()
  let n = 0
  for (const w of ws) {
    if (name.includes(w)) n += 3
    if (tags.some((x) => x.split(' ').some((y) => y.startsWith(w)))) n += 2
    if (desc.includes(w)) n += 1
    if (label.toLowerCase().startsWith(w)) n += 1.5
  }
  return n
}

/** `[{ template, score, best }]`, highest first, dropping templates that don't match at all. */
export function rankTemplates(templates, labelOf, brief) {
  const ws = words(brief).filter((w) => !STOP.has(w))
  if (!ws.length) return templates.map((template) => ({ template, score: 0, best: false }))
  const scored = templates.map((template) => ({ template, score: score(template, labelOf(template.purpose), ws) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score)
  const top = scored[0]?.score ?? 0
  return scored.map((x) => ({ ...x, best: x.score > 1.5 && x.score >= top / 2 }))
}
