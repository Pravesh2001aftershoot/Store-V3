import { useState } from 'react'
import { X, ArrowLeft, PencilSimple, Heart, DownloadSimple, DotsThree, Lightning } from '@phosphor-icons/react'
import { IconButton } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/IconButton.md?raw'

const VARIANTS = ['muted', 'ghost', 'outline', 'photo', 'dark']
const SIZES = ['sm', 'md', 'lg']

export default {
  title: 'Foundations/IconButton',
  component: IconButton,
  parameters: specDocs(spec),
  args: { variant: 'muted', size: 'md', disabled: false, 'aria-label': 'Close' },
  argTypes: { variant: { control: 'inline-radio', options: VARIANTS }, size: { control: 'inline-radio', options: SIZES } },
  render: (args) => <IconButton {...args}><X size={16} /></IconButton>,
}

export const Playground = {}

export const Variants = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <IconButton {...args} variant="muted" aria-label="Close"><X size={16} /></IconButton>
      <IconButton {...args} variant="ghost" aria-label="More"><DotsThree size={18} /></IconButton>
      <IconButton {...args} variant="outline" aria-label="Edit heading"><PencilSimple size={16} /></IconButton>
      <div className="relative h-20 w-28 overflow-hidden rounded-lg">
        <img src="https://picsum.photos/id/1011/300/200" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute right-2 top-2 flex gap-1.5">
          <IconButton {...args} variant="photo" size="sm" aria-label="Favourite"><Heart size={15} /></IconButton>
          <IconButton {...args} variant="photo" size="sm" aria-label="Download"><DownloadSimple size={15} /></IconButton>
        </div>
      </div>
      <div className="flex gap-1 rounded-full bg-type-0 p-1">
        <IconButton {...args} variant="dark" size="lg" aria-label="Favourite"><Heart size={20} /></IconButton>
        <IconButton {...args} variant="dark" size="lg" aria-label="Close"><X size={20} /></IconButton>
      </div>
    </div>
  ),
}

export const Sizes = {
  name: 'Sizes (S · M · L)',
  render: (args) => (
    <div className="space-y-4">
      {VARIANTS.filter((v) => v !== 'photo' && v !== 'dark').map((v) => (
        <div key={v} className="flex items-center gap-4">
          {SIZES.map((s) => <IconButton key={s} {...args} variant={v} size={s} aria-label="Back"><ArrowLeft size={s === 'sm' ? 15 : 16} /></IconButton>)}
          <span className="text-12-r text-type-2">{v} · 32 / 36 / 40px</span>
        </div>
      ))}
    </div>
  ),
}

export const Disabled = { args: { disabled: true } }

/** A toggle: `pressed` sets aria-pressed and fills it dark when on (Quick buy on a catalog's product row and card). */
function PressedDemo(args) {
  const [on, setOn] = useState(true)
  return (
    <div className="flex items-center gap-4">
      <IconButton {...args} variant="outline" size="sm" pressed={on} onClick={() => setOn(!on)} aria-label={on ? 'Remove from quick buy' : 'Add to quick buy'}>
        <Lightning size={15} weight={on ? 'fill' : 'regular'} />
      </IconButton>
      <IconButton {...args} variant="outline" size="sm" pressed={false} disabled aria-label="Add to quick buy"><Lightning size={15} /></IconButton>
      <span className="text-12-r text-type-2">On · off (disabled) · click the first to toggle</span>
    </div>
  )
}
export const Pressed = { name: 'Pressed (toggle)', render: (args) => <PressedDemo {...args} /> }
