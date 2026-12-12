// Colour tokens from src/index.css, in two layers:
// L0 · Primitives: the raw palette (25 greys and 20 colour scales). Not Tailwind classes; components never use them.
// L1 · Semantic: what components use (bg-surface-1, text-type-2, …). Each points at an L0 primitive.
// Swatches read the live CSS variables, so this page always shows what the app renders.

const GREYS = [
  ['0', '#ffffff'], ['50', '#fafafa'], ['75', '#f6f6f6'], ['100', '#f4f4f5', 'zinc'], ['150', '#e4e4e7', 'zinc'],
  ['200', '#e2e2e2'], ['250', '#d4d4d8', 'zinc'], ['300', '#c6c6c6'], ['350', '#ababab'], ['400', '#a1a1aa', 'zinc'],
  ['450', '#919191'], ['500', '#777777'], ['550', '#71717a', 'zinc'], ['600', '#5e5e5e'], ['650', '#52525b', 'zinc'],
  ['700', '#474747'], ['750', '#3f3f46', 'zinc'], ['800', '#303030'], ['825', '#27272a', 'zinc'], ['850', '#242424'],
  ['875', '#1c1c1c'], ['900', '#181818'], ['925', '#171717'], ['950', '#111111'], ['1000', '#09090b', 'zinc'],
]
// Colour scales (shadcn / Tailwind palette). Zinc and Neutral are merged into the greys.
const TRANSPARENTS = ['no-fill', 'grey-950-3', 'grey-950-5', 'grey-950-10', 'grey-950-20', 'grey-950-35', 'grey-950-40', 'grey-950-60', 'grey-950-70', 'grey-950-85', 'grey-0-10', 'grey-0-20', 'grey-0-35', 'grey-0-40', 'grey-0-60', 'grey-0-80', 'grey-0-90', 'grey-0-95', 'grey-50-90', 'grey-75-60', 'grey-200-5', 'grey-200-10', 'grey-200-20', 'grey-500-40', 'grey-600-12', 'grey-600-40', 'red-500-40', 'red-500-12', 'green-700-12', 'green-700-40', 'blue-600-40', 'blue-600-12', 'blue-700-40', 'yellow-600-40', 'yellow-600-12', 'violet-500-40', 'violet-500-12']
const SCALES = ['slate', 'gray', 'stone', 'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose']
const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']
const cssVar = (name) => (typeof document === 'undefined' ? '' : getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim())

