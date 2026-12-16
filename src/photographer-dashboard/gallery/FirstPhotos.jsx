import { useRef, useState } from 'react'
import { FolderSimple, Sparkle, UploadSimple } from '@phosphor-icons/react'
import { Button } from '../../components/ui'
import { DEFAULT_GALLERY, useGalleries } from '../../data/galleries'
import { notify } from '../../gallery/lib/actions'
import { plural } from '../../lib/utils'
import { BottomCTA, Empty, FileDropOverlay, UPLOAD_FORMATS, useFileDrop } from '../components/ui'
import { usePhone } from '../lib/hooks'

/**
 * Design, before the gallery has a photo: a drop zone in place of the preview (the editors stay
 * beside it). Drop photos anywhere on it, or Browse files; they go to the first collection, and the
 * preview takes over once one is added. The photographer's first own gallery (the oldest one that
 * isn't the bundled sample) offers "Use sample photos", which fills it with the bundled sample set;
 * every later gallery offers "Browse folder" instead (every image in a chosen folder, subfolders
 * included). On phones the two actions sit in the `BottomCTA`.
 */
export default function FirstPhotos({ ws }) {
  const phone = usePhone()
  const { galleries, update } = useGalleries()
  const input = useRef(null)
  const folder = useRef(null)
  // The first gallery made after signing up: the oldest of the photographer's own galleries.
  const own = galleries.filter((g) => g.id !== DEFAULT_GALLERY).sort((a, b) => a.created - b.created)
  const first = own[0]?.id === ws.meta.id
  const [progress, setProgress] = useState(null) // { done, total } while uploading
  const to = ws.library.collections[0]

  const upload = async (files) => {
    if (!files?.length || progress) return
    setProgress({ done: 0, total: files.length })
    const { added, failed } = await ws.library.addFiles(files, to, (done, total) => setProgress({ done, total }))
    setProgress(null)
    if (!added) return notify('Those files aren’t images we can read')
    notify(`Added ${plural(added, 'photo')}${failed ? ` · ${failed} skipped` : ''}`)
  }
  const { dragging, zone } = useFileDrop(upload)
  const sample = () => { update(ws.meta.id, { sample: true }); notify('Sample photos added') }

  const actions = (
    <>
      {first ? (
        <Button variant="outline" size={phone ? '2xl' : 'xl'} icon={Sparkle} onClick={sample} disabled={!!progress}>Use sample photos</Button>
      ) : (
        <Button variant="outline" size={phone ? '2xl' : 'xl'} icon={FolderSimple} onClick={() => folder.current?.click()} disabled={!!progress}>Browse folder</Button>
      )}
      <Button size={phone ? '2xl' : 'xl'} icon={UploadSimple} onClick={() => input.current?.click()} status={progress ? 'loading' : undefined}>
        {progress ? `Adding ${progress.done}/${progress.total}` : 'Browse files'}
      </Button>
    </>
  )

  return (
    <div {...zone} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-6 md:px-8 md:py-10">
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = '' }} />
      <input ref={folder} type="file" webkitdirectory="" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = '' }} />
      <div className="m-auto w-full max-w-[640px]">
        <Empty
          icon={UploadSimple}
          title={phone ? 'Add your photos' : 'Drag and drop photos here'}
          action={!phone && <div className="flex gap-3">{actions}</div>}
        >
          {phone ? 'Add photos from your phone' : first ? 'Or browse your computer' : 'Or browse your files or a folder'} to start designing the cover, grid, headings and footer. {UPLOAD_FORMATS}.
        </Empty>
      </div>
      <FileDropOverlay open={dragging} title={`Drop to add to ${to}`} />
      <BottomCTA>{actions}</BottomCTA>
    </div>
  )
}
