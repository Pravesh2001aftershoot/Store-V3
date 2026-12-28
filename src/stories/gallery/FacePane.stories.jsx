import { useState } from 'react'
import { within, userEvent, fn } from 'storybook/test'
import FacePane from '../../gallery/components/FacePane'
import { Button } from '../../components/ui'
import { photos } from '../../data/gallery'
import { GalleryBackdrop, apartPair, cameraBlocked, cameraWaiting, selfieFile, togetherPair } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/FacePane.md?raw'

/** As GalleryPage renders it: the whole browsable gallery for counts, the applied filter, Apply closes. */
function Demo({ filter, onApply, search, faces }) {
  const [open, setOpen] = useState(true)
  return (
    <>
      <GalleryBackdrop />
      {!open && (
        <Button size="xl" onClick={() => setOpen(true)} className="fixed left-4 top-4 z-10">
          {search ? 'Search' : 'Find people'}
        </Button>
      )}
      <FacePane
        open={open}
        onClose={() => setOpen(false)}
        photos={photos}
        filter={filter}
        onApply={(ids, mode, q) => { onApply(ids, mode, q); setOpen(false) }}
        search={search}
        faces={faces}
      />
    </>
  )
}

// There's no real camera in Storybook: the scan stories stub getUserMedia (fixtures.jsx). The live
// camera state is in Gallery/ScanStep; here the scan is refused, then a selfie is uploaded.
export default {
  title: 'Gallery/FacePane',
  component: FacePane,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  args: { filter: { ids: [], mode: 'any' }, onApply: fn(), search: false, faces: true },
  argTypes: {
    filter: { control: 'object', description: 'The applied filter `{ ids, mode: any | all, q? }`; the picker opens with it chosen' },
    search: { control: 'boolean', description: 'Adds the search field (the gallery’s Search pane)' },
    faces: { control: 'boolean', description: 'Shows the people part (face search on)' },
    open: { control: false }, onClose: { control: false }, photos: { control: false }, onApply: { control: false },
  },
  beforeEach: cameraBlocked,
  render: (args) => <Demo key={JSON.stringify(args.filter)} {...args} />,
}

const page = (canvasElement) => within(canvasElement.ownerDocument.body)
const toScan = async ({ canvasElement }) => {
  const body = page(canvasElement)
  await userEvent.click(await body.findByRole('button', { name: 'Scan your face' }))
  return body
}
const toScanning = async (ctx) => {
  const body = await toScan(ctx)
  await body.findByRole('button', { name: /Upload a selfie/ })
  await userEvent.upload(ctx.canvasElement.ownerDocument.body.querySelector('input[type="file"]'), await selfieFile())
  return body
}
const toMatch = async (ctx) => {
  const body = await toScanning(ctx)
  await body.findByText('Yes, show my photos', {}, { timeout: 6000 })
  return body
}

// ── Picker ──────────────────────────────────────────────────────────────────

export const NoneChosen = { name: 'Picker, none chosen' }
export const SomeChosen = { name: 'Picker, some chosen', args: { filter: { ids: togetherPair, mode: 'any' } } }
export const AllTogether = { name: 'Picker, all together', args: { filter: { ids: togetherPair, mode: 'all' } } }
export const NoPhotosTogether = { name: 'Picker, no photos together', args: { filter: { ids: apartPair, mode: 'all' } } }

export const FindYourself = {
  name: 'Find yourself link (hover)',
  play: async ({ canvasElement }) => {
    await userEvent.hover(await page(canvasElement).findByRole('button', { name: 'Scan your face' }))
  },
}

// ── Search (the gallery's Search pane: `search`) ────────────────────────────

// The pane opens with `filter.q` in the field, as when a search is already applied.
const withQuery = (q) => ({ search: true, filter: { ids: [], mode: 'any', q } })
export const SearchEmpty = { name: 'Search, empty (Try chips)', args: { search: true } }
export const SearchTyped = { name: 'Search, typed in Spanish', args: withQuery('novia con flores') }
export const SearchOtherScript = { name: 'Search, typed in Japanese and Hindi', args: withQuery('花嫁 फूल') }
export const SearchSkipped = { name: 'Search, a word it doesn’t know', args: withQuery('flowers zzz') }
export const SearchUnknown = { name: 'Search, nothing matches', args: withQuery('zzz') }
export const SearchWithPeople = { name: 'Search, words and people', args: { search: true, filter: { ids: togetherPair, mode: 'any', q: 'flowers' } } }
export const SearchNoFaces = { name: 'Search, face search off', args: { search: true, faces: false } }

// ── Scan and match ──────────────────────────────────────────────────────────

export const ScanWaiting = { name: 'Scan, waiting for the camera', beforeEach: cameraWaiting, play: toScan }
export const ScanBlocked = { name: 'Scan, camera blocked', play: toScan }
export const ScanScanning = { name: 'Scan, scanning (selfie upload)', play: toScanning }
export const Match = { name: 'Match (after a selfie upload)', play: toMatch }

export const NotMe = {
  name: 'After “That’s not me”',
  play: async (ctx) => {
    const body = await toMatch(ctx)
    await userEvent.click(body.getByRole('button', { name: 'That’s not me' }))
  },
}

// ── Phone: the pane fills the screen ────────────────────────────────────────

const phone = { globals: { viewport: { value: 'phone' } } }
export const PhoneNoneChosen = { name: 'Phone, picker', ...phone }
export const PhoneSearch = { name: 'Phone, search', args: withQuery('flowers'), ...phone }
export const PhoneSomeChosen = { name: 'Phone, some chosen', args: SomeChosen.args, ...phone }
export const PhoneScanBlocked = { name: 'Phone, camera blocked', play: toScan, ...phone }
export const PhoneMatch = { name: 'Phone, match (after a selfie upload)', play: toMatch, ...phone }
