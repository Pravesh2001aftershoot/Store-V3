import { useMemo, useState } from 'react'
import { within, userEvent, fn } from 'storybook/test'
import SizePrompt from '../../gallery/components/SizePrompt'
import { Button } from '../../components/ui'
import { BUY_GALLERY, LEDGER, BuyProviders, WithDownloads, buyPhoto, gallery, photos, visitorWith } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/SizePrompt.md?raw'

/**
 * SizePrompt with the props GalleryPage passes (`dl.rules.sizes`, `dl`, the gallery's photos).
 * Story-only args: `galleryId` (saved purchases), `clientKey` (download ledger), `rules` (visitor's
 * download settings, see `visitorWith`), `onePaidFile` (only the original resolution is sold).
 */
function Demo({ mode, size, remember, termsAgreed, galleryId, clientKey, rules, onePaidFile, offer, onBuy, onBuyGallery, onDone }) {
  const key = JSON.stringify(rules ?? null)
  const visitor = useMemo(() => (rules ? visitorWith(rules) : undefined), [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <BuyProviders galleryId={galleryId} visitor={visitor}>
      <WithDownloads clientKey={clientKey}>
        {(dl) => <Prompt {...{ dl, mode, size, remember, termsAgreed, onePaidFile, offer, onBuy, onBuyGallery, onDone }} />}
      </WithDownloads>
    </BuyProviders>
  )
}

function Prompt({ dl, mode, size, remember, termsAgreed, onePaidFile, offer, onBuy, onBuyGallery, onDone }) {
  const [prompt, setPrompt] = useState({ mode, photo: buyPhoto, size, remember })
  const close = () => setPrompt(null)
  // One paid file: Web size plus the original resolution only (no High res step).
  const sizes = onePaidFile && dl.rules.paid ? dl.rules.sizes.filter((z) => !dl.isPaid(z.id) || z.id === dl.rules.paid.full) : dl.rules.sizes
  return (
    <>
      <div className="relative h-screen w-full overflow-hidden">
        <img src={buyPhoto.src} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="fixed left-4 top-4">
          <Button size="xl" variant="light" onClick={() => setPrompt({ mode, photo: buyPhoto, size, remember })}>
            {mode === 'change' ? 'Change size' : 'Download'}
          </Button>
        </div>
      </div>
      <SizePrompt
        prompt={prompt}
        sizes={sizes}
        dl={dl}
        photographer={gallery.photographer}
        termsAgreed={termsAgreed}
        galleryPhotos={photos}
        onBuy={(...a) => { onBuy?.(...a); close() }}
        onBuyGallery={offer ? (...a) => { onBuyGallery?.(...a); close() } : undefined}
        onClose={close}
        onDone={(...a) => { onDone?.(...a); close() }}
      />
    </>
  )
}

const body = (canvas) => within(canvas.ownerDocument.body)
/** Opens the High res step (several paid files share one card): only reachable by tapping it. */
const openHighRes = async ({ canvasElement }) => {
  await userEvent.click(await body(canvasElement).findByRole('radio', { name: /High res/ }))
}

export default {
  title: 'Gallery/SizePrompt',
  component: SizePrompt,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  args: {
    mode: 'download',
    termsAgreed: true,
    remember: false,
    offer: true,
    onePaidFile: false,
    galleryId: BUY_GALLERY.none,
    clientKey: LEDGER.fresh.key,
    onBuy: fn(),
    onBuyGallery: fn(),
    onDone: fn(),
    onClose: fn(),
  },
  argTypes: {
    mode: { control: 'inline-radio', options: ['download', 'change'], description: 'Story only: prompt.mode' },
    remember: { control: 'boolean', description: 'Story only: prompt.remember' },
    offer: { control: 'boolean', description: 'Story only: passes onBuyGallery (the whole-gallery offer)' },
    onePaidFile: { control: 'boolean', description: 'Story only: sell only the original resolution' },
    galleryId: { control: false }, clientKey: { control: false }, rules: { control: false }, size: { control: false },
    prompt: { control: false }, sizes: { control: false }, dl: { control: false }, galleryPhotos: { control: false }, photographer: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

// ── Download photo ───────────────────────────────────────────────────────────

export const FreeSizes = {
  name: 'Download photo, High res free',
  args: { rules: { highFree: true } },
}

export const Paid = { name: 'Download photo, High res sold' }

export const PaidPicked = {
  name: 'Download photo, buy for $15',
  args: { size: 'file:original' },
}

export const HighResStep = {
  name: 'High res step',
  play: openHighRes,
}

export const HighResStepSmaller = {
  name: 'High res step, smaller file',
  args: { size: 'file:px2800' },
  play: openHighRes,
}

export const OnePaidFile = {
  name: 'One paid file, order summary',
  args: { onePaidFile: true, size: 'file:original' },
}

export const Owned = {
  name: 'Download photo, yours',
  args: { galleryId: BUY_GALLERY.photo },
}

export const OwnedHighResStep = {
  name: 'High res step, yours',
  args: { galleryId: BUY_GALLERY.photo },
  play: openHighRes,
}

export const WithLimit = {
  name: 'Download limit',
  args: { rules: { limit: 10 }, clientKey: LEDGER.used.key },
}

export const DownloadedBefore = {
  name: 'Download limit, downloaded before',
  args: { rules: { limit: 10 }, clientKey: LEDGER.again.key },
}

export const OutOfDownloads = {
  name: 'Out of free downloads',
  args: { rules: { limit: 3 }, clientKey: LEDGER.out.key },
}

export const PersonalUse = {
  name: 'Personal use to agree',
  args: { rules: { highFree: true, personalUse: true }, termsAgreed: false },
}

export const PersonalUseAgreed = {
  name: 'Personal use, ticked',
  args: { rules: { highFree: true, personalUse: true }, termsAgreed: false },
  play: async ({ canvasElement }) => {
    await userEvent.click(await body(canvasElement).findByRole('checkbox', { name: /personal, non-commercial/ }))
  },
}

export const Remembered = {
  name: 'Remember my choice ticked',
  args: { rules: { highFree: true }, remember: true },
}

// ── Download size ────────────────────────────────────────────────────────────

export const ChangeFree = {
  name: 'Download size, High res free',
  args: { mode: 'change', size: 'web', rules: { highFree: true } },
}

export const ChangePaid = {
  name: 'Download size, High res sold',
  args: { mode: 'change', size: 'web' },
}

export const ChangeAlsoDownload = {
  name: 'Download size, also download',
  args: { mode: 'change', size: 'web', rules: { limit: 10 }, clientKey: LEDGER.used.key },
  play: async ({ canvasElement }) => {
    await userEvent.click(await body(canvasElement).findByRole('checkbox', { name: /Also download this photo again/ }))
  },
}

export const ChangeHighResStep = {
  name: 'Download size, High res step',
  args: { mode: 'change', size: 'web' },
  play: openHighRes,
}

// ── Phone: a bottom sheet ────────────────────────────────────────────────────

const phone = { globals: { viewport: { value: 'phone' } } }

export const PhoneDownload = { ...phone, name: 'Phone, download photo' }

export const PhoneHighResStep = { ...phone, name: 'Phone, High res step', play: openHighRes }

export const PhoneLimit = { ...phone, name: 'Phone, download limit', args: { rules: { limit: 10 }, clientKey: LEDGER.used.key } }

export const PhoneChange = { ...phone, name: 'Phone, download size', args: { mode: 'change', size: 'web' } }
