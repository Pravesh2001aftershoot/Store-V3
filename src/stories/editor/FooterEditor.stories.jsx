import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Footer from '../../gallery/templates/footer/Footer'
import FooterEditor from '../../gallery/templates/footer/FooterEditor'
import { SURFACES, TEMPLATES } from '../../gallery/templates/footer/config'
import { PANE_W, PEEK_H, SHEET_H } from '../../gallery/templates/editor/EditorPane'
import { useBreakpoint } from '../../gallery/lib/hooks'
import { coverPhoto, gallery, openTab, photos, select, useSeededFooter, withStoryGallery } from '../templates/fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/FooterEditor.md?raw'

const ease = [0.22, 1, 0.36, 1]

/**
 * The editor beside its live preview stage, wired the way FooterSection does it. Open by default;
 * "Edit footer" on the page footer reopens it. Settings are seeded through `useFooterConfig` in this
 * story's own gallery.
 */
function Demo({ template, surface, resettable }) {
  const [footer, ready] = useSeededFooter({ template, layout: { surface } })
  const [editing, setEditing] = useState(true)
  const [peek, setPeek] = useState(false)
  const phone = useBreakpoint() === 'mobile'
  if (!ready) return null

  const { photoId } = footer.config.layout
  const photo = (photoId && photos.find((p) => p.id === photoId)) || coverPhoto
  const inset = phone ? { left: 0, bottom: peek ? PEEK_H : SHEET_H } : { left: PANE_W + 16, bottom: 0 }

  return (
    <div className="flex min-h-screen flex-col justify-end bg-background">
      <Footer gallery={gallery} config={footer.config} photo={photo} onGallery={() => {}} onEdit={editing ? undefined : () => { setPeek(false); setEditing(true) }} />

      <AnimatePresence>
        {editing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease }}
            className="fixed right-0 top-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-surface-2 transition-[left,bottom] duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={inset}
            onClickCapture={(e) => {
              if (e.target.closest('a, button')) { e.preventDefault(); e.stopPropagation() }
            }}
          >
            <p className="sticky top-0 z-10 self-start p-3 text-11-sb uppercase text-type-2">
              <span className="rounded-full bg-surface-1-90 px-2.5 py-1.5 shadow-sm backdrop-blur">Live preview</span>
            </p>
            <div className="mt-auto">
              <Footer gallery={gallery} config={footer.config} photo={photo} onGallery={() => {}} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <FooterEditor
        open={editing}
        onClose={() => setEditing(false)}
        phone={phone}
        peek={peek}
        onPeek={setPeek}
        gallery={gallery}
        footer={footer}
        photo={photo}
        photos={photos}
        resettable={resettable}
      />
    </div>
  )
}

export default {
  title: 'Gallery editor/FooterEditor',
  component: FooterEditor,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  decorators: [withStoryGallery],
  args: { template: 'simple', surface: 'white', resettable: true },
  argTypes: {
    template: select(TEMPLATES, 'Story only: seeds the saved footer with this template'),
    surface: select(SURFACES, 'Story only: seeds the background'),
    resettable: { control: 'boolean', description: 'Shows "Reset all". The dashboard passes false' },
    open: { control: false }, onClose: { control: false }, phone: { control: false }, peek: { control: false }, onPeek: { control: false },
    gallery: { control: false }, footer: { control: false }, photo: { control: false }, photos: { control: false }, inline: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

// ── Tabs ──
export const Templates = { name: 'Templates tab' }
export const Content = { name: 'Content tab', play: openTab('Content') }
export const ContentTalk = { name: 'Content tab, let’s talk (button field)', args: { template: 'talk' }, play: openTab('Content') }
export const ContentWordmark = { name: 'Content tab, wordmark', args: { template: 'wordmark' }, play: openTab('Content') }
export const Socials = { name: 'Socials tab', play: openTab('Socials') }
export const Style = { name: 'Style tab', play: openTab('Style') }
export const StyleCard = { name: 'Style tab, photo card (photo picker)', args: { template: 'card' }, play: openTab('Style') }
export const StyleDark = { name: 'Style tab, dark', args: { template: 'statement', surface: 'dark' }, play: openTab('Style') }

// ── Phone and tablet ──
export const Tablet = { name: 'Tablet', args: { template: 'grid' }, globals: { viewport: { value: 'tablet' } } }
export const Phone = { name: 'Phone (sheet)', globals: { viewport: { value: 'phone' } } }
export const PhoneSocials = { name: 'Phone, socials tab', globals: { viewport: { value: 'phone' } }, play: openTab('Socials') }
export const NoReset = { name: 'Dashboard (no Reset all)', args: { resettable: false } }
