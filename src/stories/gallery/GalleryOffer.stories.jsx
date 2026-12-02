import { fn } from 'storybook/test'
import { GalleryOffer } from '../../gallery/components/BuyDownloads'
import { BuyProviders, WithDownloads, buyPhoto, discountedQuote, photos } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/GalleryOffer.md?raw'

/** The real quote for one photo in paid size `sizeId`, as SizePrompt passes it, under a size card. */
function Demo({ sizeId, discount, onPick }) {
  return (
    <BuyProviders>
      <WithDownloads>
        {(dl) => (
          <div className="w-full max-w-[360px]">
            <div className="rounded-xl border border-type-0 bg-surface-2 px-3.5 py-3">
              <p className="text-14-m text-type-0">{buyPhoto.name}</p>
              <p className="text-12-r text-type-2">The size card the offer sits under</p>
            </div>
            <GalleryOffer quote={discountedQuote(dl.quote([buyPhoto], photos, sizeId), discount)} galleryCount={photos.length} onPick={onPick} />
          </div>
        )}
      </WithDownloads>
    </BuyProviders>
  )
}

export default {
  title: 'Gallery/GalleryOffer',
  component: GalleryOffer,
  parameters: specDocs(spec),
  args: { sizeId: 'file:original', discount: 0, onPick: fn() },
  argTypes: {
    sizeId: { control: 'inline-radio', options: ['file:original', 'file:px3600', 'file:px2800'], description: 'Story only: the paid size quoted' },
    discount: { control: { type: 'range', min: 0, max: 0.4, step: 0.05 }, description: 'Story only: Whole Gallery Download sale' },
    quote: { control: false }, galleryCount: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

export const Default = { name: 'Original resolution' }

export const SmallerFile = { name: 'Smaller file', args: { sizeId: 'file:px2800' } }

export const Discounted = { name: 'Discounted', args: { discount: 0.25 } }

export const Phone = {
  name: 'Phone',
  args: { sizeId: 'file:px3600', discount: 0.2 },
  globals: { viewport: { value: 'phone' } },
}