function Scale({ name }) {
  return (
    <div className="grid grid-cols-[80px_1fr] items-center gap-3">
      <p className="text-13-m capitalize text-type-0">{name}</p>
      <div className="grid grid-cols-11 gap-1.5">
        {STEPS.map((step) => (
          <div key={step} className="min-w-0">
            <div className="h-10 rounded-md border border-focus-halo" style={{ background: `var(--${name}-${step})` }} title={`${name}-${step} ${cssVar(`${name}-${step}`)}`} />
            <p className="mt-1 text-11-m text-type-1">{step}</p>
            <p className="truncate text-11-r tabular-nums text-type-3">{cssVar(`${name}-${step}`)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// L1 groups: token, the L0 primitive it points at, what it's for.
const L1 = [
  {
    title: 'Surfaces',
    note: 'Page, card and muted backgrounds. The UI is monochrome; the photos carry the colour.',
    tokens: [
      ['surface-0', 'grey-50', 'Page background (`background`)'],
      ['surface-1', 'grey-0', 'Cards, inputs, popovers, sheets (`card`)'],
      ['surface-2', 'grey-75', 'Hover fills, secondary buttons, chips (`muted`)'],
      ['surface-3', 'grey-150', 'Secondary button and muted icon button hover'],
      ['surface-disabled', 'grey-200-20', 'Disabled light fills (secondary, tertiary, light button)'],
      ['surface-disabled-inverse', 'grey-600-40', 'Disabled dark and coloured fills (primary, negative button)'],
    ],
  },
  {
    title: 'Type',
    note: 'Text colours, darkest first, then the status text colours, then text on dark and coloured fills and the disabled text colours. type-2 and type-3 are for secondary text only; status colours are for text and icons, their fills are the matching -bg tokens.',
    tokens: [
      ['type-0', 'grey-900', 'Headings, primary text, active states'],
      ['type-1', 'grey-700', 'Secondary text, labels, ghost buttons'],
      ['type-2', 'grey-550', 'Supporting text and descriptions'],
      ['type-3', 'grey-450', 'Hints, placeholders, meta text'],
      ['type-success', 'green-700', 'Success text and icons: Saved, savings, Yours'],
      ['type-error', 'red-600', 'Error messages, danger labels, destructive actions'],
      ['type-warning', 'amber-700', 'Needs-attention text: Pending, near a limit'],
      ['type-info', 'blue-600', 'Informational text: Shipped'],
      ['type-error-on-dark', 'red-300', 'Error / danger text on dark surfaces (the dashboard\'s dark selection bar)'],
      ['type-inverse', 'grey-50', 'Text and icons on dark and coloured fills (primary and negative buttons)'],
      ['type-disabled', 'grey-500-40', 'Disabled text and icons on light fills'],
      ['type-disabled-inverse', 'grey-0-40', 'Disabled text and icons on dark or coloured fills'],
    ],
  },
  {
    title: 'Brand and states',
    note: 'Colour only for meaning.',
    tokens: [
      ['primary', 'grey-900', 'Primary buttons, dark badges, selected pills'],
      ['primary-foreground', 'type-inverse → grey-50', 'Text on primary'],
      ['primary-hover', 'grey-800', 'Primary button hover'],
      ['destructive', 'red-600', 'Remove actions, errors, the Negative button'],
      ['destructive-hover', 'red-500', 'Negative button hover'],
      ['success', 'green-700', 'Savings, confirmations'],
      ['success-bg', 'green-50', 'Success fills'],
      ['destructive-bg', 'red-50', 'Danger tag fill'],
      ['warning', 'amber-700', 'Warn tag text: pending, awaiting payment'],
      ['warning-bg', 'amber-50', 'Warn tag fill'],
      ['info-bg', 'blue-50', 'Info tag fill'],
      ['info', 'blue-600', 'Lab fulfilment dot (dashboard)'],
    ],
  },
  {
    title: 'Edge',
    note: 'Borders, dividers, rings and outlines. edge-0 is the strongest, higher numbers are subtler (like type). Use as border-edge-4, ring-edge-focus.',
    tokens: [
      ['edge-0', 'grey-900', 'Selected, checked and active edges'],
      ['edge-1', 'grey-700', 'Hovered strong edge (checkbox hover)'],
      ['edge-2', 'grey-550', 'Spinner arc, changed input'],
      ['edge-3', 'grey-450', 'Strong edge: checkbox and radio off, select hover'],
      ['edge-4', 'grey-150', 'Default: dividers, cards, inputs, tertiary button'],
      ['edge-5', 'grey-75', 'Faint: ring tracks'],
      ['edge-disabled', 'grey-200-20', 'Disabled outlined controls'],
      ['edge-focus', 'grey-900', 'Keyboard focus outlines and rings'],
      ['edge-error', 'red-600', 'Field errors, destructive edges'],
      ['edge-success', 'green-700', 'Success edges'],
      ['edge-warning', 'amber-700', 'Needs-attention edges'],
      ['edge-accent', 'blue-600', 'Accent edges'],
    ],
  },
  {
    title: 'Lines, focus and controls',
    note: '',
    tokens: [
      ['border', 'edge-4 → grey-150', 'Dividers and card borders (default border colour)'],
      ['input', 'edge-4 → grey-150', 'Input borders'],
      ['ring', 'edge-focus → grey-900', 'Focus rings'],
      ['control-off', 'grey-250', 'Switch track, off'],
    ],
  },
  {
    title: 'On colour, static and scrim',
    note: 'On colour sits on coloured fills; static colours stay the same in any theme (on photos and dark surfaces); scrim is the overlay behind sheets, used with opacity.',
    tokens: [
      ['on-color', 'type-inverse → grey-50', 'Text and icons on coloured fills (negative button)'],
      ['static-white', 'grey-0', 'Light button, dark icon button, light count badge'],
      ['static-black', 'grey-900', 'Text on static-white'],
      ['scrim', 'grey-950', 'Sheet and dialog backdrop, overlays on photos (bg-scrim-40, from-scrim-70)'],
      ['media-backdrop', 'grey-950', 'Behind a live camera feed (face scan)'],
    ],
  },
  {
    title: 'Opacity steps',
    note: 'Transparent colours for components, each pointing at an L0 transparent. Use these instead of an opacity modifier (bg-scrim-40, not bg-scrim/40).',
    tokens: [
      ['scrim-3', 'grey-950-3', 'Dark overlay at 3%'],
      ['scrim-5', 'grey-950-5', 'Dark overlay at 5%'],
      ['scrim-10', 'grey-950-10', 'Dark overlay at 10%'],
      ['scrim-20', 'grey-950-20', 'Dark overlay at 20%'],
      ['scrim-35', 'grey-950-35', 'Dark overlay at 35%'],
      ['scrim-40', 'grey-950-40', 'Dark overlay at 40%'],
      ['scrim-60', 'grey-950-60', 'Dark overlay at 60%'],
      ['scrim-70', 'grey-950-70', 'Dark overlay at 70%'],
      ['scrim-85', 'grey-950-85', 'Dark overlay at 85%'],
      ['static-white-10', 'grey-0-10', 'White at 10% on photos and dark panels'],
      ['static-white-20', 'grey-0-20', 'White at 20% on photos and dark panels'],
      ['static-white-35', 'grey-0-35', 'White at 35% on photos and dark panels'],
      ['static-white-40', 'grey-0-40', 'White at 40% on photos and dark panels'],
      ['static-white-60', 'grey-0-60', 'White at 60% on photos and dark panels'],
      ['static-white-80', 'grey-0-80', 'White at 80% on photos and dark panels'],
      ['static-white-90', 'grey-0-90', 'White at 90% on photos and dark panels'],
      ['static-white-95', 'grey-0-95', 'White at 95% on photos and dark panels'],
      ['surface-0-90', 'grey-50-90', 'Frosted page-coloured bars'],
      ['surface-1-90', 'grey-0-90', 'Frosted white bars, badges on photos'],
      ['surface-1-95', 'grey-0-95', 'Frosted white bars'],
      ['surface-2-60', 'grey-75-60', 'Faded grey hover'],
      ['focus-halo', 'grey-950-5', 'Halo around a focused field'],
      ['focus-halo-strong', 'grey-950-10', 'Inline rename ring'],
    ],
  },
]

function Swatch({ name, varName, hex, sub, use }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface-1">
      <div className="h-16 border-b border-border" style={{ background: `var(--${varName})` }} />
      <div className="space-y-0.5 p-3">
        <p className="text-14-sb text-type-0">{name}</p>
        <p className="text-12-r tabular-nums text-type-2">{sub ?? hex}</p>
        {use && <p className="text-12-r-p text-type-3">{use}</p>}
      </div>
    </div>
  )
}

const Section = ({ title, note, children }) => (
  <section>
    <h2 className="text-24-m text-type-0">{title}</h2>
    {note && <p className="mt-1 text-14-r text-type-2">{note}</p>}
    <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{children}</div>
  </section>
)

export default {
  title: 'Foundations/Colours',
  parameters: { layout: 'fullscreen' },
  tags: ['!autodocs'],
}

/** L1 · Semantic tokens: what components use, and the L0 primitive each one points at. */
export const Semantic = {
  name: 'L1 · Semantic',
  render: () => (
    <div className="mx-auto max-w-[1200px] space-y-12 p-8">
      {L1.map((g) => (
        <Section key={g.title} title={g.title} note={g.note}>
          {g.tokens.map(([name, l0, use]) => <Swatch key={name} name={name} varName={name} sub={`→ ${l0}`} use={use} />)}
        </Section>
      ))}
    </div>
  ),
}

/** L0 · Primitives: the raw palette. Components never use these directly. */
export const Primitives = {
  name: 'L0 · Primitives',
  render: () => (
    <div className="mx-auto max-w-[1200px] space-y-12 p-8">
      <Section title="Greys" note="25 steps, white (0) to near-black (1000). Steps marked Zinc have a slight blue-violet tint (Tailwind Zinc); the rest are neutral.">
        {GREYS.map(([step, hex, zinc]) => <Swatch key={step} name={`grey-${step}`} varName={`grey-${step}`} sub={`${hex}${zinc ? ' · Zinc' : ''}`} />)}
      </Section>
      <section>
        <h2 className="text-24-m text-type-0">Transparents</h2>
        <p className="mt-1 text-14-r text-type-2">A base colour at a fixed opacity, <code>--{'{colour}'}-{'{step}'}-{'{alpha}'}</code> (Figma “Transparents”). Each mixes its L0 base with transparent. Shown on a checker.</p>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {TRANSPARENTS.map((n) => (
            <div key={n} className="overflow-hidden rounded-xl border border-border bg-surface-1">
              <div className="h-14 border-b border-border bg-[conic-gradient(var(--surface-2)_25%,var(--surface-1)_0_50%,var(--surface-2)_0_75%,var(--surface-1)_0)] bg-[length:12px_12px]">
                <div className="h-full w-full" style={{ background: `var(--${n})` }} />
              </div>
              <p className="p-2.5 text-12-m text-type-0">{n}</p>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2 className="text-24-m text-type-0">Colour scales</h2>
        <p className="mt-1 text-14-r text-type-2">The shadcn / Tailwind palette, 50–950, as <code>--{'{scale}'}-{'{step}'}</code>. Zinc and Neutral aren’t here: they’re merged into the greys. Slate, Gray and Stone are the other tinted greys.</p>
        <div className="mt-5 space-y-4">{SCALES.map((n) => <Scale key={n} name={n} />)}</div>
      </section>
    </div>
  ),
}

export const TextOnSurfaces = {
  name: 'Text on surfaces',
  render: () => (
    <div className="grid gap-4 p-8 sm:grid-cols-3">
      {[['bg-surface-0', 'surface-0'], ['bg-surface-1', 'surface-1'], ['bg-surface-2', 'surface-2']].map(([cls, name]) => (
        <div key={name} className={`${cls} rounded-xl border border-border p-5`}>
          <p className="mb-3 text-11-sb uppercase text-type-3">{name}</p>
          <p className="text-16-sb text-type-0">type-0 · Heading text</p>
          <p className="text-14-r text-type-1">type-1 · Secondary text</p>
          <p className="text-14-r text-type-2">type-2 · Supporting text</p>
          <p className="text-14-r text-type-3">type-3 · Hints and meta</p>
        </div>
      ))}
    </div>
  ),
}

// Component colour map: which L1 token each foundation component uses, per variant and state.
// Each cell is "role: token" (bg, text, border, icon…); `/N` is an opacity. Keep in step with
// DesignSystem.md › Component colour map.
const MAP = [
  { component: 'Button', note: 'Every variant: focus outline `ring`; pressed scales to 0.98; disabled 40% opacity.', rows: [
    ['default (Primary)', 'bg primary · text primary-foreground', 'bg primary-hover'],
    ['secondary', 'bg surface-2 · text type-0', 'bg surface-3'],
    ['outline (Tertiary)', 'bg surface-1 · border input · text type-0', 'bg surface-2'],
    ['ghost (Clear)', 'text type-1', 'bg surface-2 · text type-0'],
    ['negative', 'bg destructive · text on-color', 'bg destructive-hover'],
    ['light', 'bg static-white · text static-black', 'bg static-white/90'],
    ['link (Text)', 'text type-0', 'underline'],
  ] },
  { component: 'IconButton', note: 'Focus outline `ring`; disabled 40% opacity.', rows: [
    ['muted', 'bg surface-2 · icon type-0', 'bg surface-3'],
    ['ghost', 'icon type-2', 'bg surface-2 · icon type-0'],
    ['clear (dashboard)', 'icon type-1', 'bg surface-2 · icon type-0'],
    ['outline', 'bg surface-1 · border input · icon type-1', 'bg surface-2 · icon type-0'],
    ['photo', 'bg surface-1/90 · icon type-0', 'bg surface-1'],
    ['dark', 'icon static-white/80', 'bg static-white/10 · icon static-white'],
    ['pressed (toggle on)', 'bg primary · icon primary-foreground', '—'],
  ] },
  { component: 'Chip', note: 'Focus ring `ring`; disabled 40% opacity.', rows: [
    ['default', 'bg surface-2 · text type-1', 'text type-0'],
    ['selected', 'bg primary · text primary-foreground', '—'],
  ] },
  { component: 'Tabs', note: '', rows: [
    ['default', 'text type-2', 'text type-0 (hover, focus)'],
    ['selected', 'text type-0 · underline type-0', '—'],
  ] },
  { component: 'Tag', note: 'Not interactive.', rows: [
    ['neutral', 'bg surface-1 · text type-1 · ring border', '—'],
    ['dark', 'bg primary · text primary-foreground', '—'],
    ['success', 'bg success-bg · text type-success', '—'],
    ['warn', 'bg warning-bg · text type-warning', '—'],
    ['danger', 'bg destructive-bg · text type-error', '—'],
    ['info', 'bg info-bg · text type-info', '—'],
  ] },
  { component: 'Badge', note: 'Not interactive.', rows: [
    ['default', 'bg surface-1/90 · text type-0 · border border', '—'],
    ['dark', 'bg primary · text primary-foreground', '—'],
    ['success', 'bg success-bg · text type-success', '—'],
    ['muted', 'bg surface-2 · text type-1', '—'],
  ] },
  { component: 'CountBadge', note: '', rows: [
    ['dark', 'bg primary · text primary-foreground', '—'],
    ['light', 'bg static-white · text static-black', '—'],
  ] },
  { component: 'Checkbox', note: 'Hover and focus come from the row it sits in.', rows: [
    ['off', 'bg surface-1 · border type-3', '—'],
    ['on', 'bg primary · border primary · check primary-foreground', '—'],
  ] },
  { component: 'Radio', note: 'Hover and focus come from the card it sits in.', rows: [
    ['off', 'border type-3', '—'],
    ['on', 'border type-0 · dot type-0', '—'],
  ] },
  { component: 'Field', note: '', rows: [
    ['default', 'bg surface-1 · border input · text type-0 · placeholder type-3 · label type-1 · hint type-3', '—'],
    ['focus', 'border type-0 · ring type-0/5', '—'],
    ['error', 'border destructive · message type-error', '—'],
    ['disabled', 'bg surface-2 · text type-2', '—'],
  ] },
  { component: 'Select', note: 'Phone: opens as a sheet.', rows: [
    ['trigger', 'bg surface-1 · border border · text type-0', '—'],
    ['option', 'text type-1', 'bg surface-2'],
    ['option, selected', 'text type-0 · check type-0', '—'],
    ['sheet', 'bg surface-1 · backdrop scrim/40 · handle border · title type-0 · close type-2', 'close: bg surface-2'],
  ] },
  { component: 'Menu', note: 'Trigger is a Button (outline by default).', rows: [
    ['popover', 'bg surface-1 · border border', '—'],
    ['item', 'text type-0 · icon type-1 · hint type-2', 'bg surface-2 (hover, focus)'],
    ['item, active', 'icon destructive (filled)', '—'],
  ] },
  { component: 'Accordion', note: '', rows: [
    ['default', 'dividers border · question type-0 · answer type-2 · toggle bg surface-2', '—'],
  ] },
  { component: 'CollapsibleCard', note: '', rows: [
    ['default', 'bg surface-1 · border border · title type-0 · aside type-3 · caret type-2', '—'],
  ] },
  { component: 'Eyebrow', note: '', rows: [['default', 'text type-2', '—']] },
  { component: 'Spinner', note: '', rows: [
    ['default', 'ring type-3/30 · arc type-2', '—'],
    ['current', 'ring currentColor/30 · arc currentColor', '—'],
  ] },
]

// "bg primary-hover" → swatch of var(--primary-hover); opacity "/90" kept as text.
function Cell({ spec }) {
  if (spec === '—') return <span className="text-type-3">—</span>
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1.5">
      {spec.split(' · ').map((part) => {
        const words = part.split(' ')
        const token = words.length > 1 ? words.at(-1) : undefined
        const role = words.length > 1 ? words.slice(0, -1).join(' ') : words[0]
        const name = token?.split('/')[0]
        const isToken = name && !['currentColor'].includes(name) && /^[a-z]/.test(name)
        return (
          <span key={part} className="inline-flex items-center gap-1.5 text-12-r text-type-1">
            {isToken && <span className="h-3.5 w-3.5 shrink-0 rounded-sm border border-focus-halo-strong" style={{ background: `var(--${name})` }} />}
            <span className="text-type-3">{role}</span>
            {token && <code className="text-type-0">{token}</code>}
          </span>
        )
      })}
    </div>
  )
}

/** Which L1 token each foundation component uses, per variant and state. Swatches read the live tokens. */
export const ComponentMap = {
  name: 'Component colour map',
  render: () => (
    <div className="mx-auto max-w-[1200px] space-y-10 p-8">
      <div>
        <h2 className="text-24-m text-type-0">Component colour map</h2>
        <p className="mt-1 text-14-r text-type-2">The L1 token behind every base and state colour of the foundation components. Components only use L1 tokens; L1 points at L0.</p>
      </div>
      {MAP.map((c) => (
        <section key={c.component}>
          <h3 className="text-16-sb text-type-0">{c.component}</h3>
          {c.note && <p className="mt-0.5 text-12-r text-type-2">{c.note}</p>}
          <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-surface-1">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-border text-11-sb uppercase text-type-2">
                  <th className="w-48 px-4 py-2.5">Variant / state</th>
                  <th className="px-4 py-2.5">Base</th>
                  <th className="w-64 px-4 py-2.5">Hover</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {c.rows.map(([state, base, hover]) => (
                  <tr key={state} className="align-top">
                    <td className="px-4 py-3 text-13-m text-type-0">{state}</td>
                    <td className="px-4 py-3"><Cell spec={base} /></td>
                    <td className="px-4 py-3"><Cell spec={hover} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  ),
}
