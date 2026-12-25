import { useEffect, useLayoutEffect, useState } from 'react'
import { within, userEvent } from 'storybook/test'
import QuickBuy from '../../gallery/components/QuickBuy'
import { Button } from '../../components/ui'
import { useStore } from '../../state/store'
import { addOrderToCart } from '../../gallery/lib/downloads'
import { registerPhoto } from '../../data/gallery'
import { useStoreConfig } from '../../data/storeConfig'
import { BUY_GALLERY, BuyProviders, WithDownloads, buyPhoto, photos } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/QuickBuy.md?raw'

/** A gallery photo behind the panel, as in the gallery. */
const Backdrop = ({ onOpen }) => (
  <div className="relative h-screen w-full overflow-hidden bg-surface-0">
    <div className="grid grid-cols-3 gap-1 p-1">
      {photos.slice(0, 9).map((p) => <img key={p.id} src={p.thumb} alt="" className="aspect-square w-full object-cover" />)}
    </div>
    <div className="fixed left-4 top-4">
      <Button size="xl" onClick={onOpen}>Buy</Button>
    </div>
  </div>
)

/** QuickBuy with the props GalleryPage passes: `digital` from useDownloads when the gallery's store shows Digital Download (`rules.sellsFiles`). */
function Demo({ photo = buyPhoto, startProduct, startVariant, sellsFiles = true }) {
  const [open, setOpen] = useState(true)
  return (
    <WithDownloads>
      {(dl) => (
        <>
          <Backdrop onOpen={() => setOpen(true)} />
          <QuickBuy
            photo={open ? photo : null}
            startProduct={startProduct}
            startVariant={startVariant}
            digital={sellsFiles && dl.rules.sellsFiles ? { owns: dl.owns, ownsAll: dl.ownsAll, ownsGallery: dl.ownsGallery } : null}
            onClose={() => setOpen(false)}
          />
        </>
      )}
    </WithDownloads>
  )
}

/**
 * Sets the catalog's Quick buy switch (Store → catalog → Products) before the panel mounts, since the
 * panel reads its menu once when it opens. `off`: the panel lists every single-photo product. Every story
 * sets it, so one story's value never leaks into the next.
 */
function QuickBuyMode({ off = false, children }) {
  const { setQuickBuyOff } = useStoreConfig()
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => {
    setQuickBuyOff(off)
    setReady(true)
  }, [off, setQuickBuyOff])
  return ready ? children : null
}

/** Puts this photo's file in the cart first (the real addOrderToCart), so Details opens on "In cart". */
function InCartDemo({ photo, version }) {
  const store = useStore()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    addOrderToCart(store, { whole: false, photos: [photo], version })
    setReady(true)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return ready ? <Demo photo={photo} startProduct="digital-download" startVariant={{ size: version }} /> : null
}

const body = (canvas) => within(canvas.ownerDocument.body)

export default {
  title: 'Gallery/QuickBuy',
  component: QuickBuy,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  argTypes: {
    photo: { control: false }, onClose: { control: false }, digital: { control: false },
    startProduct: { control: false }, startVariant: { control: false },
    quickBuyOff: { control: 'boolean', description: 'The catalog’s Quick buy switch is off: the panel lists every single-photo product, in every category.' },
  },
  render: (args) => (
    <BuyProviders galleryId={args.galleryId}>
      <QuickBuyMode key={String(!!args.quickBuyOff)} off={!!args.quickBuyOff}>
        <Demo startProduct={args.startProduct} startVariant={args.startVariant} sellsFiles={args.sellsFiles} />
      </QuickBuyMode>
    </BuyProviders>
  ),
  args: { galleryId: BUY_GALLERY.none, sellsFiles: true, quickBuyOff: false },
}

// ── Product step ─────────────────────────────────────────────────────────────

export const ProductStep = { name: 'Product step' }

export const ProductFiles = {
  name: 'Product step, files',
  play: async ({ canvasElement }) => {
    await userEvent.click(await body(canvasElement).findByRole('tab', { name: 'Digital Downloads' }))
  },
}

export const ProductOwned = {
  name: 'Product step, file yours',
  args: { galleryId: BUY_GALLERY.photo },
  play: ProductFiles.play,
}

export const ProductNoFiles = {
  name: 'Product step, files not sold',
  args: { sellsFiles: false },
}

