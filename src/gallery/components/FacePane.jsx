import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowClockwise, Camera, CameraSlash, Check, MagnifyingGlass, ScanSmiley, UploadSimple } from '@phosphor-icons/react'
import { Avatar, AvatarStack, Button, Chip, Dialog, DialogBody, DialogFooter, DialogHeader, Field, Tabs, Tag } from '../../components/ui'
import { cn } from '../../lib/utils'
import { SCAN_MATCH, people, personById, withFaces } from '../data/faces'
import { findPhotos, parseQuery, suggestions } from '../lib/search'

const ease = [0.22, 1, 0.36, 1]
const SCAN_MS = 2200 // how long the simulated scan runs

export const MATCH = [
  { id: 'any', label: 'Any of them', hint: 'Photos with at least one of these people.' },
  { id: 'all', label: 'All together', hint: 'Only photos where they’re all in the same shot.' },
]

/** Overlapping faces for a few people (the nav's search header, the Search gallery pill): `AvatarStack` with each person's face. `size` as Avatar (`xs` default). */
export function FaceStack({ ids, max = 3, size }) {
  return <AvatarStack max={max} size={size} items={ids.map((id) => personById[id]).filter(Boolean).map((p) => ({ id: p.id, face: p }))} />
}

/**
 * "Find people", or with `search` the gallery's "Search" pane: a side panel to filter the gallery by what's in
 * the photos and who's in them. `search` adds a search field at the top: words in any language ("flowers",
 * "novia", "花嫁"), matched by `src/gallery/lib/search.js`. Below it, scan your own face (camera, or a selfie
 * upload), or pick one or more of the key faces and choose whether they must all be in the same shot.
 * `faces={false}` leaves the people part out (face search off). The words and the people combine: "Show N photos"
 * shows the chosen people's photos that match the words. Nothing changes in the gallery until then.
 *
 * `photos` is the browsable gallery (hidden photos already left out), used for every count.
 * `filter` is `{ ids, mode, q? }`; `onApply(ids, mode, q)`.
 */
export default function FacePane({ open, onClose, photos, filter, onApply, search = false, faces = true }) {
  return (
    <Dialog open={open} onClose={onClose} variant="panel">
      <Pane photos={photos} filter={filter} onApply={onApply} search={search} faces={faces} />
    </Dialog>
  )
}

