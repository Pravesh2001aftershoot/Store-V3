import { persisted, readJSON } from '../../lib/persisted'
import { gallery as brand } from '../../data/gallery'
import { accountEmail } from '../account/account'

// Pretend sign-in for the prototype. Accounts and the session live in this browser's localStorage only:
// nothing is sent anywhere, passwords are stored as typed, and anyone with the browser can read them.
// It exists so the sign-in, sign-up and reset flows can be shown and tested, not to protect anything.
//
//   store-v3:dash-users    [{ email, password, created }]   accounts made with Create account
//   store-v3:dash-session  { email, via: 'password' | 'google', at, welcome } | null   who is signed in;
//                          `welcome` is true from Create account until the welcome screen is left
//
// The demo account is built in (not stored), so a fresh browser can always get in.

export const PASSWORD_MIN = 8
export const EMAIL_MAX = 120
export const PASSWORD_MAX = 64

/** The built-in account: the dashboard photographer's email (the one the account menu has always shown). */
export const DEMO = { email: accountEmail(brand.photographer), password: 'aftershoot' }

export const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
const norm = (v) => v.trim().toLowerCase()

const usersStore = persisted('store-v3:dash-users', (k) => {
  const list = readJSON(k, [])
  return Array.isArray(list)
    ? list.filter((u) => u && typeof u.email === 'string' && typeof u.password === 'string').map((u) => ({ email: norm(u.email), password: u.password, created: Number(u.created) || 0 }))
    : []
})

const sessionStore = persisted('store-v3:dash-session', (k) => {
  const s = readJSON(k)
  return s && typeof s.email === 'string' ? { email: s.email, via: s.via === 'google' ? 'google' : 'password', at: Number(s.at) || 0, welcome: s.welcome === true } : null
})

/** The signed-in session `{ email, via, at, welcome }`, or null. */
export const useSession = () => sessionStore.use()[0]
export const getSession = () => sessionStore.get()

const findUser = (email) => {
  const e = norm(email)
  if (e === DEMO.email) return DEMO
  return usersStore.get().find((u) => u.email === e) ?? null
}

/** When an account was created (ms), or 0 for the demo account and unknown emails. */
export const accountCreated = (email) => findUser(email ?? '')?.created ?? 0

/** Whether an account (the demo one or a created one) uses this email. */
export const accountExists = (email) => !!findUser(email)

/**
 * Checks the email and password. Returns `{ field, message }` for the first problem, or null after
 * signing in. Fields: 'email' | 'password'.
 */
export function signIn(email, password) {
  if (!emailOk(email)) return { field: 'email', message: 'Enter a valid email address' }
  if (!password) return { field: 'password', message: 'Enter your password' }
  const user = findUser(email)
  if (!user) return { field: 'email', message: 'No account uses this email', missing: true }
  if (user.password !== password) return { field: 'password', message: 'Incorrect password' }
  leaving = false
  sessionStore.set({ email: user.email, via: 'password', at: Date.now() })
  return null
}

/** Creates an account and signs in. Returns `{ field, message }` for the first problem, or null. */
export function signUp(email, password) {
  if (!emailOk(email)) return { field: 'email', message: 'Enter a valid email address' }
  if (findUser(email)) return { field: 'email', message: 'An account already uses this email', exists: true }
  if (password.length < PASSWORD_MIN) return { field: 'password', message: `Use at least ${PASSWORD_MIN} characters` }
  const e = norm(email)
  usersStore.set((list) => [...list, { email: e, password, created: Date.now() }])
  leaving = false
  sessionStore.set({ email: e, via: 'password', at: Date.now(), welcome: true })
  return null
}

/**
 * "Continue with Google": no Google window in the prototype; it signs in to the demo account. From
 * Create account (`{ welcome: true }`) it's treated as a new account and opens the welcome screen.
 */
export function signInWithGoogle({ welcome = false } = {}) {
  leaving = false
  sessionStore.set({ email: DEMO.email, via: 'google', at: Date.now(), welcome })
}

/** Leaves the welcome screen for good: the dashboard opens normally from now on. */
export function finishWelcome() {
  sessionStore.set((s) => (s ? { ...s, welcome: false } : s))
}

// Set by signOut (in this tab) until the next sign-in, so the dashboard's guard goes to a plain /sign-in
// (no `?next=`): the next person to sign in starts at the dashboard, not on the last one's page.
let leaving = false
export const signedOutHere = () => leaving

export function signOut() {
  leaving = true
  sessionStore.set(null)
}
