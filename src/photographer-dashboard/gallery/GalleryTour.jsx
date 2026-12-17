import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Signpost } from '@phosphor-icons/react'
import { Coachmark, IconButton, Tooltip } from '../../components/ui'
import { persisted, readJSON } from '../../lib/persisted'
import { useSession } from '../auth/auth'
import { useFirstGallery } from './useFirstGallery'
import { useDocked } from '../lib/hooks'

// The gallery editor's guided tour. It starts by itself when photos first arrive in a gallery (files,
// a folder or a drop): always in the account's first gallery and in a gallery started from a sample's
// Use this as a template, and in any other gallery only while
// the account hasn't seen it. It follows the order of the work: make it yours (the four looks in Design,
// in one step), then who gets in (Settings), then publish and share (Share: Publish this gallery, then
// Links, Email and QR code). Skip tour, Esc or Done ends it and marks it seen for the account; the
// Signpost button at the bottom of the step rail replays it from the start.

/** `{ [email]: 'done' }`: the accounts that finished or skipped the tour, in this browser. */
const seenStore = persisted('store-v3:dash-gallery-tour', (k) => {
  const v = readJSON(k)
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
})

/**
 * The steps, in order. `target` is a `data-tour` value in the page; `screen` is the gallery step the
 * target lives on (the rail's icons are on every step, so those have none), `query` anything that step
 * puts in the URL (the Share tab). `narrowSide`: the card's side below 960px, where the target moves
 * (Design's looks are a rail on the right when docked, a row of chips above the preview otherwise). `next`: Next's words. `action: 'publish'`: Next publishes the gallery
 * first; that step is left out when the gallery has already been published once.
 */
export const TOUR = [
  {
    id: 'looks', screen: 'design', target: 'design-looks', side: 'left', narrowSide: 'bottom',
    title: 'Make it yours',
    body: 'Cover, Grid, Collection headings and Footer: pick one to change it, and the preview updates as you go.',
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
    next: 'Show me Share',
  },
  {
    id: 'publish', screen: 'share', target: 'share-publish', side: 'bottom', action: 'publish',
    title: 'Publish this gallery',
    body: 'Your gallery is a draft until it’s published. Publishing unlocks sharing, and your links stay the same from then on.',
    next: 'Publish gallery',
  },
  {
    id: 'share-links', screen: 'share', query: 'share=links', target: 'share-methods', side: 'bottom',
    title: 'Share a link',
    body: 'Copy the gallery link, with its passwords and download PINs, and send it however you like.',
  },
  {
    id: 'share-email', screen: 'share', query: 'share=email', target: 'share-methods', side: 'bottom',
    title: 'Send it by email',
    body: 'Write one email for everyone, pick the recipients and send it from here.',
  },
  {
    id: 'share-qr', screen: 'share', query: 'share=qr', target: 'share-methods', side: 'bottom',
    title: 'Print a QR code',
    body: 'Download a QR card for a print, a card or a screen at the event.',
  },
  {
    id: 'replay', target: 'tour-replay', side: 'right',
    title: 'Take the tour again anytime',
    body: 'This button at the bottom of the rail replays the tour from the start.',
  },
]

/**
 * The tour's state for one gallery's editor. `id` is the gallery, `screen` the gallery step on show,
 * `base` the gallery's URL, `empty` whether it has no photos yet, `published` whether it has ever been
 * published, `onPublish` publishes it (the Publish this gallery step). Returns `{ at, steps, start, next,
 * back, skip }`; `at` is the open step's index in `steps` (fixed when the tour starts), or null.
 */
export function useGalleryTour({ id, base, screen, empty, template, published, onPublish }) {
  const navigate = useNavigate()
  const email = useSession()?.email ?? ''
  const [seenBy, setSeenBy] = seenStore.use()
  const seen = seenBy[email] === 'done'
  const first = useFirstGallery() === id
  const [at, setAt] = useState(null)
  // Fixed for the run, so publishing during the tour doesn't shift the steps.
  const [steps, setSteps] = useState(TOUR)

  // Photos arriving in an empty gallery queue the tour: always in the account's first gallery and in a
  // gallery started from a sample's Use this as a template (`template`), elsewhere only until the account
  // has seen it. It opens after a moment, once the preview has taken the drop
  // zone's place.
  const [wasEmpty, setWasEmpty] = useState(empty)
  const [queued, setQueued] = useState(false)
  if (wasEmpty !== empty) {
    setWasEmpty(empty)
    if (wasEmpty && !empty && (first || template || !seen)) setQueued(true)
  }

  const go = (i, list = steps) => {
    const s = list[i]
    const url = `${base}/${s.screen}${s.query ? `?${s.query}` : ''}`
    // Another screen, or the same one with a different tab (Share's Links / Email / QR code).
    if (s.screen && (s.screen !== screen || s.query)) navigate(url, { replace: s.screen === screen })
    setAt(i)
  }
  const start = () => {
    const list = TOUR.filter((s) => !(s.action === 'publish' && published))
    setSteps(list)
    go(0, list)
  }
  useEffect(() => {
    if (!queued) return
    const t = setTimeout(() => { setQueued(false); start() }, 700)
    return () => clearTimeout(t)
  }, [queued]) // eslint-disable-line react-hooks/exhaustive-deps

  const end = () => { setAt(null); setQueued(false); setSeenBy((m) => ({ ...m, [email]: 'done' })) }
  return {
    at,
    steps,
    start,
    next: () => {
      if (steps[at]?.action === 'publish' && !published) onPublish?.()
      return at + 1 < steps.length ? go(at + 1) : end()
    },
    back: () => at > 0 && go(at - 1),
    skip: end,
  }
}

/** The open step, as a `Coachmark`. */
export default function GalleryTour({ tour }) {
  const docked = useDocked()
  const s = tour.at === null ? null : tour.steps[tour.at]
  return (
    <Coachmark
      open={!!s}
      target={s && `[data-tour="${s.target}"]`}
      side={!docked && s?.narrowSide ? s.narrowSide : s?.side}
      step={tour.at + 1}
      total={tour.steps.length}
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
      <Tooltip side="right" title="Take the tour" detail={disabled ? 'Add photos first' : 'Design, Settings and Share'} />
    </span>
  )
}