// step: 'pick' (search + key faces) → 'scan' (camera / upload) → 'match' (is this you?)
function Pane({ photos, filter, onApply, search, faces }) {
  const [step, setStep] = useState('pick')
  const [dir, setDir] = useState(1)
  const [ids, setIds] = useState(filter.ids)
  const [mode, setMode] = useState(filter.mode)
  const [q, setQ] = useState(search ? filter.q ?? '' : '')
  const [selfie, setSelfie] = useState(null) // the captured / uploaded image (object or data URL)
  const [notMe, setNotMe] = useState(false) // came back from a wrong match: nudge to pick yourself
  const bodyRef = useRef(null)

  const go = (s, d = 1) => { setDir(d); setStep(s) }
  const countOf = (pid) => withFaces(photos, [pid]).length
  const combined = ids.length > 1 ? mode : 'any'
  const matches = findPhotos(photos, { q, ids, mode: combined }).length
  const asked = ids.length > 0 || q.trim().length > 0
  const apply = () => matches && onApply(ids, combined, q.trim())

  const toggle = (pid) => setIds((cur) => (cur.includes(pid) ? cur.filter((x) => x !== pid) : [...cur, pid]))
  const found = (img) => { setSelfie(img); go('match') }

  const title = step === 'scan' ? 'Scan your face' : step === 'match' ? 'Is this you?' : search ? 'Search' : 'Find people'
  // The Search pane has no subtitle: the field's placeholder says what to do. Find people (Builder) keeps its own.
  const description = search ? undefined : 'Show only the photos of the people you choose'

  return (
    <>
      <DialogHeader
        title={title}
        description={step === 'pick' ? description : undefined}
        onBack={step !== 'pick' ? () => go('pick', -1) : undefined}
      />

      <DialogBody ref={bodyRef} padded={false} className="relative overflow-x-hidden">
        <AnimatePresence mode="wait" initial={false} custom={dir} onExitComplete={() => bodyRef.current?.scrollTo(0, 0)}>
          <motion.div
            key={step}
            custom={dir}
            variants={{
              enter: (d) => ({ opacity: 0, x: d * 24 }),
              center: { opacity: 1, x: 0 },
              exit: (d) => ({ opacity: 0, x: d * -24 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease }}
            className="p-5"
          >
            {step === 'pick' && (
              <div className="space-y-6">
                {search && <SearchStep photos={photos} q={q} onQ={setQ} matches={matches} onSubmit={apply} people={ids.length} />}
                {faces && (
                  <PickStep ids={ids} onToggle={toggle} mode={mode} onMode={setMode} countOf={countOf} notMe={notMe} onScan={() => { setNotMe(false); go('scan') }} divided={search} />
                )}
              </div>
            )}
            {step === 'scan' && <ScanStep total={photos.length} onFound={found} />}
            {step === 'match' && (
              <MatchStep
                selfie={selfie}
                person={personById[SCAN_MATCH]}
                count={countOf(SCAN_MATCH)}
                onYes={() => onApply([SCAN_MATCH], 'any')}
                onAddOthers={() => { setIds((cur) => (cur.includes(SCAN_MATCH) ? cur : [SCAN_MATCH, ...cur])); go('pick', -1) }}
                onNotMe={() => { setNotMe(true); setIds((cur) => cur.filter((x) => x !== SCAN_MATCH)); go('pick', -1) }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </DialogBody>

      {step === 'pick' && (
        <DialogFooter
          stack={false}
          start={asked && (
            <Button variant="ghost" size="md" onClick={() => { setIds([]); setQ('') }} className="-ml-2">
              Clear
            </Button>
          )}
        >
          <Button size="xl" disabled={!asked || !matches} onClick={apply}>
            {!asked
              ? search ? (faces ? 'Search or choose people' : 'Type what to look for') : 'Choose people'
              : !matches
                ? q.trim() ? 'No matching photos' : 'No photos together'
                : `Show ${matches} photo${matches === 1 ? '' : 's'}`}
          </Button>
        </DialogFooter>
      )}
    </>
  )
}

/**
 * The search field and what it understood. Empty: "Try" chips from what's common in the gallery. Typed: the
 * things it's looking for as tags and the number of photos, or a note for words it doesn't know.
 * Enter runs the search ("Show N photos").
 */
function SearchStep({ photos, q, onQ, matches, onSubmit, people }) {
  const input = useRef(null)
  const ideas = useMemo(() => suggestions(photos), [photos])
  const { concepts, unknown } = parseQuery(q)
  const typed = q.trim().length > 0

  // Focus the field once the pane has slid in, so the visitor can type straight away.
  useEffect(() => {
    const t = setTimeout(() => input.current?.focus({ preventScroll: true }), 350)
    return () => clearTimeout(t)
  }, [])

  return (
    <div>
      <Field
        ref={input}
        type="search"
        enterKeyHint="search"
        size="xl"
        corner="pill"
        variant="muted"
        icon={MagnifyingGlass}
        aria-label="Search photos"
        placeholder="Try “flowers”, “novia” or “花嫁”"
        value={q}
        onChange={(e) => onQ(e.target.value)}
        onClear={() => { onQ(''); input.current?.focus() }}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit() } }}
        autoComplete="off"
      />

      <div className="mt-3 min-h-[28px]" aria-live="polite">
        {!typed ? (
          ideas.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-12-r text-type-3">Try</span>
              {ideas.map((s) => (
                <Chip key={s.id} size="sm" onClick={() => { onQ(s.query); input.current?.focus() }}>
                  {s.label}
                </Chip>
              ))}
            </div>
          )
        ) : concepts.length ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-12-r text-type-3">Looking for</span>
            {concepts.map((c) => (
              <Tag key={c.id} tone="muted" size="md">{c.label}</Tag>
            ))}
            <span className="ml-auto text-12-r tabular-nums text-type-2">
              {matches === 0 ? (people ? 'None with these people' : 'No photos') : `${matches} photo${matches === 1 ? '' : 's'}`}
            </span>
            {unknown.length > 0 && (
              <p className="w-full pt-1 text-12-r text-type-3">Skipped {unknown.map((w) => `“${w}”`).join(', ')}.</p>
            )}
          </div>
        ) : (
          <p className="text-12-r text-type-2">No photos match “{q.trim()}”. Try a simpler word, like “flowers” or “dance”, in any language.</p>
        )}
      </div>
    </div>
  )
}

