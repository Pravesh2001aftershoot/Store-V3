import { useState } from 'react'
import { ArrowLeft, SidebarSimple } from '@phosphor-icons/react'
import { IconButton, Badge } from '../../components/ui'
import PreviewFrame, { PreviewTools } from '../../photographer-dashboard/components/PreviewFrame'
import { photos } from '../../data/gallery'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/PreviewFrame.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'
import { PartTokens, TokenIntro } from '../foundations/tokenTable'

// A stand-in page, so the frame shows something without loading a client route in Storybook. In the app `src` is a real
// client page ("/site", "/portfolio", a gallery) in an iframe; `children` (used here) is what the campaign editor's email does.
const SamplePage = () => (
  <div className="bg-surface-0">
    <div className="relative h-[420px]">
      <img src={photos[3]?.src} alt="" className="h-full w-full object-cover" />
      <div className="absolute inset-0 grid place-items-center bg-scrim-35 text-center text-static-white">
        <div>
          <p className="text-12-sb uppercase">The Old Mill · June 2026</p>
          <p className="mt-2 text-48-sb max-sm:text-30-m">Priya &amp; Dev</p>
        </div>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-3 lg:grid-cols-4">
      {photos.slice(4, 16).map((p) => <img key={p.id ?? p.src} src={p.thumb ?? p.src} alt="" className="aspect-square w-full object-cover" />)}
    </div>
  </div>
)

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Preview frame',
  component: PreviewFrame,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  args: { src: '/site', label: 'Live preview' },
  render: (args) => (
    <div className="flex h-[640px]">
      <PreviewFrame {...args} className="flex-1"><SamplePage /></PreviewFrame>
    </div>
  ),
}

/** The default toolbar: the live dot and label, the Desktop / Tablet / Phone switch, Reload and Open. Switch devices to see the page re-lay out at 1280, 820 and 390px and scale to fit. */
export const Default = {}

/** `heading` replaces the live dot and label (the editors put Back, the name and a status there); `actions` sit after Open. */
export const WithHeading = {
  name: 'With heading and actions',
  args: {
    heading: (
      <span className="flex min-w-0 items-center gap-2">
        <IconButton variant="clear" size="sm" icon={ArrowLeft} label="Back" />
        <span className="truncate text-14-m text-type-0">Spring mini sessions</span>
        <Badge tone="muted" size="md">Draft</Badge>
      </span>
    ),
    actions: <IconButton variant="clear" size="sm" icon={SidebarSimple} label="Hide editor panel" />,
  },
}

/** `fit` (phones): no device switch, the page at the frame's own width, no card. */
export const Fit = { args: { fit: true } }

/** `bare`: no page card, the content centred on the stage (an email preview). */
export const Bare = {
  args: { bare: true },
  render: (args) => (
    <div className="flex h-[560px]">
      <PreviewFrame {...args} label="Email preview" widths={{ desktop: 600, tablet: 600, phone: 390 }} className="flex-1">
        <div className="mx-auto w-full rounded-xl bg-surface-1 p-8 shadow-md">
          <p className="text-20-m text-type-0">Your gallery closes in 7 days</p>
          <p className="mt-2 text-14-r-p text-type-2">Download your favourites or order prints before it closes.</p>
        </div>
      </PreviewFrame>
    </div>
  ),
}

/** `toolbar={false}`: the screen puts `PreviewTools` in its own header and passes `device` and `reloadKey` down. */
export const OwnToolbar = {
  name: 'Own toolbar (PreviewTools)',
  render: function Demo(args) {
    const [device, setDevice] = useState('tablet')
    const [reload, setReload] = useState(0)
    return (
      <div className="flex h-[640px] flex-col">
        <div className="flex h-14 items-center gap-2 border-b border-border bg-surface-1 px-3">
          <span className="flex-1 text-14-m text-type-0">Website</span>
          <PreviewTools device={device} onDevice={setDevice} onReload={() => setReload((k) => k + 1)} href="/site" />
        </div>
        <PreviewFrame {...args} toolbar={false} device={device} reloadKey={reload} className="flex-1"><SamplePage /></PreviewFrame>
      </div>
    )
  },
}

export const Tokens = {
  name: 'Tokens (L1)',
  parameters: { layout: 'padded' },
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--*-dash-preview-*</code>; the device switch is <code>Segmented</code> and the tools are <code>IconButton</code> <code>clear</code>.</TokenIntro>
      <PartTokens
        groups={[
          ['toolbar', ['surface-dash-preview-toolbar', 'border-dash-preview-toolbar', 'surface-dash-preview-live', 'text-dash-preview-label']],
          ['stage and page', ['surface-dash-preview', 'surface-dash-preview-page', 'ring-dash-preview-page']],
        ]}
      />
    </div>
  ),
}
