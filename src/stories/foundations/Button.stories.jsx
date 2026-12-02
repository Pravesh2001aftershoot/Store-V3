import { ShoppingBag, DownloadSimple, X, Plus } from '@phosphor-icons/react'
import { Button } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Button.md?raw'

const VARIANTS = ['default', 'outline', 'secondary', 'ghost', 'light', 'link']
const SIZES = ['sm', 'md', 'lg']

export default {
  title: 'Foundations/Button',
  component: Button,
  parameters: specDocs(spec),
  args: { children: 'Add to cart', variant: 'default', size: 'md', arrow: false, disabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: VARIANTS },
    size: { control: 'inline-radio', options: [...SIZES, 'icon', 'icon-sm'] },
    arrow: { control: 'boolean' },
    disabled: { control: 'boolean' },
    children: { control: 'text' },
    as: { control: false },
  },
}

export const Playground = {}

export const Variants = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {VARIANTS.map((v) => (
        <div key={v} className={v === 'light' ? 'rounded-xl bg-type-0 p-3' : 'p-3'}>
          <Button {...args} variant={v}>{v}</Button>
        </div>
      ))}
    </div>
  ),
}

export const Sizes = {
  name: 'Sizes (S · M · L)',
  render: (args) => (
    <div className="space-y-4">
      {['default', 'outline', 'ghost'].map((v) => (
        <div key={v} className="flex flex-wrap items-center gap-3">
          {SIZES.map((s) => <Button key={s} {...args} variant={v} size={s}>{`${v} · ${s}`}</Button>)}
        </div>
      ))}
    </div>
  ),
}

export const IconOnly = {
  name: 'Icon only',
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} size="icon" variant="outline" aria-label="Close"><X size={18} /></Button>
      <Button {...args} size="icon-sm" variant="outline" aria-label="Close"><X size={16} /></Button>
      <Button {...args} size="icon" variant="secondary" aria-label="Add"><Plus size={18} /></Button>
      <Button {...args} size="icon" aria-label="Download"><DownloadSimple size={18} /></Button>
    </div>
  ),
}

export const WithIcons = {
  name: 'With icon and arrow',
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args}><ShoppingBag size={16} /> Shop prints</Button>
      <Button {...args} arrow>Continue</Button>
      <Button {...args} variant="outline" size="lg" arrow>View cart</Button>
    </div>
  ),
}

export const States = {
  render: (args) => (
    <div className="space-y-4">
      <p className="text-12-r text-type-2">Hover and press each one. Tab to see the focus ring.</p>
      {['default', 'outline', 'secondary', 'ghost'].map((v) => (
        <div key={v} className="flex flex-wrap items-center gap-3">
          <Button {...args} variant={v}>{v}</Button>
          <Button {...args} variant={v} disabled>{v} · disabled</Button>
        </div>
      ))}
    </div>
  ),
}

export const PhoneStack = {
  name: 'Phone: stacked, full width',
  globals: { viewport: { value: 'phone' } },
  render: () => (
    <div className="flex gap-2 max-sm:flex-col-reverse">
      <Button variant="outline" size="lg" className="max-sm:w-full">View cart</Button>
      <Button size="lg" className="max-sm:w-full">Checkout</Button>
    </div>
  ),
}
