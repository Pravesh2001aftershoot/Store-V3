import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { EnvelopeSimple, Eye, EyeSlash, GoogleLogo } from '@phosphor-icons/react'
import { Alert, Button, Field, IconButton } from '../../components/ui'
import { gallery as brand } from '../../data/gallery'
import { galleries } from '../../portfolio/data/portfolio'
import { ease } from '../components/ui'
import { DEMO, EMAIL_MAX, PASSWORD_MAX, PASSWORD_MIN, emailOk, signIn, signInWithGoogle, signUp, signedOutHere, useSession } from './auth'

// How long the pretend requests take, so the buttons' loading state shows.
const WAIT = 500

export const AUTH_PATHS = { 'sign-in': '/sign-in', 'sign-up': '/sign-up', forgot: '/forgot-password' }

/** Where to go after signing in: `?next=` when it's a dashboard path, else the dashboard. */
const nextPath = (params) => {
  const n = params.get('next')
  return n && n.startsWith('/dashboard') ? n : '/dashboard'
}

/** Keeps `?next=` when moving between sign in, create account and reset. */
const withNext = (to, params) => (params.get('next') ? `${to}?next=${encodeURIComponent(params.get('next'))}` : to)

/**
 * Puts the dashboard behind the pretend sign-in: with no session, it sends you to /sign-in, remembering
 * where you were going (`?next=`). A new account is sent to /welcome until it leaves it. Signing out sends you to a plain /sign-in; signing out in another tab
 * sends this one there too, keeping `?next=`.
 */
export function RequireAuth({ children }) {
  const session = useSession()
  const { pathname, search } = useLocation()
  if (!session) {
    const here = pathname + search
    const plain = signedOutHere() || here === '/dashboard' || here === '/dashboard/'
    return <Navigate to={plain ? '/sign-in' : `/sign-in?next=${encodeURIComponent(here)}`} replace />
  }
  // A new account sees the welcome screen first, until it's left (reloads too).
  if (session.welcome) return <Navigate to="/welcome" replace />
  return children
}

/**
 * The photographer's sign-in screens: `mode` 'sign-in' (/sign-in), 'sign-up' (/sign-up) or 'forgot'
 * (/forgot-password). Desktop and tablet: a portfolio photo on the left, the form on the right (480px,
 * 540px from 1024). Phones: the form alone. Signed in already: straight on to the dashboard.
 */
export default function AuthPage({ mode = 'sign-in' }) {
  const session = useSession()
  const [params] = useSearchParams()
  if (session) return <Navigate to={session.welcome ? '/welcome' : nextPath(params)} replace />
  return <AuthScreen mode={mode} />
}

/** The screen itself, without the signed-in redirect (Storybook renders this). */
export function AuthScreen({ mode = 'sign-in' }) {
  const [params] = useSearchParams()
  const photo = galleries[0]?.cover

  return (
    <div className="flex min-h-svh bg-surface-1">
      <div className="relative hidden flex-1 overflow-hidden bg-static-black md:block">
        {photo && (
          <motion.img
            src={photo.src}
            alt=""
            initial={{ scale: 1.06, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease }}
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-scrim-70 via-scrim-20 to-scrim-10" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-static-white">
          <p className="max-w-[420px] text-24-m">Deliver galleries, sell prints and design albums, all in one place.</p>
        </div>
      </div>

      <div className="flex w-full flex-col md:w-[480px] md:flex-none lg:w-[540px]">
        <header className="px-5 pt-6 md:px-10 md:pt-8">
          <img src={brand.logo} alt={brand.studio} className="h-5 w-auto select-none" draggable={false} />
        </header>
        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center px-5 py-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={mode} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3, ease }}>
              {mode === 'sign-up' ? <SignUpForm params={params} /> : mode === 'forgot' ? <ForgotForm params={params} /> : <SignInForm params={params} />}
            </motion.div>
          </AnimatePresence>
        </main>
        <p className="px-5 pb-6 text-center text-12-r text-type-3 md:pb-8">Prototype: accounts are saved in this browser only.</p>
      </div>
    </div>
  )
}

function Heading({ icon: Icon, title, body }) {
  return (
    <div className="mb-6">
      {Icon && (
        <span className="mb-5 grid h-12 w-12 place-items-center rounded-full bg-surface-2 text-type-0">
          <Icon size={24} />
        </span>
      )}
      <h1 className="text-24-m text-type-0">{title}</h1>
      {body && <p className="mt-1.5 text-14-r-p text-type-2">{body}</p>}
    </div>
  )
}

/** Runs `fn` after the pretend wait, unless the screen has gone by then. */
function useLater() {
  const t = useRef()
  useEffect(() => () => clearTimeout(t.current), [])
  return (fn) => { clearTimeout(t.current); t.current = setTimeout(fn, WAIT) }
}

function GoogleButton({ children, welcome = false }) {
  const [busy, setBusy] = useState(false)
  const later = useLater()
  return (
    <Button
      type="button"
      variant="outline"
      size="2xl"
      icon={GoogleLogo}
      status={busy ? 'loading' : undefined}
      className="w-full"
      onClick={() => { setBusy(true); later(() => signInWithGoogle({ welcome })) }}
    >
      {children}
    </Button>
  )
}

