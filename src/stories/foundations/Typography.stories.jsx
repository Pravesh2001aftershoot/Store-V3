import { typography } from '../../tokens/typography'

// Every type token from src/tokens/typography.js. The specs (size, line height, weight, tracking)
// are read from the token file; the class names are written out so Tailwind generates them.
const CLASSES = {
  '96-SB': 'text-96-sb', '72-SB': 'text-72-sb', '60-SB': 'text-60-sb',
  '48-SB': 'text-48-sb', '36-SB': 'text-36-sb', '30-M': 'text-30-m', '24-M': 'text-24-m', '20-M': 'text-20-m',
  '16-SB': 'text-16-sb', '14-SB': 'text-14-sb', '13-SB': 'text-13-sb',
  '16-R': 'text-16-r', '14-R': 'text-14-r', '13-R': 'text-13-r', '12-R': 'text-12-r', '11-R': 'text-11-r',
  '16-R-P': 'text-16-r-p', '14-R-P': 'text-14-r-p', '13-R-P': 'text-13-r-p', '12-R-P': 'text-12-r-p',
  '16-M': 'text-16-m', '14-M': 'text-14-m', '13-M': 'text-13-m', '12-M': 'text-12-m', '11-M': 'text-11-m', '10-M': 'text-10-m',
  '12-SB': 'text-12-sb', '11-SB': 'text-11-sb', '10-SB': 'text-10-sb',
}

const CATEGORY = { display: 'Display', header: 'Header', body: 'Body', paragraph: 'Paragraph', label: 'Label', subheading: 'Subheading' }
const WEIGHT = { 400: 'Regular', 500: 'Medium', 600: 'Semi Bold' }

const SAMPLE = {
  display: 'Lexie & Taylor',
  header: 'Engagement session',
  body: 'Prints, frames and albums from your gallery.',
  paragraph: 'Every print is made by a professional lab on archival paper, checked by hand and shipped flat in rigid packaging. Most orders arrive in five to seven working days.',
  label: 'Add to cart',
  subheading: 'Golden hour',
}

const rows = Object.entries(typography)

export default {
  title: 'Foundations/Typography',
  parameters: { layout: 'fullscreen' },
  tags: ['!autodocs'],
}

export const Scale = {
  render: () => (
    <div className="mx-auto max-w-[1200px] p-8">
      <h2 className="text-24-m text-type-0">Type scale</h2>
      <p className="mt-1 max-w-[640px] text-14-r-p text-type-2">
        Geist Variable with <code>ss01</code> and <code>cv11</code>. Each token is one class that sets size, line height, weight and
        tracking. Subheading tokens must be paired with <code>uppercase</code>. Use a <code>-P</code> token for text that wraps.
      </p>
      <div className="mt-8 divide-y divide-border border-y border-border">
        {rows.map(([name, t], i) => {
          const newGroup = i === 0 || rows[i - 1][1].category !== t.category
          return (
            <div key={name}>
              {newGroup && <p className="pb-2 pt-8 text-11-sb uppercase text-type-3">{CATEGORY[t.category]}</p>}
              <div className="grid items-baseline gap-2 py-4 md:grid-cols-[180px_1fr]">
                <div className="space-y-0.5">
                  <p className="text-13-sb text-type-0">
                    {name}
                    {t.status === 'proposed' && <span className="ml-2 rounded-full bg-surface-2 px-2 py-0.5 text-10-m text-type-2">Proposed</span>}
                  </p>
                  <p className="text-12-r tabular-nums text-type-2">
                    {t.fontSize} / {t.lineHeight} · {WEIGHT[t.fontWeight]}
                    {t.letterSpacing !== '0em' && ` · ${t.letterSpacing}`}
                  </p>
                  <p className="text-12-r text-type-3"><code>{CLASSES[name]}</code></p>
                </div>
                <p className={`${CLASSES[name]} min-w-0 text-type-0 ${t.category === 'subheading' ? 'uppercase' : ''} ${t.category === 'paragraph' ? 'max-w-[560px]' : 'truncate'}`}>
                  {SAMPLE[t.category]}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  ),
}

export const TextColours = {
  name: 'Text colours',
  render: () => (
    <div className="space-y-2 p-8">
      <p className="text-20-m text-type-0">type-0 · Headings and primary text</p>
      <p className="text-16-r text-type-1">type-1 · Secondary text and labels</p>
      <p className="text-14-r text-type-2">type-2 · Supporting text and descriptions</p>
      <p className="text-12-r text-type-3">type-3 · Hints, placeholders and meta text</p>
    </div>
  ),
}

export const Numbers = {
  name: 'Numbers (tabular-nums)',
  render: () => (
    <div className="space-y-1 p-8 text-24-m text-type-0">
      <p className="tabular-nums">$1,119.00</p>
      <p className="tabular-nums">$  111.11</p>
      <p className="text-12-r text-type-2">Prices and counts that change use <code>tabular-nums</code>, so digits don’t shift.</p>
    </div>
  ),
}
