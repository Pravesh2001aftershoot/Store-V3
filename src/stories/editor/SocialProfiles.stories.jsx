import { useState } from 'react'
import { Alert } from '../../components/ui'
import SocialProfiles from '../../gallery/templates/footer/SocialProfiles'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/SocialProfiles.md?raw'

function Controlled(args) {
  const [socials, setSocials] = useState(args.socials)
  return <SocialProfiles {...args} socials={socials} onChange={setSocials} />
}

export default {
  title: 'Gallery editor/SocialProfiles',
  component: SocialProfiles,
  parameters: specDocs(spec),
  args: {
    socials: [{ platform: 'instagram', value: '@estebangill' }, { platform: 'facebook', value: '' }],
  },
  argTypes: { onChange: { control: false }, before: { control: false }, socials: { control: false } },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div className="max-w-[380px] rounded-2xl border border-border bg-surface-1 px-5"><Story /></div>],
}

export const Default = {}
export const Empty = { args: { socials: [] } }
export const FromBrandKit = {
  name: 'With a note (footer, from a brand kit)',
  args: { before: <Alert size="sm">From the “Studio brand kit” brand kit. Changes here apply to this gallery only.</Alert> },
}
export const OwnLinks = {
  name: 'With a note (footer, its own links)',
  args: { before: <Alert size="sm" cta="Use brand kit’s" onCta={() => {}}>This gallery has its own links, not the “Studio brand kit” brand kit’s.</Alert> },
}
export const BrandKit = {
  name: 'Brand kit',
  args: {
    title: 'Social links',
    socials: [{ platform: 'instagram', value: '@estebangill' }, { platform: 'tiktok', value: 'estebangill' }, { platform: 'website', value: 'estebangill.com' }],
    before: <Alert size="sm">Galleries using this kit show these in their footer. A gallery can still change its own.</Alert>,
  },
}
