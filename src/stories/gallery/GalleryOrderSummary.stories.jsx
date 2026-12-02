import { OrderSummary } from '../../gallery/components/BuyDownloads'
import { BUY_GALLERY, BuyProviders, WithDownloads, discountedQuote, photos } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/OrderSummary.md?raw'

/**
 * The real quote for the first `count` photos in paid size `sizeId`, against the whole gallery, as
 * SizePrompt and the Download pane build it. Every story's quote has a `note` (from the catalog's file
 * versions); `OrderSummary` calls `quote.note.toLowerCase()` and would throw without one.
 */
function Demo({ count, sizeId, galleryId, discount, compact }) {
  return (
    <BuyProviders galleryId={galleryId}>
      <WithDownloads>
        {(dl) => (
          <div className="w-full max-w-[360px]">
            <OrderSummary quote={discountedQuote(dl.quote(photos.slice(0, count), photos, sizeId), discount)} galleryCount={photos.length} compact={compact} />
          </div>
        )}
      </WithDownloads>
    </BuyProviders>
  )
}

export default {
  title: 'Gallery/OrderSummary (gallery)',
  component: OrderSummary,
  parameters: specDocs(spec),
  args: { count: 1, sizeId: 'file:original', galleryId: BUY_GALLERY.none, discount: 0, compact: false },
  argTypes: {
    count: { control: { type: 'number', min: 1, max: 40 }, description: 'Story only: photos in the order' },
    sizeId: { control: 'inline-radio', options: ['file:original', 'file:px3600', 'file:px2800'], description: 'Story only: the paid size quoted' },
    discount: { control: { type: 'range', min: 0, max: 0.4, step: 0.05 }, description: 'Story only: Whole Gallery Download sale' },
    galleryId: { control: false }, quote: { control: false }, galleryCount: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

export const OnePhoto = { name: 'One photo' }

export const PerPhoto = { name: 'Per photo', args: { count: 3 } }

export const SmallerFile = { name: 'Per photo, smaller file', args: { count: 3, sizeId: 'file:px3600' } }

export const PartlyOwned = { name: 'Per photo, some yours', args: { count: 4, galleryId: BUY_GALLERY.some } }

export const WholeGallery = { name: 'Whole gallery', args: { count: 20 } }

export const WholeDiscounted = { name: 'Whole gallery, discounted', args: { count: 20, discount: 0.25 } }

export const AlreadyYours = { name: 'Already yours', args: { count: 3, galleryId: BUY_GALLERY.all } }

export const Compact = { name: 'Compact', args: { count: 3, compact: true } }

export const Phone = {
  name: 'Phone',
  args: { count: 20, discount: 0.25 },
  globals: { viewport: { value: 'phone' } },
}
