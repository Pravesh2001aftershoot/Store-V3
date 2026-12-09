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
            <div className="h-10 rounded-md border border-black/5" style={{ background: `var(--${name}-${step})` }} title={`${name}-${step} ${cssVar(`${name}-${step}`)}`} />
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
    ],
  },
  {
    title: 'Type',
    note: 'Text colours, darkest first. type-2 and type-3 are for secondary text only.',
    tokens: [
      ['type-0', 'grey-900', 'Headings, primary text, active states'],
      ['type-1', 'grey-700', 'Secondary text, labels, ghost buttons'],
      ['type-2', 'grey-550', 'Supporting text and descriptions'],
      ['type-3', 'grey-450', 'Hints, placeholders, meta text'],
    ],
  },
  {
    title: 'Brand and states',
    note: 'Colour only for meaning.',
    tokens: [
      ['primary', 'grey-900', 'Primary buttons, dark badges, selected pills'],
      ['primary-foreground', 'grey-50', 'Text on primary'],
      ['primary-hover', 'grey-800', 'Primary button hover'],
      ['destructive', 'red-600', 'Remove actions, errors, the Negative button'],
      ['destructive-hover', 'red-500', 'Negative button hover'],
      ['success', 'green-700', 'Savings, confirmations'],
      ['success-bg', 'green-50', 'Success fills'],
      ['info', 'blue-600', 'Lab fulfilment dot (dashboard)'],
    ],
  },
  {
    title: 'Lines, focus and controls',
    note: '',
    tokens: [
      ['border', 'grey-150', 'Dividers and card borders (default border colour)'],
      ['input', 'grey-150', 'Input and outline-button borders'],
      ['ring', 'grey-900', 'Focus rings'],
      ['control-off', 'grey-250', 'Switch track, off'],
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
