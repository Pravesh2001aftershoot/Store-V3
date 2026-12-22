// Shared "Tokens (L1)" tables for the Foundations stories (Button, IconButton, Chip, Tabs, Tag, Badge,
// CountBadge, Field, Select, Menu, Checkbox, Radio). Each cell shows a live swatch of the component token (the checker shows transparency), its name,
// and the semantic token it points at, read from the stylesheet. Inside data-theme="dark" (the Theme control) it shows
// the dark mapping where the component has one (src/index.css, the dark mapping after L1 · Dark).
import { useLayoutEffect, useRef, useState } from 'react'

export const TOKEN_STATES = ['', 'hover', 'active', 'focus', 'disabled']

const DARK_RULE = /\[data-theme=['"]?dark['"]?\]/
let raw
/** The value a token is declared with in src/index.css (`var(--surface-2)` → `surface-2`), or null if undeclared. */
function declared(name, dark) {
  if (!raw) {
    raw = { light: new Map(), dark: new Map() }
    for (const sheet of document.styleSheets) {
      let rules
      try { rules = sheet.cssRules } catch { continue }
      const walk = (list) => {
        for (const r of list) {
          if (r.cssRules) walk(r.cssRules)
          if (!r.style) continue
          const map = DARK_RULE.test(r.selectorText ?? '') ? raw.dark : raw.light
          for (const p of r.style) if (p.startsWith('--ui--') && !map.has(p)) map.set(p, r.style.getPropertyValue(p).trim())
        }
      }
      walk(rules)
    }
  }
  const v = (dark && raw.dark.get(name)) || raw.light.get(name)
  return v == null ? null : v.replace(/^var\(--(.+)\)$/, '$1')
}

export function TokenCell({ name }) {
  const ref = useRef(null)
  const [dark, setDark] = useState(false)
  useLayoutEffect(() => setDark(!!ref.current?.closest('[data-theme="dark"]')))
  const target = declared(name, dark)
  if (target == null) return <span className="text-11-r text-type-3">—</span>
  return (
    <div ref={ref} className="flex items-center gap-1.5">
      <span className="h-4 w-4 shrink-0 rounded-sm border border-focus-halo-strong bg-[conic-gradient(var(--surface-2)_25%,var(--surface-1)_0_50%,var(--surface-2)_0_75%,var(--surface-1)_0)] bg-[length:8px_8px]">
        <span className="block h-full w-full rounded-sm" style={{ background: `var(${name})` }} />
      </span>
      <span className="min-w-0">
        <code className="block truncate text-11-r text-type-2">{name.replace('--ui--', '')}</code>
        <code className="block truncate text-11-r text-type-3">→ {target}</code>
      </span>
    </div>
  )
}

function Table({ head, rows }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface-1">
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr className="border-b border-border text-11-sb uppercase text-type-2">
            {head.map((h, i) => <th key={i} className={i === 0 ? 'w-24 px-3 py-2' : 'px-3 py-2'}>{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map(([label, names]) => (
            <tr key={label}>
              <td className="px-3 py-2 text-12-m text-type-0">{label}</td>
              {names.map((n) => <td key={n} className="px-3 py-2"><TokenCell name={n} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Interactive components: one row per role, one column per state. `prefix` is the part after the role (`icon-muted`, `chip-selected`, `tab`). */
export function StateTokens({ prefix, roles = ['surface', 'text', 'border'] }) {
  return (
    <Table
      head={['Role', ...TOKEN_STATES.map((s) => s || 'default')]}
      rows={roles.map((role) => [role, TOKEN_STATES.map((s) => `--ui--${role}-${prefix}${s ? `-${s}` : ''}`)])}
    />
  )
}

/** Static components (no states): one row per tone, one column per role. Roles a tone doesn't paint show "—". */
export function ToneTokens({ component, tones, roles = ['surface', 'text', 'border'] }) {
  return <Table head={['Tone', ...roles]} rows={tones.map((t) => [t, roles.map((r) => `--ui--${r}-${component}-${t}`)])} />
}

/** Components built from parts (Field, Select, Menu, Checkbox, Radio): one block per part, listing its tokens. */
export function PartTokens({ groups }) {
  return (
    <div className="space-y-3">
      {groups.map(([title, names]) => (
        <section key={title} className="space-y-2">
          <span className="text-12-r text-type-3">{title}</span>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-6 gap-y-3 rounded-xl border border-border bg-surface-1 p-3">
            {names.map((n) => <TokenCell key={n} name={`--ui--${n}`} />)}
          </div>
        </section>
      ))}
    </div>
  )
}

/** The intro line above a parts story. */
export function TokenIntro({ children }) {
  return <p className="max-w-[720px] text-13-r text-type-2">{children} Each cell shows the token and the semantic token it points at.</p>
}