/** "or" between two rules, between two ways in (here, and the welcome screen's sample galleries). */
export function Or({ className = 'my-5' }) {
  return (
    <div className={`${className} flex items-center gap-3 text-12-r text-type-3`} role="separator">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

function PasswordField({ value, onChange, error, hint, label = 'Password', labelAside, autoComplete }) {
  const [shown, setShown] = useState(false)
  return (
    <Field
      label={label}
      labelAside={labelAside}
      type={shown ? 'text' : 'password'}
      size="xl"
      value={value}
      maxLength={PASSWORD_MAX}
      onChange={(e) => onChange(e.target.value)}
      autoComplete={autoComplete}
      error={error}
      hint={hint}
      trailing={<IconButton type="button" variant="ghost" size="sm" icon={shown ? EyeSlash : Eye} label={shown ? 'Hide password' : 'Show password'} onClick={() => setShown((s) => !s)} />}
    />
  )
}

function EmailField({ value, onChange, error }) {
  return (
    <Field
      label="Email"
      type="email"
      size="xl"
      inputMode="email"
      autoComplete="email"
      maxLength={EMAIL_MAX}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      error={error}
    />
  )
}

/** "New to Aftershoot? Create an account" under each form. */
function SwitchLine({ text, to, label }) {
  return (
    <p className="mt-6 text-center text-14-r text-type-2">
      {text}{' '}
      <Button as={Link} to={to} variant="link" size="lg">{label}</Button>
    </p>
  )
}

function SignInForm({ params }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const later = useLater()

  const submit = (e) => {
    e.preventDefault()
    setBusy(true)
    later(() => {
      const err = signIn(email, password)
      setError(err)
      setBusy(false)
    })
  }
  const edit = (set) => (v) => { set(v); setError(null) }

  return (
    <>
      <Heading title="Sign in" body="Welcome back. Sign in to your dashboard." />
      <Alert size="sm" cta="Fill in" onCta={() => { setEmail(DEMO.email); setPassword(DEMO.password); setError(null) }} className="mb-5">
        Demo account: {DEMO.email} · {DEMO.password}
      </Alert>
      <GoogleButton>Continue with Google</GoogleButton>
      <Or />
      <form onSubmit={submit} noValidate className="space-y-4">
        <EmailField value={email} onChange={edit(setEmail)} error={error?.field === 'email' ? error.message : null} />
        <PasswordField
          value={password}
          onChange={edit(setPassword)}
          autoComplete="current-password"
          error={error?.field === 'password' ? error.message : null}
          labelAside={<Button as={Link} to={withNext(AUTH_PATHS.forgot, params)} state={{ email }} variant="link" size="md">Forgot password?</Button>}
        />
        <Button type="submit" size="2xl" status={busy ? 'loading' : undefined} className="w-full">Sign in</Button>
      </form>
      <SwitchLine text="New to Aftershoot?" to={withNext(AUTH_PATHS['sign-up'], params)} label="Create an account" />
    </>
  )
}

function SignUpForm({ params }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const later = useLater()

  const submit = (e) => {
    e.preventDefault()
    setBusy(true)
    later(() => {
      const err = signUp(email, password)
      setError(err)
      setBusy(false)
    })
  }
  const edit = (set) => (v) => { set(v); setError(null) }

  return (
    <>
      <Heading title="Create your account" body="Deliver galleries, sell prints and design albums for your clients." />
      <GoogleButton welcome>Sign up with Google</GoogleButton>
      <Or />
      <form onSubmit={submit} noValidate className="space-y-4">
        <EmailField value={email} onChange={edit(setEmail)} error={error?.field === 'email' ? error.message : null} />
        <PasswordField
          value={password}
          onChange={edit(setPassword)}
          autoComplete="new-password"
          hint={`At least ${PASSWORD_MIN} characters`}
          error={error?.field === 'password' ? error.message : null}
        />
        <Button type="submit" size="2xl" status={busy ? 'loading' : undefined} className="w-full">Create account</Button>
      </form>
      <SwitchLine text="Already have an account?" to={withNext(AUTH_PATHS['sign-in'], params)} label="Sign in" />
    </>
  )
}

function ForgotForm({ params }) {
  const { state } = useLocation()
  const [email, setEmail] = useState(typeof state?.email === 'string' ? state.email : '')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(null)
  const later = useLater()

  const submit = (e) => {
    e.preventDefault()
    if (!emailOk(email)) return setError('Enter a valid email address')
    setBusy(true)
    later(() => { setBusy(false); setSent(email.trim()) })
  }

  if (sent) {
    return (
      <>
        <Heading icon={EnvelopeSimple} title="Check your email" body={`If an account uses ${sent}, a link to reset its password is on its way.`} />
        <Alert size="sm" className="mb-5">Prototype: no email is sent.</Alert>
        <Button as={Link} to={withNext(AUTH_PATHS['sign-in'], params)} variant="outline" size="2xl" className="w-full">Back to sign in</Button>
      </>
    )
  }

  return (
    <>
      <Heading title="Reset your password" body="Enter the email you sign in with and we'll send you a link to set a new password." />
      <form onSubmit={submit} noValidate className="space-y-4">
        <EmailField value={email} onChange={(v) => { setEmail(v); setError(null) }} error={error} />
        <Button type="submit" size="2xl" status={busy ? 'loading' : undefined} className="w-full">Send reset link</Button>
      </form>
      <SwitchLine text="Remembered it?" to={withNext(AUTH_PATHS['sign-in'], params)} label="Back to sign in" />
    </>
  )
}
