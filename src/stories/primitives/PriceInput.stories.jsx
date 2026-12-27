import { useState } from 'react'
import { PriceInput } from '../../photographer-dashboard/components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/PriceInput.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'

export default {
  title: 'Primitives/Price input',
  component: PriceInput,
  parameters: specDocs(spec),
  argTypes: {
    ...HIDE_THEME, // dashboard component: no dark theme
    corner: { options: [undefined, 'pill'], control: { type: 'inline-radio', labels: { undefined: 'default (outline)' } } },
    value: { control: false },
    onChange: { control: false },
  },
  args: { value: 24, original: 24, label: 'Package price', prefix: '$' },
  // Holds the value so typing works; a value that differs from `original` darkens the edge.
  render: function Demo(args) {
    const [value, setValue] = useState(args.value)
    return (
      <div className="flex items-center gap-3">
        <PriceInput {...args} value={value} onChange={setValue} />
        <span className="text-12-r text-type-3">value: {value == null ? 'null (cleared)' : value}</span>
      </div>
    )
  },
}

/** Matches its original. Type to change it; clear it and leave the field to reset the override (`null`). */
export const Default = {}

/** Differs from `original`: the edge darkens (`modified`). */
export const Modified = { args: { value: 29.5 } }

/** An option's extra cost: a `+$` prefix. */
export const AddOn = { name: 'Add-on (+$)', args: { value: 5, original: 5, prefix: '+$', label: 'Glossy finish price' } }

/** `blankZero`: 0 shows as an empty field with its placeholder and no prefix. */
export const BlankZero = { name: 'Blank zero', args: { value: 0, original: 0, blankZero: true, placeholder: 'Free', label: 'Shipping price' } }

/** `corner="pill"`: the filled `muted` look of the store editors' side panel. */
export const Filled = { args: { corner: 'pill', label: 'Price per extra photo' } }
