import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CopySimple } from '@phosphor-icons/react'
import { Button, Select } from '../../components/ui'
import { useGalleries } from '../../data/galleries'
import { notify } from '../../gallery/lib/actions'
import { collectionsOf, sendToGallery } from '../../gallery/lib/library'
import { cn, plural } from '../../lib/utils'
import Modal from '../components/Modal'

const MODES = [
  { id: 'copy', icon: CopySimple, title: 'Copy', body: 'They stay in this gallery too' },
  { id: 'move', icon: ArrowRight, title: 'Move', body: 'They leave this gallery' },
]

/**
 * Copy or move photos into another gallery: pick the gallery, one of its sets, and Copy (the photos
 * stay here too) or Move (they leave this gallery). The photos land at the end of that set.
 * `photos`: the photos to send (null closes the dialog). `onMoved(ids)`: called after a move, so the
 * caller can take them out of this gallery.
 */
export default function SendToGallery({ photos, galleryId, onClose, onMoved }) {
  const navigate = useNavigate()
  const { galleries } = useGalleries()
  const others = galleries.filter((g) => g.id !== galleryId)
  const [to, setTo] = useState('')
  const [set, setSet] = useState('')
  const [mode, setMode] = useState('copy')
  const [busy, setBusy] = useState(false)
  const open = !!photos?.length
  const target = others.find((g) => g.id === to) ?? others[0]
  const sets = target ? collectionsOf(target.id, target.collections) : []

  useEffect(() => { if (open) { setTo(others[0]?.id ?? ''); setMode('copy') } }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setSet(sets[0] ?? '') }, [target?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const n = photos?.length ?? 0
  const submit = async () => {
    if (!target || busy) return
    setBusy(true)
    const into = sets.includes(set) ? set : sets[0]
    const added = await sendToGallery(target.id, photos, into, { copy: mode === 'copy' })
    setBusy(false)
    if (!added) return notify('Those photos couldn’t be copied')
    if (mode === 'move') onMoved(photos.map((p) => p.id))
    onClose()
    notify(
      `${mode === 'move' ? 'Moved' : 'Copied'} ${plural(added, 'photo')} to ${target.title}`,
      { label: 'Open', onClick: () => navigate(`/dashboard/galleries/${target.id}/photos`) }
    )
  }

  return (
    <Modal
      open={open}
      onOpenChange={(o) => !o && !busy && onClose()}
      title={`Copy or move ${plural(n, 'photo')}`}
      footer={
        <>
          <Button variant="ghost" size="md" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button size="md" onClick={submit} disabled={!target || busy}>
            {busy ? 'Working…' : `${mode === 'move' ? 'Move' : 'Copy'} ${plural(n, 'photo')}`}
          </Button>
        </>
      }
    >
      {others.length ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-13-m text-type-0">Gallery</p>
              <Select size="sm" corner="rounded" variant="subtle" label="Gallery" value={target.id} onChange={setTo} options={others.map((g) => ({ value: g.id, label: g.title }))} className="w-full" />
            </div>
            <div>
              <p className="mb-1.5 text-13-m text-type-0">Set</p>
              <Select size="sm" corner="rounded" variant="subtle" label="Set" value={set} onChange={setSet} options={sets.map((c) => ({ value: c, label: c }))} className="w-full" />
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-13-m text-type-0">Copy or move</p>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Copy or move">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={mode === m.id}
                  onClick={() => setMode(m.id)}
                  className={cn('flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition', mode === m.id ? 'border-edge-0 ring-4 ring-scrim-5' : 'border-border hover:border-edge-3')}
                >
                  <m.icon size={20} weight={mode === m.id ? 'bold' : 'regular'} />
                  <span>
                    <span className="block text-13-m text-type-0">{m.title}</span>
                    <span className="block text-12-r text-type-2">{m.body}</span>
                  </span>
                </button>
              ))}
            </div>
            {mode === 'move' && (
              <p className="mt-2 text-12-r text-type-3">Photos uploaded here leave this gallery. The gallery’s original photos go to Removed in Photos, where you can restore them.</p>
            )}
          </div>
        </div>
      ) : (
        <p className="text-14-r text-type-2">There’s no other gallery yet. Create one from Galleries first.</p>
      )}
    </Modal>
  )
}
