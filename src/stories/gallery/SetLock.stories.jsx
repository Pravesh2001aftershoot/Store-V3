import { fn } from 'storybook/test'
import SetLock from '../../gallery/components/SetLock'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/SetLock.md?raw'
import { gallery, photos } from './fixtures'

// The password these stories accept (the photographer sets it in Settings → Sets → Set settings).
const PASSWORD = 'family'

export default {
  title: 'Gallery/SetLock',
  component: SetLock,
  parameters: specDocs(spec),
  args: { title: 'Portraits', cover: photos[2], count: 48, photographer: gallery.photographer },
  argTypes: {
    cover: { control: false },
    onUnlock: { control: false, description: '`(code) → boolean`: true when the password matches. These stories accept “family”.' },
  },
  render: (args) => {
    const spy = fn()
    return (
      <div className="max-w-[380px] p-6">
        <SetLock {...args} onUnlock={(c) => { spy(c); return c === PASSWORD }} />
      </div>
    )
  },
}

export const Default = { name: 'Locked set' }

export const NoCover = { name: 'No photos yet', args: { cover: null, count: 0 } }

export const Phone = { name: 'Phone', globals: { viewport: { value: 'phone' } } }
