import { useState } from 'react'
import { UploadSimple } from '@phosphor-icons/react'
import { Button } from '../../components/ui'
import { FileDropOverlay, useFileDrop } from '../../photographer-dashboard/components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/FileDropOverlay.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'
import { PartTokens, TokenIntro } from '../foundations/tokenTable'

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/File drop overlay',
  component: FileDropOverlay,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  args: { open: true, title: 'Drop to add to Highlights' },
  render: (args) => (
    <div className="h-[480px] p-6">
      <p className="text-14-r text-type-2">The page under the overlay.</p>
      <FileDropOverlay {...args} />
    </div>
  ),
}

/** Shown: the full-screen card while files are dragged over the page. */
export const Open = {}

/** With `useFileDrop`: drag image files from your computer onto this story. The overlay shows while they're over it; dropping lists them. */
export const DragFiles = {
  name: 'Drag files in',
  render: function Demo(args) {
    const [files, setFiles] = useState([])
    const { dragging, zone } = useFileDrop((list) => setFiles([...list].map((f) => f.name)))
    return (
      <div {...zone} className="grid h-[480px] place-items-center p-6 text-center">
        <div>
          <UploadSimple size={24} className="mx-auto text-type-2" />
          <p className="mt-2 text-14-m text-type-0">Drag photos from your computer here</p>
          <p className="mt-1 text-13-r text-type-2">{files.length ? `Dropped: ${files.join(', ')}` : 'Drags of anything else are ignored'}</p>
          {files.length > 0 && <Button variant="outline" size="md" className="mt-4" onClick={() => setFiles([])}>Clear</Button>}
        </div>
        <FileDropOverlay open={dragging} title={args.title} />
      </div>
    )
  },
}

export const Tokens = {
  name: 'Tokens (L1)',
  parameters: { layout: 'padded' },
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--*-dash-file-drop-*</code>.</TokenIntro>
      <PartTokens
        groups={[
          ['scrim', ['surface-dash-file-drop-scrim']],
          ['card', ['surface-dash-file-drop', 'border-dash-file-drop', 'text-dash-file-drop-title', 'text-dash-file-drop-hint']],
        ]}
      />
    </div>
  ),
}
