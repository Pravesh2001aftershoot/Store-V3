import { useState } from 'react'
import { SURFACES } from '../../gallery/templates/footer/config'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Swatches.md?raw'
import { Swatches, SWATCH_SHAPES, SWATCH_SIZES } from '../../components/ui'
import { PartTokens, TokenIntro } from './tokenTable'

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  return <Swatches {...args} value={value} onChange={setValue} />
}

// The real footer backgrounds (SURFACES in src/gallery/templates/footer/config.js).
const backgrounds = SURFACES

export default {
  title: 'Foundations/Swatches',
  component: Swatches,
  parameters: specDocs(spec),
  args: { label: 'Background', options: backgrounds, value: 'white', shape: 'tile', size: 'md', columns: 4 },
  argTypes: { value: { control: 'inline-radio', options: backgrounds.map((b) => b.id) }, shape: { control: 'inline-radio', options: SWATCH_SHAPES }, size: { control: 'inline-radio', options: SWATCH_SIZES }, onChange: { control: false } },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div className="max-w-[360px] rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}

export const FooterBackgrounds = { name: 'Footer backgrounds' }
export const DarkSelected = { name: 'Dark selected', args: { value: 'dark' } }

// Frame colours, as the store's product options list them.
const frames = [
  { id: 'black', label: 'Black Oak', bg: '#1f1f1f' },
  { id: 'natural', label: 'Natural Oak', bg: '#c9a27a' },
  { id: 'white', label: 'White', bg: '#f2f0eb' },
  { id: 'walnut', label: 'Walnut', bg: '#5b3a24' },
]
/** `shape="circle"`: round swatches in a row, the label as tooltip and name (product frame colours). */
export const Circles = { name: 'Circles (frame colours)', args: { shape: 'circle', label: 'Frame', options: frames, value: 'black' } }
export const CircleSizes = {
  name: 'Circle sizes (S · M)',
  render: () => (
    <div className="space-y-4">
      {SWATCH_SIZES.map((s, i) => (
        <div key={s} className="space-y-1.5"><span className="text-12-r text-type-2">{s} · {[32, 40][i]}px</span><Controlled shape="circle" size={s} label={`Frame ${s}`} options={frames} value="natural" /></div>
      ))}
    </div>
  ),
}
/** Tiles at `sm` (36px) in three columns, filled with classes rather than a CSS background (album spread backgrounds). */
export const SmallTiles = {
  name: 'Small tiles, three columns',
  args: { size: 'sm', columns: 3, label: 'Background', options: [{ id: 'white', label: 'White', className: 'bg-surface-1' }, { id: 'grey', label: 'Grey', className: 'bg-surface-2' }, { id: 'black', label: 'Black', className: 'bg-static-black' }], value: 'grey' },
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{border|text}'}-swatch-*</code>. The swatch colours themselves come from the options.</TokenIntro>
      <PartTokens groups={[['swatch', ['border-swatch', 'border-swatch-hover', 'border-swatch-selected', 'border-swatch-focus']], ['tile label', ['text-swatch', 'text-swatch-selected']]]} />
    </div>
  ),
}
