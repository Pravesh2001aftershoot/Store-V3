// Every colour token from src/index.css, rendered with its real Tailwind class.
// Class names are written out in full so Tailwind generates them.

const groups = [
  {
    title: 'Surfaces',
    note: 'Page, card and muted backgrounds. The UI is monochrome; the photos carry the colour.',
    tokens: [
      { name: 'surface-0', cls: 'bg-surface-0', hex: '#fafafa', use: 'Page background (`background`)' },
      { name: 'surface-1', cls: 'bg-surface-1', hex: '#ffffff', use: 'Cards, inputs, popovers, sheets (`card`)' },
      { name: 'surface-2', cls: 'bg-surface-2', hex: '#f6f6f6', use: 'Hover fills, secondary buttons, chips (`muted`)' },
    ],
  },
  {
    title: 'Type',
    note: 'Text colours, darkest first. type-2 and type-3 are for secondary text only.',
    tokens: [
      { name: 'type-0', cls: 'bg-type-0', hex: '#181818', use: 'Headings, primary text, active states' },
      { name: 'type-1', cls: 'bg-type-1', hex: '#474747', use: 'Secondary text, labels, ghost buttons' },
      { name: 'type-2', cls: 'bg-type-2', hex: '#71717a', use: 'Supporting text and descriptions' },
      { name: 'type-3', cls: 'bg-type-3', hex: '#919191', use: 'Hints, placeholders, meta text' },
    ],
  },
  {
    title: 'Semantic',
    note: 'Colour only for meaning.',
    tokens: [
      { name: 'primary', cls: 'bg-primary', hex: '#181818', use: 'Primary buttons, dark badges, selected pills' },
      { name: 'primary-foreground', cls: 'bg-primary-foreground', hex: '#fafafa', use: 'Text on primary' },
      { name: 'border', cls: 'bg-border', hex: '#ebebeb', use: 'Dividers and card borders (default border colour)' },
      { name: 'input', cls: 'bg-input', hex: '#e4e4e7', use: 'Input and outline-button borders' },
      { name: 'ring', cls: 'bg-ring', hex: '#181818', use: 'Focus rings' },
      { name: 'success', cls: 'bg-success', hex: '#15803d', use: 'Savings, confirmations' },
      { name: 'success-bg', cls: 'bg-success-bg', hex: '#ecfdf3', use: 'Success fills' },
      { name: 'info', cls: 'bg-info', hex: '#2563eb', use: 'Lab fulfilment dot (dashboard)' },
      { name: 'destructive', cls: 'bg-destructive', hex: '#dc2626', use: 'Remove actions, errors, the favourite heart' },
    ],
  },
  {
    title: 'Hard-coded (not tokens yet)',
    note: 'Used in code today; candidates for `primary-hover` and `surface-3` tokens. Don’t add more.',
    tokens: [
      { name: '#2c2c2c', cls: 'bg-[#2c2c2c]', hex: '#2c2c2c', use: 'Primary button hover' },
      { name: '#ececec', cls: 'bg-[#ececec]', hex: '#ececec', use: 'Icon pill hover (editor, panes)' },
      { name: '#ededed', cls: 'bg-[#ededed]', hex: '#ededed', use: 'Secondary button hover' },
      { name: '#dcdcdf', cls: 'bg-[#dcdcdf]', hex: '#dcdcdf', use: 'Switch track, off' },
    ],
  },
]

function Swatch({ t }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface-1">
      <div className={`h-20 ${t.cls} border-b border-border`} />
      <div className="space-y-0.5 p-3">
        <p className="text-14-sb text-type-0">{t.name}</p>
        <p className="text-12-r tabular-nums text-type-2">{t.hex} · <code>{t.cls}</code></p>
        <p className="text-12-r-p text-type-3">{t.use}</p>
      </div>
    </div>
  )
}

export default {
  title: 'Foundations/Colours',
  parameters: { layout: 'fullscreen' },
  tags: ['!autodocs'],
}

export const Palette = {
  render: () => (
    <div className="mx-auto max-w-[1200px] space-y-12 p-8">
      {groups.map((g) => (
        <section key={g.title}>
          <h2 className="text-24-m text-type-0">{g.title}</h2>
          <p className="mt-1 text-14-r text-type-2">{g.note}</p>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {g.tokens.map((t) => <Swatch key={t.name} t={t} />)}
          </div>
        </section>
      ))}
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
