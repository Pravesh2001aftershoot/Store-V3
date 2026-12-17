import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Plus } from '@phosphor-icons/react'
import { Button, Eyebrow, SplitText } from '../../components/ui'
import { gallery as brand } from '../../data/gallery'
import { photos as engagementPhotos } from '../../gallery/data/photos'
import { SAMPLE_GALLERIES } from '../../data/sampleGalleries'
import { BottomCTA, SampleCard, ease } from '../components/ui'
import { usePhone } from '../lib/hooks'
import { finishWelcome, useSession } from './auth'
import { useNewGallery } from '../galleries/GalleryForm'
import { DEFAULT_GALLERY, galleryPath, useGalleries } from '../../data/galleries'

// The fan's sample galleries, left to right: the built-in genre samples (src/data/sampleGalleries.js)
// with Wedding in the middle, and the original sample (Lexie & Taylor, an engagement) when it's still
// in the photographer's list. Each card opens its gallery in a new tab on the sample tour.
const ORDER = ['sample-couple', 'sample-family', 'sample-wedding', DEFAULT_GALLERY, 'sample-portraits']
const ENGAGEMENT = {
  id: DEFAULT_GALLERY,
  label: 'Engagement',
  src: (engagementPhotos.find((p) => p.h > p.w) ?? engagementPhotos[0])?.src,
}
const GENRES = Object.fromEntries(SAMPLE_GALLERIES.map((g) => [g.meta.id, { id: g.meta.id, label: g.label, src: g.card.src }]))

/** The fan's cards: `[{ id, label, src }]`. `withEngagement` false leaves the original sample out. */
export function sampleCards(withEngagement = true) {
  return ORDER.map((id) => (id === DEFAULT_GALLERY ? (withEngagement ? ENGAGEMENT : null) : GENRES[id])).filter((c) => c?.src)
}

// Per card, left to right: horizontal offset (% of the row), tilt, drop. Five cards, or four.
const SPOTS = {
  5: [
    { left: -30, rotate: -10, y: 28 },
    { left: -15, rotate: -5, y: 8 },
    { left: 0, rotate: 0, y: 0 },
    { left: 15, rotate: 5, y: 8 },
    { left: 30, rotate: 10, y: 28 },
  ],
  4: [
    { left: -22.5, rotate: -7.5, y: 18 },
    { left: -7.5, rotate: -2.5, y: 3 },
    { left: 7.5, rotate: 2.5, y: 3 },
    { left: 22.5, rotate: 7.5, y: 18 },
  ],
}
// The opening reveal: how long the centred logo holds before it lifts away and the page rises in.
const INTRO_MS = 1300
const openSample = (id) => window.open(`${galleryPath(id)}?tour=sample`, '_blank', 'noopener')

/**
 * /welcome: shown once, right after Create account (or Sign up with Google), until one of its actions
 * is used. Signed out → /sign-in; already welcomed → the dashboard.
 */
export default function WelcomePage() {
  const session = useSession()
  const navigate = useNavigate()
  const newGallery = useNewGallery()
  const { galleries: list } = useGalleries()
  // Set while one of the actions is leaving, so the "already welcomed" redirect below doesn't
  // overtake its navigation.
  const leaving = useRef(false)
  if (!session) return <Navigate to="/sign-in" replace />
  if (!session.welcome && !leaving.current) return <Navigate to="/dashboard" replace />
  const leave = (go) => { leaving.current = true; finishWelcome(); go() }
  return (
    <WelcomeScreen
      email={session.email}
      samples={sampleCards(list.some((g) => g.id === DEFAULT_GALLERY))}
      onOpenSample={openSample}
      onCreate={() => leave(() => newGallery({ replace: true }))}
      onSkip={() => leave(() => {
        // The sample opens in a new tab with the sample banner; this tab moves on to Galleries.
        const sample = list.find((g) => g.id === DEFAULT_GALLERY) ?? list.find((g) => g.sample) ?? list[0]
        openSample(sample.id)
        navigate('/dashboard/galleries', { replace: true })
      })}
    />
  )
}

/**
 * The screen itself (Storybook renders this): the hero (eyebrow, heading, line, actions) and a fan of
 * sample galleries (`samples`, one `SampleCard` each; `onOpenSample(id)` opens one). On phones the
 * actions sit in a `BottomCTA`.
 *
 * It opens with a reveal (`intro`, on by default): the logo alone in the middle of a plain screen,
 * which fades and lifts away after 1.3s; then the header logo fades in and the page rises into place,
 * its parts arriving one after another. A click or a key skips the wait. Reduced motion skips it.
 */
export function WelcomeScreen({ email, samples = sampleCards(), onOpenSample, onCreate, onSkip, intro = true }) {
  const phone = usePhone()
  const reduced = useReducedMotion()
  const [revealing, setRevealing] = useState(intro && !reduced)
  useEffect(() => {
    if (!revealing) return
    const done = () => setRevealing(false)
    const t = setTimeout(done, INTRO_MS)
    window.addEventListener('keydown', done)
    return () => { clearTimeout(t); window.removeEventListener('keydown', done) }
  }, [revealing])
  const actions = (
    <>
      <Button variant="outline" size={phone ? '2xl' : 'xl'} onClick={onSkip}>View sample gallery</Button>
      <Button size={phone ? '2xl' : 'xl'} icon={Plus} onClick={onCreate}>Create your first gallery</Button>
    </>
  )

  return (
    // A full-height column: the hero is centred in the space under the header, and the 64px bottom padding
    // matches the 64px header, so it sits in the middle of the screen. Taller than the screen, it just scrolls.
    <div className="flex min-h-svh flex-col overflow-x-hidden bg-surface-0">
      <AnimatePresence>
        {revealing && (
          <motion.div
            key="intro"
            aria-hidden
            onClick={() => setRevealing(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.6, ease } }}
            exit={{ opacity: 0, y: -48, transition: { duration: 0.7, ease } }}
            className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center"
          >
            <img src={brand.logo} alt="" className="h-8 w-auto select-none md:h-10" draggable={false} />
          </motion.div>
        )}
      </AnimatePresence>
      {!revealing && <Page phone={phone} reduced={reduced} email={email} samples={samples} onOpenSample={onOpenSample} actions={actions} />}
    </div>
  )
}

