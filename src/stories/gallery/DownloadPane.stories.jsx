import { useMemo, useState } from 'react'
import { within, userEvent, fn } from 'storybook/test'
import DownloadPane from '../../gallery/components/DownloadPane'
import { Button } from '../../components/ui'
import { gallery } from '../../data/gallery'
import { useDownloads, useSizePref } from '../../gallery/lib/downloads'
import { GalleryBackdrop, PaneProviders, downloadSources } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/DownloadPane.md?raw'

/** The pane as GalleryPage renders it: real useDownloads / useSizePref over the story's own ledger. */
function Pane({ clientKey, pick, initial, initialSize, hiddenCount, onStarted }) {
  const dl = useDownloads(clientKey)
  const [sizePref, setSizePref] = useSizePref(clientKey, dl.rules.sizes)
  const [open, setOpen] = useState(true)
  const sources = useMemo(() => downloadSources({ pick }), [pick])
  return (
    <>
      <GalleryBackdrop />
      {!open && (
        <Button size="xl" onClick={() => setOpen(true)} className="fixed left-4 top-4 z-10">
          Download
        </Button>
      )}
      <DownloadPane
        open={open}
        onClose={() => setOpen(false)}
        sources={sources}
        initial={initial}
        initialSize={initialSize}
        dl={dl}
        sizePref={sizePref}
        onSizePref={setSizePref}
        gallery={gallery}
        hiddenCount={hiddenCount}
        onStarted={onStarted}
      />
    </>
  )
}

/** `rules`: the photographer's download settings (null = settings never saved). `downloaded`: photos already in the ledger. */
const Demo = ({ rules, downloaded, clientKey, ...args }) => (
  // Remount when the controls change, so the rules and ledger are read again.
  <PaneProviders key={JSON.stringify({ rules, downloaded, ...args })} rules={rules} clientKey={clientKey} downloaded={downloaded}>
    <Pane clientKey={clientKey} {...args} />
  </PaneProviders>
)

export default {
  title: 'Gallery/DownloadPane',
  component: DownloadPane,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  args: { rules: { highFree: true }, downloaded: 0, pick: 0, initial: 'favs', initialSize: undefined, hiddenCount: 0, onStarted: fn() },
  argTypes: {
    rules: { control: 'object', description: 'Story only: `{ pin?, limit?, highFree?, web?, high? }` (Settings → Downloads); null = settings never saved' },
    downloaded: { control: { type: 'number', min: 0 }, description: 'Story only: photos this visitor downloaded before' },
    pick: { control: { type: 'number', min: 0 }, description: 'Story only: photos in the selection (adds the "Selected photos" source)' },
    initial: { control: 'select', options: ['pick', 'all', 'favs', 'set:wall', 'c:Portraits'] },
    initialSize: { control: 'select', options: [undefined, 'web', 'high', 'file:original', 'file:px3600', 'file:px2800'] },
    clientKey: { control: false },
    open: { control: false }, onClose: { control: false }, dl: { control: false }, sources: { control: false },
    sizePref: { control: false }, onSizePref: { control: false }, gallery: { control: false },
  },
  render: (args, { id }) => <Demo clientKey={`sb-${id}`} {...args} />,
}

const page = (canvasElement) => within(canvasElement.ownerDocument.body)
const clickDownload = async (canvasElement) => {
  const body = page(canvasElement)
  await userEvent.click(await body.findByRole('button', { name: /^Download \d/ }))
  return body
}

// ── Pick ────────────────────────────────────────────────────────────────────

export const Pick = { name: 'Pick (free sizes)' }

export const PickWithLimit = {
  name: 'Pick with a download limit',
  args: { rules: { highFree: true, limit: 100 }, downloaded: 12 },
}

export const OverTheLimit = {
  name: 'Over the limit',
  args: { rules: { highFree: true, limit: 100 }, downloaded: 90, initial: 'all' },
}

export const NoDownloadsLeft = {
  name: 'No downloads left',
  args: { rules: { highFree: true, limit: 50 }, downloaded: 50 },
}

export const HighResForSale = {
  name: 'High res for sale (several versions)',
  args: { rules: null, pick: 6, initial: 'pick', initialSize: 'file:original' },
}

export const HighResWholeGallery = {
  name: 'High res, whole gallery',
  args: { rules: null, initial: 'all', initialSize: 'file:px2800' },
}

export const OneSize = {
  name: 'One size only',
  args: { rules: { web: true, high: false } },
}

export const HiddenAndOverlap = {
  name: 'Hidden photos and overlapping sources',
  args: { hiddenCount: 4 },
  play: async ({ canvasElement }) => {
    const body = page(canvasElement)
    await userEvent.click(await body.findByRole('checkbox', { name: /For the wall/ }))
  },
}

// ── PIN ─────────────────────────────────────────────────────────────────────

export const Pin = {
  name: 'Download PIN',
  args: { rules: { highFree: true, pin: '2580' } },
  play: async ({ canvasElement }) => {
    await clickDownload(canvasElement)
  },
}

export const WrongPin = {
  name: 'Wrong PIN',
  args: { rules: { highFree: true, pin: '2580' } },
  play: async ({ canvasElement }) => {
    const body = await clickDownload(canvasElement)
    await userEvent.type(await body.findByLabelText('Download PIN'), '1111')
  },
}

// ── Preparing, done, added ──────────────────────────────────────────────────

export const Preparing = {
  name: 'Preparing (simulated zip)',
  args: { initial: 'all' },
  play: async ({ canvasElement }) => {
    await clickDownload(canvasElement)
  },
}

export const Done = {
  name: 'Done',
  args: { rules: { highFree: true, limit: 500 } },
  play: async ({ canvasElement }) => {
    const body = await clickDownload(canvasElement)
    await body.findByText('Your download has started', {}, { timeout: 8000 })
  },
}

export const AddedToCart = {
  name: 'Added to cart',
  args: { rules: null, pick: 3, initial: 'pick', initialSize: 'file:original' },
  play: async ({ canvasElement }) => {
    const body = page(canvasElement)
    await userEvent.click(await body.findByRole('button', { name: /^Add to cart/ }))
  },
}

// ── Phone: the pane fills the screen ────────────────────────────────────────

export const Phone = {
  name: 'Phone',
  args: PickWithLimit.args,
  globals: { viewport: { value: 'phone' } },
}

export const PhoneHighRes = {
  name: 'Phone, High res for sale',
  args: HighResForSale.args,
  globals: { viewport: { value: 'phone' } },
}

export const PhonePin = {
  name: 'Phone, wrong PIN',
  args: WrongPin.args,
  globals: { viewport: { value: 'phone' } },
  play: WrongPin.play,
}
