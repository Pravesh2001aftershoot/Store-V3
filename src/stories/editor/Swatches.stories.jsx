import { useState } from 'react'
import { Swatches } from '../../gallery/templates/cover/controls'
import { SURFACES } from '../../gallery/templates/footer/config'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/Swatches.md?raw'

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  return <Swatches {...args} value={value} onChange={setValue} />
}

// The real footer backgrounds (SURFACES in src/gallery/templates/footer/config.js).
const backgrounds = SURFACES

export default {
  title: 'Gallery editor/Swatches',
  component: Swatches,
  parameters: specDocs(spec),
  args: { label: 'Background', options: backgrounds, value: 'white' },
  argTypes: { value: { control: 'inline-radio', options: backgrounds.map((b) => b.id) }, onChange: { control: false } },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div className="max-w-[360px] rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}

export const FooterBackgrounds = { name: 'Footer backgrounds' }
export const DarkSelected = { name: 'Dark selected', args: { value: 'dark' } }
