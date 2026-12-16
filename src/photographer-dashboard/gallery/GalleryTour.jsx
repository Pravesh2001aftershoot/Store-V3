import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Signpost } from '@phosphor-icons/react'
import { Coachmark, IconButton, Tooltip } from '../../components/ui'
import { persisted, readJSON } from '../../lib/persisted'
import { DEFAULT_GALLERY, useGalleries } from '../../data/galleries'
import { accountCreated, useSession } from '../auth/auth'

// The gallery editor's guided tour. It starts by itself when photos first arrive in a gallery (upload,
// folder or sample photos): always in the account's first gallery, and in any other gallery only while
// the account hasn't seen it. It covers the big three: Publish, Share and Settings. Its last overview
// step opens Settings and carries on through that screen. Skip tour, Esc or Done ends it and marks it
// seen for the account; the Signpost button at the bottom of the step rail replays it from the start.

/** `{ [email]: 'done' }`: the accounts that finished or skipped the tour, in this browser. */
const seenStore = persisted('store-v3:dash-gallery-tour', (k) => {
  const v = readJSON(k)
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
})

/**
 * The account's first gallery: the oldest of its own galleries (not the bundled sample) made since the
 * account was created. The demo account counts from the beginning.
 */
function useFirstGallery(email) {
  const { galleries } = useGalleries()
  const since = accountCreated(email)
  return galleries
    .filter((g) => g.id !== DEFAULT_GALLERY && (g.created ?? 0) >= since)
    .sort((a, b) => a.created - b.created)[0]?.id ?? null
}

/**
 * The steps, in order. `target` is a `data-tour` value in the page; `screen` is the gallery step the
 * target lives on (the rail's icons are on every step, so those have none). `next`: Next's words.
 */
export const TOUR = [
  {
    id: 'publish', screen: 'design', target: 'publish', side: 'bottom',
    title: 'Publish when you’re ready',
    body: 'Your gallery stays a draft until you publish it. Publishing unlocks sharing: links, email and QR codes.',
  },
  {
    id: 'share', target: 'step-share', side: 'right',
    title: 'Send it to your client',
    body: 'Once it’s published, copy the gallery link, email it to your client or print a QR code.',
  },
  {
    id: 'settings', target: 'step-settings', side: 'right',
    title: 'Choose who gets in',
    body: 'Passwords, downloads, favorites and comments all live in Settings.',
    next: 'Show me Settings',
  },
  {
    id: 'access', screen: 'settings', target: 'settings-access', side: 'bottom',
    title: 'Who can open the gallery',
    body: 'One link for everyone, or by role: clients, guests and vendors each get their own access and permissions.',
  },
  {
    id: 'link', screen: 'settings', target: 'settings-link', side: 'top',
    title: 'Your gallery link',
    body: 'Edit the gallery name in the link, copy it, and choose a date for the gallery to expire.',
  },
  {
    id: 'visitors', screen: 'settings', target: 'settings-visitors', side: 'bottom',
    title: 'What visitors can do',
    body: 'Settings are grouped as Access, Engagement and Privacy. Switch on what you need, or search for one, then Save.',
  },
  {
    id: 'replay', target: 'tour-replay', side: 'right',
    title: 'Take the tour again anytime',
    body: 'This button at the bottom of the rail replays the tour from the start.',
  },
]

/**
 * The tour's state for one gallery's editor. `id` is the gallery, `screen` the gallery step on show,
 * `base` the gallery's URL, `empty` whether it has no photos yet. Returns `{ at, start, next, back,
 * skip }`; `at` is the open step's index, or null.
 */
export function useGalleryTour({ id, base, screen, empty }) {
  const navigate = useNavigate()
  const email = useSession()?.email ?? ''
  const [seenBy, setSeenBy] = seenStore.use()
  const seen = seenBy[email] === 'done'
  const first = useFirstGallery(email) === id
  const [at, setAt] = useState(null)

  // Photos arriving in an empty gallery queue the tour: always in the account's first gallery, elsewhere
  // only until the account has seen it. It opens after a moment, once the preview has taken the drop
  // zone's place.
  const [wasEmpty, setWasEmpty] = useState(empty)
  const [queued, setQueued] = useState(false)
  if (wasEmpty !== empty) {
    setWasEmpty(empty)
    if (wasEmpty && !empty && (first || !seen)) setQueued(true)
  }

  const go = (i) => {
    const s = TOUR[i]
    if (s.screen && s.screen !== screen) navigate(`${base}/${s.screen}`)
    setAt(i)
  }
  useEffect(() => {
    if (!queued) return
    const t = setTimeout(() => { setQueued(false); go(0) }, 700)
    return () => clearTimeout(t)
  }, [queued]) // eslint-disable-line react-hooks/exhaustive-deps

  const end = () => { setAt(null); setQueued(false); setSeenBy((m) => ({ ...m, [email]: 'done' })) }
  return {
    at,
    start: () => go(0),
    next: () => (at + 1 < TOUR.length ? go(at + 1) : end()),
    back: () => at > 0 && go(at - 1),
    skip: end,
  }
}

/** The open step, as a `Coachmark`. */
export default function GalleryTour({ tour }) {
  const s = tour.at === null ? null : TOUR[tour.at]
  return (
    <Coachmark
      open={!!s}
      target={s && `[data-tour="${s.target}"]`}
      side={s?.side}
      step={tour.at + 1}
      total={TOUR.length}
      title={s?.title}
      nextLabel={s?.next}
      onNext={tour.next}
      onBack={tour.back}
      onSkip={tour.skip}
    >
      {s?.body}
    </Coachmark>
  )
}

/**
 * Replays the tour: the last button in the step rail. Off (with a reason in its tooltip) until the
 * gallery has a photo, since the tour starts on the Design preview.
 */
export function TourButton({ onStart, disabled }) {
  return (
    <span data-tour="tour-replay" className="relative inline-flex">
      <IconButton
        variant="ghost"
        size="lg"
        icon={Signpost}
        label="Take the tour"
        tooltip={false}
        aria-disabled={disabled || undefined}
        onClick={() => !disabled && onStart()}
      />
      <Tooltip side="right" title="Take the tour" detail={disabled ? 'Add photos first' : 'Publish, Share and Settings'} />
    </span>
  )
}