/** Everything under the reveal. Mounted when the reveal ends, so each part's entrance plays then. */
function Page({ phone, reduced, email, samples, onOpenSample, actions }) {
  return (
    <>
      <motion.header
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease, delay: 0.2 }}
        className="flex h-16 shrink-0 items-center px-5 md:px-10"
      >
        <img src={brand.logo} alt={brand.studio} className="h-5 w-auto select-none" draggable={false} />
      </motion.header>

      <motion.main
        initial={{ y: reduced ? 0 : 64 }}
        animate={{ y: 0 }}
        transition={{ duration: 1.2, ease }}
        className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col justify-center px-5 pb-16 md:px-10"
      >
        <section className="flex flex-col items-center text-center">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
            <Eyebrow>Your account is ready</Eyebrow>
          </motion.div>
          <SplitText as="h1" text="Welcome to Galleries" delay={0.15} className="mt-3 text-30-m text-type-0 md:text-48-sb" />
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.45 }}
            className="mt-3 max-w-[520px] text-balance text-14-r-p text-type-2 md:text-16-r"
          >
            Deliver, share and sell your photos from one place. Here's what you can do.
          </motion.p>
          {!phone && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.6 }} className="mt-7 flex gap-3">
              {actions}
            </motion.div>
          )}
          {email && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: 0.75 }} className="mt-3 text-12-r text-type-3">
              Signed in as {email}
            </motion.p>
          )}
          <SampleFan samples={samples} onOpen={onOpenSample} reduced={reduced} phone={phone} />
        </section>
      </motion.main>

      <BottomCTA>{actions}</BottomCTA>
    </>
  )
}

/**
 * The sample galleries fanned like prints on a table: they rise in one after another (0.08s apart,
 * from the middle out), settle into their tilt, then drift up and down slowly, each on its own beat.
 * Hovering or focusing a card brings it to the front and lifts it 12px. A click opens that sample in
 * a new tab. With reduced motion they only fade in, and don't drift or lift. On phones, where a fanned
 * card would be too narrow to tap and read, they sit flat in a row that scrolls sideways instead.
 */
function SampleFan({ samples, onOpen, reduced, phone }) {
  const [lifted, setLifted] = useState(null)
  const spots = SPOTS[samples.length]
  if (!spots) return null
  const mid = (samples.length - 1) / 2
  const name = (c) => `Open the sample ${c.label.toLowerCase()} gallery in a new tab`
  const hint = (
    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: 1.2 }} className="mt-4 text-12-r text-type-3 md:mt-6">
      Open a sample to see a gallery as your clients do. It opens in a new tab.
    </motion.p>
  )
  if (phone) {
    return (
      <>
        <div role="group" aria-label="Sample galleries" className="-mx-5 mt-10 flex w-[calc(100%+40px)] snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-4 pt-1 [scrollbar-width:none]">
          {samples.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: reduced ? 0 : 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease, delay: 0.5 + i * 0.08 }}
              className="w-[136px] shrink-0 snap-start"
            >
              <SampleCard src={c.src} label={c.label} name={name(c)} onClick={() => onOpen?.(c.id)} />
            </motion.div>
          ))}
        </div>
        {hint}
      </>
    )
  }
  return (
    <>
      <div role="group" aria-label="Sample galleries" className="relative mt-10 h-[200px] w-full max-w-[720px] md:mt-12 md:h-[300px]">
        {samples.map((c, i) => {
          const s = spots[i]
          const order = Math.abs(i - mid)
          const up = lifted === c.id
          return (
            <motion.div
              key={c.id}
              initial={reduced ? { opacity: 0, x: '-50%', rotate: s.rotate, y: s.y } : { opacity: 0, x: '-50%', y: 140, rotate: 0, scale: 0.9 }}
              animate={{ opacity: 1, x: '-50%', y: s.y, rotate: s.rotate, scale: 1 }}
              transition={{ duration: 1, ease, delay: 0.5 + order * 0.08 }}
              className="absolute top-0 w-[30%] max-w-[180px]"
              style={{ left: `calc(50% + ${s.left}%)`, zIndex: up ? 20 : 10 - Math.ceil(order) }}
              onHoverStart={() => setLifted(c.id)}
              onHoverEnd={() => setLifted((l) => (l === c.id ? null : l))}
            >
              <motion.div animate={{ y: up && !reduced ? -12 : 0 }} transition={{ duration: 0.4, ease }}>
                <motion.div
                  animate={reduced ? undefined : { y: [0, -8, 0] }}
                  transition={{ duration: 5 + i * 0.6, ease: 'easeInOut', repeat: Infinity, delay: 1.6 + i * 0.3 }}
                >
                  <SampleCard
                    src={c.src}
                    label={c.label}
                    labelSide={i > mid ? 'right' : 'left'}
                    name={name(c)}
                    onClick={() => onOpen?.(c.id)}
                    onFocus={() => setLifted(c.id)}
                    onBlur={() => setLifted((l) => (l === c.id ? null : l))}
                  />
                </motion.div>
              </motion.div>
            </motion.div>
          )
        })}
      </div>
      {hint}
    </>
  )
}
