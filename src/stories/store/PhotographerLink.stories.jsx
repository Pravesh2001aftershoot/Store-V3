import PhotographerLink from '../../components/PhotographerLink'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/PhotographerLink.md?raw'

export default {
  title: 'Store/PhotographerLink',
  component: PhotographerLink,
  parameters: specDocs(spec),
  args: { className: 'hover:text-type-0' },
  argTypes: { className: { control: 'text' } },
  render: (args) => (
    <p className="text-14-r text-type-1">
      Photographed by <PhotographerLink {...args} />
    </p>
  ),
}

export const LightSurface = { name: 'Light surface' }

export const Muted = {
  name: 'Muted credit line',
  args: { className: 'text-type-2 hover:text-type-0' },
  render: (args) => (
    <p className="text-12-r text-type-3">
      Gallery by <PhotographerLink {...args} />
    </p>
  ),
}

export const DarkSurface = {
  name: 'Dark surface',
  args: { className: 'hover:text-static-white' },
  render: (args) => (
    <div className="inline-block rounded-2xl bg-static-black p-6">
      <p className="text-14-r text-static-white-80">
        Prints made for you by <PhotographerLink {...args} />
      </p>
    </div>
  ),
}

export const Inherited = {
  name: 'No class (inherits)',
  args: { className: '' },
  render: (args) => (
    <p className="text-20-m text-type-0">
      <PhotographerLink {...args} />
    </p>
  ),
}
