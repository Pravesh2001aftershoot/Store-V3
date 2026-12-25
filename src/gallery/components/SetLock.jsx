import { useState } from 'react'
import { motion } from 'framer-motion'
import { LockSimple } from '@phosphor-icons/react'
import { Button, Dialog, Field } from '../../components/ui'

const ease = [0.22, 1, 0.36, 1]
const plural = (n) => `${n.toLocaleString()} photo${n === 1 ? '' : 's'}`

/**
 * A set the photographer protected with its own password (Settings → Sets → Set settings), shown in
 * the gallery in place of its photos until the visitor enters the password: the set's first photo,
 * blurred, with a lock, its name and photo count, and "Enter password". That opens a small dialog
 * (a bottom sheet on phones); the right password calls `onUnlock(code)`, which returns true when it
 * matches, and the set joins the gallery. A wrong one shakes the field and says so.
 *
 * `title` the set's name, `cover` its first photo ({ thumb }) or null, `count` its photos,
 * `photographer` for the copy, `onUnlock(code) → boolean`.
 */
export default function SetLock({ title, cover, count, photographer, onUnlock }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface-1">
      <div className="relative aspect-[3/2] overflow-hidden bg-surface-2">
        {cover && <img src={cover.thumb} alt="" draggable={false} className="h-full w-full scale-110 object-cover blur-xl" />}
        <div className="absolute inset-0 grid place-items-center bg-scrim-20">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-scrim-60 text-static-white">
            <LockSimple size={24} />
          </span>
        </div>
      </div>
      <div className="flex items-center gap-3 p-4 max-sm:flex-col max-sm:items-stretch">
        <div className="min-w-0 flex-1">
          <p className="truncate text-16-m text-type-0">{title}</p>
          <p className="mt-0.5 text-13-r text-type-2">{count ? `${plural(count)} · ` : ''}Password protected</p>
        </div>
        <Button variant="outline" size="md" icon={LockSimple} onClick={() => setOpen(true)} className="max-sm:w-full">Enter password</Button>
      </div>
      <UnlockDialog open={open} title={title} photographer={photographer} onClose={() => setOpen(false)} onUnlock={(c) => { const ok = onUnlock(c); if (ok) setOpen(false); return ok }} />
    </div>
  )
}

function UnlockDialog({ open, title, photographer, onClose, onUnlock }) {
  const [code, setCode] = useState('')
  const [wrong, setWrong] = useState(0) // bumped per wrong try: remounts the field to replay the shake
  const submit = (e) => {
    e.preventDefault()
    if (!code) return
    if (onUnlock(code)) { setCode(''); setWrong(0); return }
    setWrong((w) => w + 1)
    setCode('')
  }
  const showWrong = wrong > 0 && !code
  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="sm"
      title={`Open ${title}`}
      description={`${photographer} shared a password for this set with you.`}
      footer={(
        <>
          <Button variant="outline" size="xl" onClick={onClose}>Cancel</Button>
          <Button size="xl" type="submit" form="set-unlock" disabled={!code}>Open set</Button>
        </>
      )}
    >
      <form id="set-unlock" onSubmit={submit} className="pb-1">
        <motion.div key={wrong} animate={wrong ? { x: [0, -10, 10, -6, 6, 0] } : undefined} transition={{ duration: 0.4, ease }}>
          <Field
            size="lg"
            autoFocus
            type="password"
            autoComplete="off"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 20))}
            placeholder="Password"
            aria-label="Set password"
            aria-invalid={showWrong}
            error={showWrong}
          />
        </motion.div>
        <p className="mt-2 min-h-[18px] text-12-r text-type-error" aria-live="polite">
          {showWrong ? `That password isn’t right. Check the message from ${photographer}.` : ''}
        </p>
      </form>
    </Dialog>
  )
}
