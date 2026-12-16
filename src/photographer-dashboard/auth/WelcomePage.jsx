import { useRef } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Plus } from '@phosphor-icons/react'
import { Button, Eyebrow, SplitText } from '../../components/ui'
import { gallery as brand } from '../../data/gallery'
import { galleries } from '../../portfolio/data/portfolio'
import { BottomCTA, ease } from '../components/ui'
import { usePhone } from '../lib/hooks'
import { finishWelcome, useSession } from './auth'
import { useNewGallery } from '../galleries/GalleryForm'
import { DEFAULT_GALLERY, galleryPath, useGalleries } from '../../data/galleries'

// One cover from each of the first five portfolio galleries, for the fan.
const FAN = galleries.slice(0, 5).map((g) => g.cover).filter(Boolean)
// Per card, left to right: horizontal offset (% of the row), tilt, drop.
const SPOT = [
  { left: -30, rotate: -10, y: 28 },
  { left: -15, rotate: -5, y: 8 },
  { left: 0, rotate: 0, y: 0 },
  { left: 15, rotate: 5, y: 8 },
  { left: 30, rotate: 10, y: 28 },
]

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
      onCreate={() => leave(() => newGallery({ replace: true }))}
      onSkip={() => leave(() => {
        // The sample opens in a new tab with the sample banner; this tab moves on to Galleries.
        const sample = list.find((g) => g.id === DEFAULT_GALLERY) ?? list.find((g) => g.sample) ?? list[0]
        window.open(`${galleryPath(sample.id)}?tour=sample`, '_blank', 'noopener')
        navigate('/dashboard/galleries', { replace: true })
      })}
    />
  )
}

/**
 * The screen itself (Storybook renders this): the hero (eyebrow, heading, line, actions), a fan of
 * five portfolio photos. On phones the actions sit in a `BottomCTA`.
 */
export function WelcomeScreen({ email, onCreate, onSkip }) {
  const phone = usePhone()
  const reduced = useReducedMotion()
  const actions = (
    <>
      <Button variant="outline" size={phone ? '2xl' : 'xl'} onClick={onSkip}>View sample gallery</Button>
      <Button size={phone ? '2xl' : 'xl'} icon={Plus} onClick={onCreate}>Create your first gallery</Button>
    </>
  )

  return (
    <div className="min-h-svh overflow-x-hidden bg-surface-0">
      <header className="flex h-16 items-center px-5 md:px-10">
        <img src={brand.logo} alt={brand.studio} className="h-5 w-auto select-none" draggable={false} />
      </header>

      <main className="mx-auto max-w-[1120px] px-5 pb-16 md:px-10">
        <section className="flex flex-col items-center pt-4 text-center md:pt-8">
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
          <PhotoFan reduced={reduced} />
        </section>

      </main>

      <BottomCTA>{actions}</BottomCTA>
    </div>
  )
}

/**
 * Five photos fanned like prints on a table: they rise in one after another (0.08s apart, from the
 * middle out), settle into their tilt, then drift up and down slowly, each on its own beat. With
 * reduced motion they only fade in and don't drift.
 */
function PhotoFan({ reduced }) {
  if (!FAN.length) return null
  return (
    <div className="relative mt-10 h-[200px] w-full max-w-[720px] md:mt-12 md:h-[300px]" aria-hidden>
      {FAN.map((p, i) => {
        const s = SPOT[i]
        const order = Math.abs(i - 2)
        return (
          <motion.div
            key={p.id}
            initial={reduced ? { opacity: 0, x: '-50%', rotate: s.rotate, y: s.y } : { opacity: 0, x: '-50%', y: 140, rotate: 0, scale: 0.9 }}
            animate={{ opacity: 1, x: '-50%', y: s.y, rotate: s.rotate, scale: 1 }}
            transition={{ duration: 1, ease, delay: 0.5 + order * 0.08 }}
            className="absolute top-0 w-[30%] max-w-[180px]"
            style={{ left: `calc(50% + ${s.left}%)`, zIndex: 10 - order }}
          >
            <motion.div
              animate={reduced ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 5 + i * 0.6, ease: 'easeInOut', repeat: Infinity, delay: 1.6 + i * 0.3 }}
              className="aspect-[4/5] overflow-hidden rounded-xl border-4 border-surface-1 bg-surface-2 shadow-lg"
            >
              <img src={p.src} alt="" className="h-full w-full object-cover" draggable={false} />
            </motion.div>
          </motion.div>
        )
      })}
    </div>
  )
}