function PickStep({ ids, onToggle, mode, onMode, countOf, notMe, onScan, divided = false }) {
  // Any / All together only means something with two or more people; with fewer it shows, disabled.
  const combine = ids.length > 1
  return (
    <div className={cn('space-y-6', divided && 'border-t border-border pt-6')}>
      <div className="flex items-center gap-3 rounded-xl bg-surface-2 p-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-surface-1 text-type-0">
          <ScanSmiley size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-14-sb text-type-0">Find yourself</p>
          <p className="text-12-r text-type-2">Take a selfie and we’ll show every photo you’re in.</p>
        </div>
        <Button size="md" onClick={onScan}>
          Scan
        </Button>
      </div>

      <div>
        <p className="mb-2 text-11-sb uppercase text-type-2">Show photos with</p>
        <Tabs
          variant="fill"
          size="sm"
          role="radiogroup"
          label="Show photos with"
          items={MATCH.map(({ id, label }) => ({ id, label, disabled: !combine }))}
          value={combine ? mode : 'any'}
          onChange={onMode}
        />
        <p className="mt-1.5 text-12-r text-type-3">{combine ? MATCH.find((o) => o.id === mode).hint : 'Choose two or more people to show them together.'}</p>
      </div>

      <div>
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <p className="text-11-sb uppercase text-type-2">People in this gallery</p>
          <p className="text-12-r text-type-3">{ids.length ? `${ids.length} chosen` : 'Choose one or more'}</p>
        </div>
        {notMe && (
          <p className="mb-3 rounded-lg bg-surface-2 px-3 py-2 text-12-r text-type-1">Sorry about that. Tap your face below to see your photos.</p>
        )}
        <div className="grid grid-cols-4 gap-x-3 gap-y-4">
          {people.map((p) => {
            const on = ids.includes(p.id)
            const n = countOf(p.id)
            return (
              <button
                key={p.id}
                onClick={() => onToggle(p.id)}
                aria-pressed={on}
                aria-label={`${p.label}, in ${n} photo${n === 1 ? '' : 's'}`}
                className="group flex flex-col items-center gap-1.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="relative w-full">
                  <span className={cn('block rounded-full ring-offset-2 ring-offset-surface-1 transition', on ? 'ring-2 ring-edge-0' : 'ring-1 ring-border group-hover:ring-edge-3')}>
                    <Avatar face={p} size="fill" />
                  </span>
                  <AnimatePresence>
                    {on && (
                      <motion.span
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        transition={{ duration: 0.2, ease }}
                        className="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-surface-1"
                      >
                        <Check size={12} weight="bold" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className={cn('text-12-r tabular-nums transition', on ? 'text-type-0' : 'text-type-2')}>{n} photos</span>
              </button>
            )
          })}
        </div>
      </div>

    </div>
  )
}

/**
 * Camera → capture → simulated scan. Falls back to uploading a selfie when there's no camera or
 * permission is refused. The selfie never leaves the device.
 */
export function ScanStep({ total, onFound }) {
  const [state, setState] = useState('starting') // starting | live | blocked | scanning
  const [still, setStill] = useState(null)
  const video = useRef(null)
  const stream = useRef(null)
  const fileRef = useRef(null)
  const attempt = useRef(0) // bumped by every start/stop, so a camera that opens late is shut straight away
  const foundRef = useRef(onFound)
  foundRef.current = onFound

  const stop = () => {
    attempt.current++
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
  }

  const start = async () => {
    stop()
    const mine = attempt.current
    setState('starting')
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('no camera')
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } }, audio: false })
      if (mine !== attempt.current) return s.getTracks().forEach((t) => t.stop()) // closed or restarted meanwhile
      stream.current = s
      if (video.current) video.current.srcObject = s
      setState('live')
    } catch {
      if (mine === attempt.current) setState('blocked')
    }
  }

  useEffect(() => {
    start()
    return stop
  }, [])

  // The scan itself: a short sweep over the still, then the match.
  useEffect(() => {
    if (state !== 'scanning') return
    const t = setTimeout(() => foundRef.current(still), SCAN_MS)
    return () => clearTimeout(t)
  }, [state, still])

  const capture = () => {
    const v = video.current
    if (!v?.videoWidth) return
    const side = Math.min(v.videoWidth, v.videoHeight)
    const c = document.createElement('canvas')
    c.width = c.height = side
    const g = c.getContext('2d')
    // Mirror it, like the preview, and keep the centre square.
    g.translate(side, 0)
    g.scale(-1, 1)
    g.drawImage(v, (v.videoWidth - side) / 2, (v.videoHeight - side) / 2, side, side, 0, 0, side, side)
    setStill(c.toDataURL('image/jpeg', 0.85))
    stop()
    setState('scanning')
  }

  // A data URL rather than an object URL, so nothing needs revoking when the pane closes.
  const upload = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    stop()
    const reader = new FileReader()
    reader.onload = () => {
      setStill(reader.result)
      setState('scanning')
    }
    reader.readAsDataURL(file)
  }

  const scanning = state === 'scanning'

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative mx-auto aspect-square w-full max-w-[300px]">
        <div className="absolute inset-0 overflow-hidden rounded-full bg-media-backdrop">
          {/* Live preview, mirrored so moving left moves left. Kept mounted so the stream can attach. */}
          <video
            ref={video}
            autoPlay
            playsInline
            muted
            className={cn('h-full w-full -scale-x-100 object-cover transition-opacity duration-300', state === 'live' ? 'opacity-100' : 'opacity-0')}
          />
          {still && <img src={still} alt="Your selfie" className="absolute inset-0 h-full w-full object-cover" />}
          {state === 'starting' && (
            <div className="absolute inset-0 grid place-items-center text-static-white-80">
              <Camera size={24} />
            </div>
          )}
          {state === 'blocked' && (
            <div className="absolute inset-0 grid place-items-center text-static-white-80">
              <CameraSlash size={24} />
            </div>
          )}
          {scanning && (
            <motion.span
              aria-hidden
              className="absolute inset-x-0 h-16 bg-linear-to-b from-transparent via-static-white-35 to-transparent"
              initial={{ top: '-20%' }}
              animate={{ top: ['-20%', '100%', '-20%'] }}
              transition={{ duration: SCAN_MS / 1000, ease: 'easeInOut' }}
            />
          )}
        </div>
        {/* Guide ring: dashed while waiting, spinning while scanning */}
        <svg viewBox="0 0 100 100" className="pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)]" aria-hidden>
          <motion.circle
            cx="50"
            cy="50"
            r="49"
            fill="none"
            stroke="var(--type-0)"
            strokeWidth="0.8"
            strokeLinecap="round"
            strokeDasharray={scanning ? '60 248' : '2 4'}
            animate={{ rotate: scanning ? 360 : 0 }}
            transition={scanning ? { duration: 1.1, repeat: Infinity, ease: 'linear' } : { duration: 0 }}
            style={{ originX: '50px', originY: '50px' }}
          />
        </svg>
      </div>

      <div className="mt-6 min-h-[64px]" aria-live="polite">
        {state === 'starting' && <p className="text-14-r text-type-2">Starting the camera…</p>}
        {state === 'live' && (
          <>
            <p className="text-16-sb text-type-0">Centre your face in the circle</p>
            <p className="mt-1 text-13-r text-type-2">Look straight at the camera, in good light.</p>
          </>
        )}
        {state === 'blocked' && (
          <>
            <p className="text-16-sb text-type-0">We can’t use your camera</p>
            <p className="mt-1 text-13-r text-type-2">Allow camera access in your browser, or upload a selfie instead.</p>
          </>
        )}
        {scanning && (
          <>
            <p className="text-16-sb text-type-0">Looking for you…</p>
            <p className="mt-1 text-13-r tabular-nums text-type-2">Checking {total} photos</p>
          </>
        )}
      </div>

      {!scanning && (
        <div className="mt-4 grid w-full gap-2">
          {state === 'live' && (
            <Button size="2xl" onClick={capture} icon={Camera}>
              Take selfie
            </Button>
          )}
          {state === 'blocked' && (
            <Button size="2xl" onClick={() => fileRef.current?.click()} icon={UploadSimple}>
              Upload a selfie
            </Button>
          )}
          {state === 'blocked' ? (
            <Button size="xl" variant="ghost" onClick={start} icon={ArrowClockwise}>
              Try the camera again
            </Button>
          ) : (
            <Button size="xl" variant="ghost" onClick={() => fileRef.current?.click()} icon={UploadSimple}>
              Upload a photo instead
            </Button>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
        </div>
      )}

      <p className="mt-6 text-12-r-p text-type-3">Your selfie is only used to find you in this gallery. It isn’t saved or shared.</p>
    </div>
  )
}

