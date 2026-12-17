import { useState } from 'react'
import { SlidersHorizontal } from '@phosphor-icons/react'
import { Button, IconButton, Popover, Tabs } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Popover.md?raw'

const ORIENTATION = [{ id: 'mixed', label: 'Mixed' }, { id: 'square', label: 'Square' }, { id: 'portrait', label: 'Portrait' }]
const SPACING = [{ id: 'tight', label: 'Tight' }, { id: 'regular', label: 'Regular' }, { id: 'airy', label: 'Airy' }]

/** The gallery nav's grid layout panel: settings as fill Tabs. */
function Controls() {
  const [o, setO] = useState('mixed')
  const [sp, setSp] = useState('regular')
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-11-sb uppercase text-type-2">Orientation</p>
        <Tabs variant="fill" size="sm" role="radiogroup" label="Orientation" items={ORIENTATION} value={o} onChange={setO} />
      </div>
      <div>
        <p className="mb-2 text-11-sb uppercase text-type-2">Spacing</p>
        <Tabs variant="fill" size="sm" role="radiogroup" label="Spacing" items={SPACING} value={sp} onChange={setSp} />
      </div>
    </div>
  )
}

export default {
  title: 'Foundations/Popover',
  component: Popover,
  parameters: specDocs(spec),
  args: { label: 'Grid layout', heading: true, padded: true, width: 320, side: 'bottom', align: 'start' },
  argTypes: {
    side: { control: 'inline-radio', options: ['bottom', 'top'] },
    align: { control: 'inline-radio', options: ['start', 'end'] },
    role: { control: 'inline-radio', options: ['dialog', 'menu'] },
    open: { control: 'boolean', description: 'Controlled: holds it open or shut. Leave unset for the trigger to toggle it.' },
    trigger: { control: false }, children: { control: false }, onOpenChange: { control: false },
  },
  render: (args) => (
    <div className={args.side === 'top' ? 'flex min-h-[340px] items-end p-6' : 'min-h-[340px] p-6'}>
      <Popover
        {...args}
        trigger={({ open, toggle }) => (
          <Button variant="ghost" size="xl" icon={SlidersHorizontal} active={open} aria-expanded={open} aria-haspopup="dialog" onClick={toggle}>
            Layout
          </Button>
        )}
      >
        <Controls />
      </Popover>
    </div>
  ),
}

/** Tablet and desktop: a titled panel with ✕, anchored to the trigger. Phones get a bottom sheet. */
export const Panel = {
  name: 'Panel (grid layout)',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: /Layout/ }))
  },
}

/** An icon trigger, lined up on the right, no heading. */
export const IconTrigger = {
  name: 'Icon trigger, align end',
  args: { heading: false, align: 'end' },
  render: (args) => (
    <div className="flex min-h-[340px] justify-end p-6">
      <Popover
        {...args}
        trigger={({ open, toggle }) => <IconButton variant="ghost" size="lg" icon={SlidersHorizontal} label="Grid layout" active={open} aria-expanded={open} onClick={toggle} />}
      >
        <Controls />
      </Popover>
    </div>
  ),
}

/** `open` set: held open from outside (as a guided tour does). Clicking outside calls `onOpenChange(false)` but it stays. */
export const HeldOpen = {
  name: 'Held open (controlled)',
  args: { open: true },
}
