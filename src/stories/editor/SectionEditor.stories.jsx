import { useState } from 'react'
import SectionEditor from '../../gallery/templates/set-header/SectionEditor'
import SectionHeader from '../../gallery/templates/set-header/SectionHeader'
import { TEMPLATES } from '../../gallery/templates/set-header/config'
import { ALL_TEMPLATES } from '../../gallery/templates/cover/config'
import { openTab, ordered, sections, select, useSeededHeadings, withStoryGallery } from '../templates/fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/SectionEditor.md?raw'

/**
 * Wired the way GalleryPage does it: the grid's headings behind (each pencil opens the editor for its
 * collection), and the editor with its own preview stage on top. Open by default on the first
 * collection. Settings are seeded through `useSectionConfig` (and the cover through `useCoverConfig`)
 * in this story's own gallery.
 */
function Demo({ template, perSet, matchCover, coverTemplate }) {
  const [headings, cover, ready] = useSeededHeadings({ template, perSet, matchCover }, { template: coverTemplate })
  const [collection, setCollection] = useState(sections[0]?.title)
  const [open, setOpen] = useState(true)
  if (!ready) return null

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-[1800px] px-4 pb-8 md:px-8">
        {sections.map((s, i) => (
          <section key={s.title}>
            <SectionHeader
              style={headings.styleFor(s.title)}
              words={headings.words(s.title, s.end - s.start)}
              index={i}
              onEdit={() => { setCollection(s.title); setOpen(true) }}
            />
            <div className="grid grid-cols-3 gap-2">
              {ordered.slice(s.start, Math.min(s.end, s.start + 3)).map((p) => (
                <div key={p.id} className="aspect-[4/5] overflow-hidden bg-surface-2">
                  <img src={p.thumb} alt="" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <SectionEditor
        open={open}
        onClose={() => setOpen(false)}
        collection={collection}
        onCollection={setCollection}
        sections={sections}
        headings={headings}
        photos={ordered}
        cover={cover.config}
      />
    </div>
  )
}

export default {
  title: 'Gallery editor/SectionEditor',
  component: SectionEditor,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  decorators: [withStoryGallery],
  args: { template: 'classic', perSet: false, matchCover: true, coverTemplate: 'full-bleed' },
  argTypes: {
    template: select(TEMPLATES, 'Story only: seeds the saved heading template'),
    perSet: { control: 'boolean', description: 'Story only: seeds "Different layout for each set"' },
    matchCover: { control: 'boolean', description: 'Story only: seeds "Match the cover’s title"' },
    coverTemplate: { ...select(ALL_TEMPLATES, 'Story only: the cover template the headings can match'), table: { category: 'Cover' } },
    open: { control: false }, onClose: { control: false }, collection: { control: false }, onCollection: { control: false },
    sections: { control: false }, headings: { control: false }, photos: { control: false }, inline: { control: false }, cover: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

// ── Templates tab ──
export const Templates = { name: 'Templates tab' }
export const TemplatesPerSet = { name: 'Templates tab, layout per set (picker)', args: { perSet: true } }
export const TemplatesOwnType = { name: 'Templates tab, own type (not matching cover)', args: { matchCover: false, template: 'split' } }
export const TemplatesComposedCover = { name: 'Templates tab, matching a framed cover', args: { coverTemplate: 'framed', template: 'centered' } }

// ── Text tab ──
export const Text = { name: 'Text tab', play: openTab('Text') }
export const TextOwnType = { name: 'Text tab, own type (fonts unlocked)', args: { matchCover: false }, play: openTab('Text') }
export const TextPerSet = { name: 'Text tab, layout per set', args: { perSet: true, template: 'numbered' }, play: openTab('Text') }

// ── Phone and tablet ──
export const Tablet = { name: 'Tablet', globals: { viewport: { value: 'tablet' } } }
export const Phone = { name: 'Phone (sheet)', globals: { viewport: { value: 'phone' } } }
export const PhoneText = { name: 'Phone, text tab', args: { matchCover: false }, globals: { viewport: { value: 'phone' } }, play: openTab('Text') }
