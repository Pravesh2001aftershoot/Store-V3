import { useState } from 'react'
import Cover from '../../gallery/templates/cover/Cover'
import CoverEditor, { PANE_W, PEEK_H, SHEET_H } from '../../gallery/templates/cover/CoverEditor'
import { ALL_TEMPLATES } from '../../gallery/templates/cover/config'
import { useBreakpoint } from '../../gallery/lib/hooks'
import { collections, gallery, openTab, photos, select, useSeededCover, withStoryGallery } from '../templates/fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/CoverEditor.md?raw'

/**
 * The editor beside its live cover, wired the way CoverSection does it: the cover's frame shrinks to
 * the space beside (tablet / desktop) or above (phone) the editor. Open by default; "Edit cover"
 * reopens it. Settings are seeded through `useCoverConfig` in this story's own gallery.
 */
function Demo({ template, buttons, resettable }) {
  const [cover, media, ready] = useSeededCover({
    template,
    show: buttons ? {} : { primaryCta: false, secondaryCta: false },
  })
  const [editing, setEditing] = useState(true)
  const [peek, setPeek] = useState(false)
  const phone = useBreakpoint() === 'mobile'
  if (!ready) return null

  const inset = !editing ? { left: 0, bottom: 0 } : phone ? { left: 0, bottom: peek ? PEEK_H : SHEET_H } : { left: PANE_W + 16, bottom: 0 }
  return (
    <>
      <Cover
        gallery={gallery}
        photo={media.photo}
        slots={media.slots}
        config={cover.config}
        inset={inset}
        editing={editing}
        onEnter={() => {}}
        onEdit={() => { setPeek(false); setEditing(true) }}
      />
      <CoverEditor
        open={editing}
        onClose={() => setEditing(false)}
        phone={phone}
        peek={peek}
        onPeek={setPeek}
        gallery={gallery}
        photo={media.photo}
        cover={cover}
        media={media}
        photos={photos}
        collections={collections}
        resettable={resettable}
      />
    </>
  )
}

export default {
  title: 'Gallery editor/CoverEditor',
  component: CoverEditor,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  decorators: [withStoryGallery],
  args: { template: 'full-bleed', buttons: true, resettable: true },
  argTypes: {
    template: select(ALL_TEMPLATES, 'Story only: seeds the saved cover with this template'),
    resettable: { control: 'boolean', description: 'Shows "Reset all". The dashboard passes false' },
    buttons: { control: 'boolean', description: 'Story only: false turns both buttons off (Text tab greys out Arrangement and Size)' },
    open: { control: false }, onClose: { control: false }, phone: { control: false }, peek: { control: false }, onPeek: { control: false },
    gallery: { control: false }, photo: { control: false }, cover: { control: false }, media: { control: false },
    photos: { control: false }, collections: { control: false }, inline: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

// ── Tabs ──
export const Templates = { name: 'Templates tab' }
export const Layout = { name: 'Layout tab, full bleed', play: openTab('Layout') }
export const LayoutComposed = { name: 'Layout tab, corner print', args: { template: 'corner-print' }, play: openTab('Layout') }
export const LayoutTriptych = { name: 'Layout tab, triptych', args: { template: 'triptych' }, play: openTab('Layout') }
export const Text = { name: 'Text tab', play: openTab('Text') }
export const TextNoButtons = { name: 'Text tab, buttons off', args: { buttons: false }, play: openTab('Text') }
export const Photo = { name: 'Photo tab', play: openTab('Photo') }
export const PhotoTriptych = { name: 'Photo tab, triptych (3 spots)', args: { template: 'triptych' }, play: openTab('Photo') }
export const PhotoContactSheet = { name: 'Photo tab, contact sheet (5 spots)', args: { template: 'contact-sheet' }, play: openTab('Photo') }

// ── Composed cover ──
export const TemplatesComposed = { name: 'Templates tab, split selected', args: { template: 'split' } }

// ── Phone and tablet ──
export const Tablet = { name: 'Tablet', globals: { viewport: { value: 'tablet' } } }
export const TabletLayout = { name: 'Tablet, layout tab', globals: { viewport: { value: 'tablet' } }, play: openTab('Layout') }
export const Phone = { name: 'Phone (sheet)', globals: { viewport: { value: 'phone' } } }
export const PhoneText = { name: 'Phone, text tab', globals: { viewport: { value: 'phone' } }, play: openTab('Text') }
export const NoReset = { name: 'Dashboard (no Reset all)', args: { resettable: false } }