function MatchStep({ selfie, person, count, onYes, onAddOthers, onNotMe }) {
  if (!person) return null
  return (
    <div className="flex flex-col items-center pt-2 text-center">
      <div className="relative flex items-center justify-center">
        {selfie && (
          <motion.img
            src={selfie}
            alt="Your selfie"
            initial={{ x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.45, ease }}
            className="h-24 w-24 rounded-full object-cover ring-4 ring-surface-1"
          />
        )}
        <motion.span
          initial={{ x: -24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease }}
          className={cn('relative', selfie && '-ml-5')}
        >
          <Avatar face={person} size="3xl" ring />
          <motion.span
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.35, ease }}
            className="absolute bottom-1 right-1 grid h-8 w-8 place-items-center rounded-full bg-success text-static-white ring-4 ring-surface-1"
          >
            <Check size={16} weight="bold" />
          </motion.span>
        </motion.span>
      </div>

      <p className="mt-6 text-20-m text-type-0">We found you in {count} photos</p>
      <p className="mt-1 text-13-r text-type-2">Check it’s you before we filter the gallery.</p>

      <div className="mt-6 grid w-full gap-2">
        <Button size="2xl" onClick={onYes}>
          Yes, show my photos
        </Button>
        <Button variant="outline" size="2xl" onClick={onAddOthers}>
          Add other people
        </Button>
        <Button size="xl" variant="ghost" onClick={onNotMe}>
          That’s not me
        </Button>
      </div>
    </div>
  )
}
