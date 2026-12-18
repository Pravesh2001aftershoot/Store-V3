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
// Use this as a template, and in any other gallery only while the account hasn't seen it. It follows the
// order of the work: make it yours (the four looks in Design), then the photographer opens Settings and
// Share themselves from the step rail (clicking the spotlit tab, or Next), publishes, and the last step
// points at the replay button. Every step's buttons are Next and Skip tour (the last says Done). Skip
// tour, Esc or Done ends it and marks it seen for the account; the Signpost button at the bottom of the
// step rail replays it from the start.

/** `{ [email]: 'done' }`: the accounts that finished or skipped the tour, in this browser. */
const seenStore = persisted('store-v3:dash-gallery-tour', (k) => {
  const v = readJSON(k)
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
})

/**
 * The steps, in order. `target` is a `data-tour` value in the page; `screen` is the gallery step the
 * step is shown on (the rail is on every step, so the replay step has none). `narrowSide`: the card's
 * side below 960px, where the target moves (Design's looks are a rail on the right when docked, a row of
 * chips above the preview otherwise). `opens`: the target is a rail tab the photographer clicks; opening
 * that screen, by the tab or by Next, moves the tour on. `action: 'publish'`: clicking the spotlit
 * Publish gallery or Next publishes the gallery and moves on; that step is left out when the gallery has
 * already been published once.
 */
export const TOUR = [
  {
    id: 'looks', screen: 'design', target: 'design-looks', side: 'left', narrowSide: 'bottom',
    title: 'Make it yours',
    body: 'Cover, Grid, Collection headings and Footer: pick one to change it, and the preview updates as you go.',
  },
  {
    id: 'open-settings', screen: 'design', target: 'step-settings', side: 'right', opens: 'settings',
    title: 'Open Settings',
    body: 'Click Settings to choose who can open the gallery, its link and expiry, and what visitors can do.',
  },
  {
    id: 'open-share', screen: 'settings', target: 'step-share', side: 'right', opens: 'share',
    title: 'Now explore Share',
    body: 'Access, Engagement and Privacy are all here whenever you need them. Click Share to publish the gallery and send it.',
  },
  {
    id: 'publish', screen: 'share', target: 'share-publish', side: 'bottom', action: 'publish',
    title: 'Publish this gallery',
    body: 'Your gallery is a draft until it’s published. Publish it here, or press Next, and it’s ready to share by link, email or QR code.',
  },
  {
    id: 'replay', target: 'tour-replay', side: 'right',
    title: 'Take the tour again anytime',
    body: 'That’s the tour. Start it again from this button at the bottom of the step rail.',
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
    if (s.screen && s.screen !== screen) navigate(`${base}/${s.screen}`)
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

  // The photographer clicked the spotlit tab (an `opens` step), or published from the spotlit button:
  // move on. Next gets here too, but by then `at` has already moved past the step.
  useEffect(() => {
    if (at !== null && steps[at]?.opens === screen) go(at + 1)
  }, [screen]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (at !== null && published && steps[at]?.action === 'publish') go(at + 1)
  }, [published]) // eslint-disable-line react-hooks/exhaustive-deps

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
      interactive={!!(s?.opens || s?.action)}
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
