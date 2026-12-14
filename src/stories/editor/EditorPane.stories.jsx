import { useState } from 'react'
import EditorPane from '../../gallery/templates/editor/EditorPane'
import { Section, Segmented, TextField } from '../../gallery/templates/cover/controls'
import { useBreakpoint } from '../../gallery/lib/hooks'
import { photos } from '../../data/gallery'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/EditorPane.md?raw'
import { Switch } from '../../components/ui'

const TABS = [
  { id: 'layout', label: 'Layout' },
  { id: 'text', label: 'Text' },
  { id: 'photo', label: 'Photo' },
]

function Body({ tab }) {
  const [size, setSize] = useState('m')
  const [title, setTitle] = useState('Lexie & Taylor')
  const [logo, setLogo] = useState(true)
  if (tab === 'text') return <Section title="Title"><TextField label="Title" value={title} onChange={setTitle} limit={40} hint="Shown large on the cover" /></Section>
  if (tab === 'photo') return <Section title="Photo"><img src={photos[0].thumb} alt="" className="aspect-video w-full rounded-lg object-cover" /></Section>
  return (
    <>
      <Section title="Text size"><Segmented options={[{ id: 's', label: 'Small' }, { id: 'm', label: 'Medium' }, { id: 'l', label: 'Large' }]} value={size} onChange={setSize} /></Section>
      <Section title="Logo">
        <div className="flex items-center justify-between"><span className="text-14-m text-type-0">Show logo</span><Switch checked={logo} onChange={setLogo} label="Show logo" /></div>
      </Section>
    </>
  )
}

/** Live preview behind the pane, as in the gallery. */
const Preview = () => (
  <div className="relative h-screen w-full overflow-hidden">
    <img src={photos[0].src} alt="" className="absolute inset-0 h-full w-full object-cover" />
    <div className="absolute inset-0 bg-gradient-to-t from-scrim-60 to-transparent" />
    <p className="absolute bottom-10 right-10 text-48-sb text-static-white">Lexie & Taylor</p>
  </div>
)

function Demo(args) {
  const bp = useBreakpoint()
  const [open, setOpen] = useState(true)
  const [tab, setTab] = useState(args.tabs?.[0]?.id)
  const [peek, setPeek] = useState(false)
  return (
    <>
      <Preview />
      {!open && <button onClick={() => setOpen(true)} className="fixed left-4 top-4 z-10 rounded-full bg-surface-1 px-4 py-2 text-14-m">Edit cover</button>}
      <EditorPane
        {...args}
        open={open}
        onClose={args.closable ? () => setOpen(false) : undefined}
        phone={bp === 'mobile'}
        peek={peek}
        onPeek={setPeek}
        tab={tab}
        onTab={setTab}
        onReset={args.resettable ? () => {} : undefined}
        modal={false}
      >
        <Body tab={tab} />
      </EditorPane>
    </>
  )
}

export default {
  title: 'Gallery editor/EditorPane',
  component: EditorPane,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '640px' } } },
  args: { title: 'Edit cover', tabs: TABS, closable: true, resettable: true, resetLabel: 'Reset all', previewLabel: 'Preview' },
  argTypes: {
    closable: { control: 'boolean', description: 'Story only: passes onClose (✕ and Done)' },
    resettable: { control: 'boolean', description: 'Story only: passes onReset' },
    open: { control: false }, onClose: { control: false }, onPeek: { control: false }, onTab: { control: false }, onReset: { control: false },
    phone: { control: false }, peek: { control: false }, tab: { control: false }, inline: { control: false }, modal: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

export const Desktop = { name: 'Tablet and desktop (left pane)', globals: { viewport: { value: 'desktop' } } }
export const Phone = { name: 'Phone (bottom sheet)', globals: { viewport: { value: 'phone' } } }
export const OneTab = { name: 'Single tab', args: { title: 'Edit heading', tabs: [{ id: 'layout', label: 'Layout' }] } }
export const NoReset = { name: 'Done only', args: { resettable: false } }
