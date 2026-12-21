import { useEffect, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Plus } from '@phosphor-icons/react'
import { Button, SplitText } from '../../components/ui'
import { gallery as brand } from '../../data/gallery'
import { SAMPLE_GALLERIES } from '../../data/sampleGalleries'
import { BottomCTA, SampleCard, ease } from '../components/ui'
import { usePhone } from '../lib/hooks'
import { finishWelcome, useSession } from './auth'
import { Or } from './AuthPage'
import { useNewGallery } from '../galleries/GalleryForm'
import { galleryPath } from '../../data/galleries'

// The fan's sample galleries, left to right: the built-in genre samples (src/data/sampleGalleries.js),
// Family, Wedding in the middle, Portraits. Each card opens its gallery in a new tab on the sample tour.
const ORDER = ['sample-family', 'sample-wedding', 'sample-portraits']
const GENRES = Object.fromEntries(SAMPLE_GALLERIES.map((g) => [g.meta.id, { id: g.meta.id, label: g.label, src: g.card.src }]))

/** The fan's cards: `[{ id, label, src }]`. */
export function sampleCards() {
  return ORDER.map((id) => GENRES[id]).filter((c) => c?.src)
}

// Per card, left to right: horizontal offset (% of the row), tilt, drop. Three cards.
const SPOTS = {
  3: [
    { left: -15, rotate: -6, y: 10 },
    { left: 0, rotate: 0, y: 0 },
    { left: 15, rotate: 6, y: 10 },
  ],
}
// The opening reveal: how long the centred logo holds before it lifts away and the page rises in.
const INTRO_MS = 1300
const openSample = (id) => window.open(`${galleryPath(id)}?tour=sample`, '_blank', 'noopener')

/**
 * /welcome: shown once, right after Create account (or Sign up with Google), until Create your first
 * gallery is used. Signed out → /sign-in; already welcomed → the dashboard.
 */
export default function WelcomePage() {
  const session = useSession()
  const newGallery = useNewGallery()
  // Set while Create your first gallery is leaving, so the "already welcomed" redirect below doesn't
  // overtake its navigation.
  const leaving = useRef(false)
  if (!session) return <Navigate to="/sign-in" replace />
  if (!session.welcome && !leaving.current) return <Navigate to="/dashboard" replace />
  const leave = (go) => { leaving.current = true; finishWelcome(); go() }
  return (
    <WelcomeScreen
      samples={sampleCards()}
      onOpenSample={openSample}
      onCreate={() => leave(() => newGallery({ replace: true }))}
    />
  )
}

/**
 * The screen itself (Storybook renders this): the centred hero (logo, heading, line, the Create your first gallery action) and a fan of
 * sample galleries (`samples`, one `SampleCard` each; `onOpenSample(id)` opens one). On phones the
 * action sits in a `BottomCTA`.
 *
 * It opens with a reveal (`intro`, on by default): the logo alone in the middle of a plain screen,
 * which fades and lifts away after 1.3s; then the page rises into place, the logo settling above the heading,
 * its parts arriving one after another. A click or a key skips the wait. Reduced motion skips it.
 */
export function WelcomeScreen({ samples = sampleCards(), onOpenSample, onCreate, intro = true }) {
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
  // The one action. The samples open from their cards.
  const actions = <Button size={phone ? '2xl' : 'xl'} icon={Plus} onClick={onCreate}>Create your first gallery</Button>

  return (
    // A full-height column with the hero and the fan centred in it. Taller than the screen, it just scrolls.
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
      {!revealing && <Page phone={phone} reduced={reduced} samples={samples} onOpenSample={onOpenSample} actions={actions} />}
    </div>
  )
}

/** Everything under the reveal. Mounted when the reveal ends, so each part's entrance plays then. */
function Page({ phone, reduced, samples, onOpenSample, actions }) {
  return (
    <>
      <motion.main
        initial={{ y: reduced ? 0 : 64 }}
        animate={{ y: 0 }}
        transition={{ duration: 1.2, ease }}
        className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col justify-center px-5 py-10 md:px-10"
      >
        <section className="flex flex-col items-center text-center">
          {/* The logo the reveal lifted away lands here, above the heading. */}
          <motion.img
            initial={{ opacity: 0, y: reduced ? 0 : -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
            src={brand.logo}
            alt={brand.studio}
            draggable={false}
            className="mb-6 h-6 w-auto select-none md:mb-8 md:h-7"
          />
          <SplitText as="h1" text="Welcome to Galleries" delay={0.15} className="text-30-m text-type-0 md:text-48-sb" />
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.45 }}
            className="mt-3 max-w-[520px] text-balance text-14-r-p text-type-2 md:text-16-r"
          >
            Deliver, share and sell your photos from one place. Here's what you can do.
          </motion.p>
          {!phone && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.6 }} className="mt-7">
              {actions}
            </motion.div>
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
  const heading = (
    <motion.div
      initial={{ opacity: 0, y: reduced ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease, delay: 0.45 }}
      className="mt-10 flex w-full max-w-[360px] flex-col items-center md:mt-12"
    >
      <Or className="w-full" />
      <p id="welcome-samples-heading" className="mt-4 text-14-m text-type-2">Explore sample galleries</p>
    </motion.div>
  )
  if (phone) {
    return (
      <>
        {heading}
        <div role="group" aria-labelledby="welcome-samples-heading" className="-mx-5 mt-4 flex w-[calc(100%+40px)] snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-4 pt-1 [scrollbar-width:none]">
          {samples.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: reduced ? 0 : 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease, delay: 0.5 + i * 0.08 }}
              className="w-[102px] shrink-0 snap-start"
            >
              <SampleCard src={c.src} label={c.label} name={name(c)} onClick={() => onOpen?.(c.id)} />
            </motion.div>
          ))}
        </div>
      </>
    )
  }
  return (
    <>
      {heading}
      <div role="group" aria-labelledby="welcome-samples-heading" className="relative mt-6 h-[150px] w-full max-w-[720px] md:mt-8 md:h-[225px]">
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
              className="absolute top-0 w-[22.5%] max-w-[135px]"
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
    </>
  )
}
