import FooterSection from '../../gallery/templates/footer/FooterSection'
import { SURFACES, TEMPLATES } from '../../gallery/templates/footer/config'
import { clickPlay, coverPhoto, gallery, photos, select, useSeededFooter, withStoryGallery } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/templates/FooterSection.md?raw'

/**
 * FooterSection reads its own settings (`useFooterConfig`, per gallery). They're seeded here through
 * the same hook, in this story's own gallery, before the section draws.
 */
function Demo({ template, surface, editable }) {
  const [, ready] = useSeededFooter({ template, layout: { surface } })
  if (!ready) return null
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* The footer ends the page, under the grid. */}
      <div className="grid flex-1 grid-cols-3 gap-2 p-4 opacity-60">
        {photos.slice(0, 6).map((p) => (
          <div key={p.id} className="aspect-[4/5] overflow-hidden bg-surface-2">
            <img src={p.thumb} alt="" className="h-full w-full object-cover" />
          </div>
        ))}
      </div>
      <FooterSection editable={editable} gallery={gallery} coverPhoto={coverPhoto} photos={photos} onGallery={() => {}} />
    </div>
  )
}

/** Opens the editor the way a photographer does: "Edit footer". */
const openEditor = clickPlay('button[aria-label="Edit footer"]')

export default {
  title: 'Gallery templates/FooterSection',
  component: FooterSection,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  decorators: [withStoryGallery],
  args: { template: 'simple', surface: 'white', editable: true },
  argTypes: {
    template: select(TEMPLATES, 'Story only: seeds the saved footer settings with this template'),
    surface: select(SURFACES, 'Story only: seeds the background'),
    editable: { control: 'boolean', description: 'false hides "Edit footer" (dashboard preview)' },
    gallery: { control: false }, coverPhoto: { control: false }, photos: { control: false }, onGallery: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

export const Closed = { name: 'Closed (with Edit footer)' }
export const NotEditable = { name: 'Not editable (dashboard preview)', args: { editable: false } }
export const Open = { name: 'Editor open', args: { template: 'statement' }, play: openEditor }
export const OpenDark = { name: 'Editor open, dark card', args: { template: 'card', surface: 'dark' }, play: openEditor }
export const OpenTablet = { name: 'Editor open, tablet', args: { template: 'grid' }, globals: { viewport: { value: 'tablet' } }, play: openEditor }
export const OpenPhone = { name: 'Editor open, phone (sheet)', args: { template: 'talk' }, globals: { viewport: { value: 'phone' } }, play: openEditor }
export const Phone = { name: 'Closed, phone', args: { template: 'wordmark' }, globals: { viewport: { value: 'phone' } } }
