import CoverSection from '../../gallery/templates/cover/CoverSection'
import { ALL_TEMPLATES } from '../../gallery/templates/cover/config'
import { clickPlay, collections, coverPhoto, gallery, photos, select, useSeededCover, withStoryGallery } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/templates/CoverSection.md?raw'

/**
 * As GalleryPage renders it: the cover settings (`useCoverConfig`) live outside the section and are
 * passed in. They're seeded here from the template control, in this story's own gallery.
 */
function Demo({ template, editable }) {
  const [cover, , ready] = useSeededCover({ template })
  if (!ready) return null
  return (
    <CoverSection
      editable={editable}
      gallery={gallery}
      cover={cover}
      photo={coverPhoto}
      photos={photos}
      collections={collections}
      onEnter={() => {}}
    />
  )
}

/** Opens the editor the way a photographer does: "Edit cover". */
const openEditor = clickPlay('button[aria-label="Edit cover"]')

export default {
  title: 'Gallery templates/CoverSection',
  component: CoverSection,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  decorators: [withStoryGallery],
  args: { template: 'full-bleed', editable: true },
  argTypes: {
    template: select(ALL_TEMPLATES, 'Story only: seeds the saved cover settings with this template'),
    editable: { control: 'boolean', description: 'false hides "Edit cover" (dashboard preview)' },
    gallery: { control: false }, cover: { control: false }, photo: { control: false }, photos: { control: false },
    collections: { control: false }, onEnter: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

export const Closed = { name: 'Closed (viewing, with Edit cover)' }
export const NotEditable = { name: 'Not editable (dashboard preview)', args: { editable: false } }
export const Open = { name: 'Editor open', play: openEditor }
export const OpenComposed = { name: 'Editor open, framed cover', args: { template: 'framed' }, play: openEditor }
export const OpenTablet = { name: 'Editor open, tablet', globals: { viewport: { value: 'tablet' } }, play: openEditor }
export const OpenPhone = { name: 'Editor open, phone (sheet)', globals: { viewport: { value: 'phone' } }, play: openEditor }
export const Phone = { name: 'Closed, phone', globals: { viewport: { value: 'phone' } } }
