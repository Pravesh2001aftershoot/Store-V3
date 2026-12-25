import { useMemo, useState } from 'react'
import { within, userEvent, fn } from 'storybook/test'
import SizePrompt from '../../gallery/components/SizePrompt'
import { Button } from '../../components/ui'
import { LEDGER, BuyProviders, WithDownloads, buyPhoto, gallery, visitorWith } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/SizePrompt.md?raw'

/**
 * SizePrompt with the props GalleryPage passes (`dl.rules.sizes`, `dl`).
 * Story-only args: `clientKey` (download ledger), `rules` (visitor's download settings, see `visitorWith`).
 */
function Demo({ mode, size, remember, termsAgreed, clientKey, rules, onDone }) {
  const key = JSON.stringify(rules ?? null)
  const visitor = useMemo(() => (rules ? visitorWith(rules) : undefined), [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <BuyProviders visitor={visitor}>
      <WithDownloads clientKey={clientKey}>
        {(dl) => <Prompt {...{ dl, mode, size, remember, termsAgreed, onDone }} />}
      </WithDownloads>
    </BuyProviders>
  )
}

function Prompt({ dl, mode, size, remember, termsAgreed, onDone }) {
  const [prompt, setPrompt] = useState({ mode, photo: buyPhoto, size, remember })
  const close = () => setPrompt(null)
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
        sizes={dl.rules.sizes}
        dl={dl}
        photographer={gallery.photographer}
        termsAgreed={termsAgreed}
        onClose={close}
        onDone={(...a) => { onDone?.(...a); close() }}
      />
    </>
  )
}

const body = (canvas) => within(canvas.ownerDocument.body)

export default {
  title: 'Gallery/SizePrompt',
  component: SizePrompt,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  args: {
    mode: 'download',
    termsAgreed: true,
    remember: false,
    clientKey: LEDGER.fresh.key,
    onDone: fn(),
    onClose: fn(),
  },
  argTypes: {
    mode: { control: 'inline-radio', options: ['download', 'change'], description: 'Story only: prompt.mode' },
    remember: { control: 'boolean', description: 'Story only: prompt.remember' },
    clientKey: { control: false }, rules: { control: false }, size: { control: false },
    prompt: { control: false }, sizes: { control: false }, dl: { control: false }, photographer: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

// ── Download photo ───────────────────────────────────────────────────────────

export const Sizes = { name: 'Download photo' }

export const Resolutions = {
  name: 'Download photo, picked resolutions',
  args: { rules: { webEdge: 1200, highEdge: 3200 } },
}

export const WithLimit = {
  name: 'Download limit',
  args: { rules: { limit: 10 }, clientKey: LEDGER.used.key },
}

export const DownloadedBefore = {
  name: 'Download limit, downloaded before',
  args: { rules: { limit: 10 }, clientKey: LEDGER.again.key },
}

export const PersonalUse = {
  name: 'Personal use to agree',
  args: { rules: { personalUse: true }, termsAgreed: false },
}

export const PersonalUseAgreed = {
  name: 'Personal use, ticked',
  args: { rules: { personalUse: true }, termsAgreed: false },
  play: async ({ canvasElement }) => {
    await userEvent.click(await body(canvasElement).findByRole('checkbox', { name: /personal, non-commercial/ }))
  },
}

export const Remembered = {
  name: 'Remember my choice ticked',
  args: { remember: true },
}

// ── Download size ────────────────────────────────────────────────────────────

export const Change = {
  name: 'Download size',
  args: { mode: 'change', size: 'web' },
}

export const ChangeAlsoDownload = {
  name: 'Download size, also download',
  args: { mode: 'change', size: 'web', rules: { limit: 10 }, clientKey: LEDGER.used.key },
  play: async ({ canvasElement }) => {
    await userEvent.click(await body(canvasElement).findByRole('checkbox', { name: /Also download this photo again/ }))
  },
}

// ── Phone: a bottom sheet ────────────────────────────────────────────────────

const phone = { globals: { viewport: { value: 'phone' } } }

export const PhoneDownload = { ...phone, name: 'Phone, download photo' }

export const PhoneLimit = { ...phone, name: 'Phone, download limit', args: { rules: { limit: 10 }, clientKey: LEDGER.used.key } }

export const PhoneChange = { ...phone, name: 'Phone, download size', args: { mode: 'change', size: 'web' } }