/** The catalog's Quick buy is off: every category with a one-photo product (Desk & Gifts joins), still one photo. */
export const ProductQuickBuyOff = {
  name: 'Product step, quick buy off',
  args: { quickBuyOff: true },
  play: async ({ canvasElement }) => {
    await userEvent.click(await body(canvasElement).findByRole('tab', { name: 'Desk & Gifts' }))
  },
}

/**
 * The end of the Product step: "Save with a package" (up to 3 package rows, name and price in 16-SB, each opening its
 * package page; See all → /packages) and the "Shop the full print store" card. The header's Full store button is
 * on every Product step story. Scrolls the panel to the bottom.
 */
export const ProductPackages = {
  name: 'Product step, packages and full store',
  play: async ({ canvasElement }) => {
    const heading = await body(canvasElement).findByText('Save with a package')
    heading.closest('[role="dialog"]')?.querySelector('.overflow-y-auto')?.scrollTo({ top: 99999 })
  },
}

// ── Print flow ───────────────────────────────────────────────────────────────

// The second step bar is named after the product's option groups: Framed print (4 groups) reads "Size & more".
export const Options = {
  name: 'Options',
  args: { startProduct: 'framed-print' },
}

// Desk frame has two groups (Size, Frame), so the step bar reads "Size & frame".
export const OptionsTwoGroups = {
  name: 'Options, two option groups',
  args: { startProduct: 'desk-frame' },
}

export const Crop = {
  name: 'Crop',
  args: { startProduct: 'framed-print' },
  play: async ({ canvasElement }) => {
    await userEvent.click(await body(canvasElement).findByRole('button', { name: /Continue/ }))
  },
}

export const CropLowResolution = {
  name: 'Crop, low resolution',
  args: { startProduct: 'framed-print' },
  play: async ({ canvasElement }) => {
    const b = body(canvasElement)
    await userEvent.click(await b.findByRole('button', { name: /Continue/ }))
    const zoomIn = await b.findByRole('button', { name: 'Zoom in' })
    for (let i = 0; i < 20; i++) await userEvent.click(zoomIn)
  },
}

export const AddedPrint = {
  name: 'Added to cart, print',
  args: { startProduct: 'framed-print' },
  play: async ({ canvasElement }) => {
    const b = body(canvasElement)
    await userEvent.click(await b.findByRole('button', { name: /Continue/ }))
    await userEvent.click(await b.findByRole('button', { name: /Add to cart/ }))
  },
}

// ── File flow ────────────────────────────────────────────────────────────────

export const FileDetails = {
  name: 'File details',
  args: { startProduct: 'digital-download' },
}

export const FileSmallerVersion = {
  name: 'File details, smaller version',
  args: { startProduct: 'digital-download', startVariant: { size: 'px3600' } },
}

export const FileOwned = {
  name: 'File details, yours',
  args: { startProduct: 'digital-download', galleryId: BUY_GALLERY.photo },
}

export const FileInCart = {
  name: 'File details, in cart',
  render: () => (
    <BuyProviders>
      <QuickBuyMode>
        <InCartDemo photo={registerPhoto(photos[6])} version="px2800" />
      </QuickBuyMode>
    </BuyProviders>
  ),
}

export const WholeGallery = {
  name: 'Whole gallery',
  args: { startProduct: 'digital-gallery' },
}

export const WholeGalleryOwned = {
  name: 'Whole gallery, yours',
  args: { startProduct: 'digital-gallery', galleryId: BUY_GALLERY.all },
}

// ── Phone: the panel fills the screen ────────────────────────────────────────

const phone = { globals: { viewport: { value: 'phone' } } }

export const PhoneProduct = { ...phone, name: 'Phone, product step' }

export const PhonePackages = { ...phone, name: 'Phone, packages and full store', play: ProductPackages.play }

export const PhoneQuickBuyOff = { ...phone, name: 'Phone, quick buy off', args: { quickBuyOff: true }, play: ProductQuickBuyOff.play }

export const PhoneOptions = { ...phone, name: 'Phone, options', args: { startProduct: 'framed-print' } }

export const PhoneCrop = { ...phone, name: 'Phone, crop', args: { startProduct: 'framed-print' }, play: Crop.play }

export const PhoneFileDetails = { ...phone, name: 'Phone, file details', args: { startProduct: 'digital-download' } }

export const PhoneAdded = { ...phone, name: 'Phone, added to cart', args: { startProduct: 'framed-print' }, play: AddedPrint.play }
