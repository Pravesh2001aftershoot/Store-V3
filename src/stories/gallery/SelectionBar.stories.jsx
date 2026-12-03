import { useState } from 'react'
import { within } from 'storybook/test'
import SelectionBar from '../../gallery/components/SelectionBar'
import Toaster from '../../gallery/components/Toaster'
import { MAX_SETS, notify } from '../../gallery/lib/actions'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/SelectionBar.md?raw'
import { overlayParameters, pagePhotos, withGallery } from './fixtures'

const TOTAL = pagePhotos.length

/** A page of photos behind the tray, so it reads as it does over the grid. Click a photo to add or drop it. */
const Backdrop = ({ onToggle }) => (
  <div className="grid min-h-screen grid-cols-2 content-start gap-1 bg-background p-1 pb-64 sm:grid-cols-3 lg:grid-cols-4">
    {pagePhotos.slice(0, 16).map((p) => (
      <img key={p.id} src={p.thumb} alt="" loading="lazy" onClick={() => onToggle(p.id)} className="aspect-[4/5] w-full cursor-pointer object-cover" />
    ))}
  </div>
)

const plural = (n) => `${n} photo${n === 1 ? '' : 's'}`

/**
 * The bar with GalleryPage's state: how many are selected, whether they're all favourites and how many
 * sets exist. `actions: false` leaves out every bulk action the photographer can turn off.
 */
function Demo({ count: start = 3, allFavorite: fav0 = false, setCount: sets0 = 0, actions = true }) {
  const [open, setOpen] = useState(true)
  const [ids, setIds] = useState(() => pagePhotos.slice(0, start).map((p) => p.id))
  const photos = pagePhotos.filter((p) => ids.includes(p.id))
  const count = photos.length
  const [allFavorite, setAllFavorite] = useState(fav0)
  const [setCount_, setSetCount] = useState(sets0)
  return (
    <>
      <Backdrop onToggle={(id) => setIds((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))} />
      {!open && (
        <button onClick={() => setOpen(true)} className="fixed left-4 top-4 rounded-full bg-primary px-4 py-2 text-14-m text-primary-foreground">
          Select photos
        </button>
      )}
      <SelectionBar
        open={open}
        photos={photos}
        total={TOTAL}
        allFavorite={allFavorite}
        setCount={setCount_}
        onSelectAll={() => setIds(pagePhotos.map((p) => p.id))}
        onSelectNone={() => setIds([])}
        onDeselect={(id) => setIds((s) => s.filter((x) => x !== id))}
        onShare={actions ? () => notify(`${count} links copied to clipboard`) : undefined}
        onFavorite={actions ? () => { notify(allFavorite ? `Removed ${plural(count)} from favourites` : `Added ${plural(count)} to favourites`); setAllFavorite((f) => !f) } : undefined}
        onHide={actions ? () => notify(`Hid ${plural(count)} — find them under Hidden`) : undefined}
        onDownload={actions ? () => notify(`Download ${plural(count)}`) : undefined}
        onCreateSet={(name) => { setSetCount((n) => n + 1); notify(`Created “${name}” with ${plural(count)}`) }}
        onSetLimit={() => notify(`You can keep up to ${MAX_SETS} sets — delete one to make another`)}
        onExit={() => { setOpen(false); setIds([]) }}
      />
      <Toaster raised={open ? 'tray' : false} />
    </>
  )
}

export default {
  title: 'Gallery/SelectionBar',
  component: SelectionBar,
  decorators: [withGallery],
  parameters: { ...specDocs(spec), ...overlayParameters(specDocs(spec).docs) },
  args: { count: 3, allFavorite: false, setCount: 0 },
  argTypes: {
    count: { control: { type: 'number', min: 0, max: TOTAL } },
    allFavorite: { control: 'boolean' },
    setCount: { control: { type: 'number', min: 0, max: MAX_SETS } },
    open: { control: false }, photos: { control: false }, total: { control: false }, onDeselect: { control: false }, onSelectAll: { control: false }, onSelectNone: { control: false },
    onShare: { control: false }, onFavorite: { control: false }, onHide: { control: false }, onDownload: { control: false },
    onCreateSet: { control: false }, onSetLimit: { control: false }, onExit: { control: false },
  },
  render: (args) => <Demo key={`${args.count}${args.allFavorite}${args.setCount}`} {...args} />,
}

export const Default = { name: 'Some selected' }

export const Many = { name: 'Many selected (strip scrolls)', args: { count: 12 } }

export const NoneSelected = { name: 'None selected (actions disabled)', args: { count: 0 } }

export const AllSelected = { name: 'All selected (Select none)', args: { count: TOTAL } }

export const AllFavourites = { name: 'All favourites (Unfavourite)', args: { allFavorite: true } }

export const AtSetLimit = { name: 'At the set limit', args: { setCount: MAX_SETS } }

export const AddTo = {
  name: 'Add to menu open',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: /^Add to$/ }))
  },
}

export const Naming = {
  name: 'Naming a new set',
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: /^Add to$/ }))
    await userEvent.click(await within(canvasElement.ownerDocument.body).findByRole('menuitem', { name: /New set/ }))
  },
}

export const FewerActions = {
  name: 'Bulk actions turned off',
  render: (args) => <Demo {...args} actions={false} />,
}

export const Tablet = { name: 'Tablet', globals: { viewport: { value: 'tablet' } } }

export const Phone = { name: 'Phone (actions in the top bar)', globals: { viewport: { value: 'phone' } } }

export const PhoneNaming = {
  name: 'Phone, naming a new set (sheet)',
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'New set' }))
  },
}
