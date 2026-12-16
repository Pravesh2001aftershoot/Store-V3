import { useRef } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { BookOpen, ChartLineUp, Globe, Images, LockKey, Plus, Storefront } from '@phosphor-icons/react'
import { Button, Eyebrow, SplitText } from '../../components/ui'
import { gallery as brand } from '../../data/gallery'
import { galleries } from '../../portfolio/data/portfolio'
import { BottomCTA, ease } from '../components/ui'
import { usePhone } from '../lib/hooks'
import { finishWelcome, useSession } from './auth'

/** What Galleries offers, one card each. */
export const OFFERINGS = [
  { icon: Images, title: 'Client galleries', body: 'Deliver every shoot in a gallery that looks like you: collections, a designed cover, grid and footer, on any screen.' },
  { icon: LockKey, title: 'Private by design', body: 'Passwords, approved-client lists, roles for guests and vendors, face-scan sign-in and expiry dates.' },
  { icon: Storefront, title: 'A print store in every gallery', body: 'Clients order prints, wall art and digital downloads of their own photos. Fulfil them yourself or through a lab.' },
  { icon: BookOpen, title: 'Album designer', body: 'Auto-design an album from a gallery, send it for client review, resolve comments and send it to the lab.' },
  { icon: Globe, title: 'Portfolio and website', body: 'Show your best work on a portfolio and a one-page website, built from your galleries.' },
  { icon: ChartLineUp, title: 'Know what clients love', body: 'See who visited, and what they favourited, downloaded, shared and bought, gallery by gallery.' },
]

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
  // Set while one of the actions is leaving, so the "already welcomed" redirect below doesn't
  // overtake its navigation (and drop `state.newGallery`).
  const leaving = useRef(false)
  if (!session) return <Navigate to="/sign-in" replace />
  if (!session.welcome && !leaving.current) return <Navigate to="/dashboard" replace />
  const leave = (to, state) => { leaving.current = true; finishWelcome(); navigate(to, { replace: true, state }) }
  return (
    <WelcomeScreen
      email={session.email}
      onCreate={() => leave('/dashboard/galleries', { newGallery: true })}
      onSkip={() => leave('/dashboard')}
    />
  )
}

/**
 * The screen itself (Storybook renders this): the hero (eyebrow, heading, line, actions), a fan of
 * five portfolio photos, then the six offerings. On phones the actions sit in a `BottomCTA`.
 */
export function WelcomeScreen({ email, onCreate, onSkip }) {
  const phone = usePhone()
  const reduced = useReducedMotion()
  const actions = (
    <>
      <Button variant="outline" size={phone ? '2xl' : 'xl'} onClick={onSkip}>Go to dashboard</Button>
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

        <section className="mt-10 md:mt-16" aria-labelledby="welcome-offer">
          <h2 id="welcome-offer" className="text-center text-24-m text-type-0">What Galleries does for you</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 md:mt-8 md:gap-4 lg:grid-cols-3">
            {OFFERINGS.map((o, i) => (
              <motion.li
                key={o.title}
                initial={{ opacity: 0, y: reduced ? 0 : 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 0.7, ease, delay: 0.2 + (i % 3) * 0.08 }}
                whileHover={reduced ? undefined : { y: -3 }}
                className="rounded-2xl border border-border bg-surface-1 p-5"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-surface-2 text-type-0">
                  <o.icon size={20} />
                </span>
                <h3 className="mt-4 text-16-m text-type-0">{o.title}</h3>
                <p className="mt-1 text-14-r-p text-type-2">{o.body}</p>
              </motion.li>
            ))}
          </ul>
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
