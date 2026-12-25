import { useMemo, useState } from 'react'
import SignIn from '../../gallery/components/SignIn'
import { Button } from '../../components/ui'
import { resolveVisitor } from '../../gallery/lib/visitor'
import { defaults as accessDefaults } from '../../photographer-dashboard/gallery/access'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/SignIn.md?raw'
import { coverPhoto, gallery, overlayParameters, photos, withGallery } from './fixtures'

// Passwords and the approved email used by these stories (the photographer sets them in Settings).
const PASSWORD = 'golden26'
const SET_PASSWORD = 'family'
const APPROVED = { id: 'lexie', name: 'Lexie Morgan', email: 'lexie@example.com', phone: '' }

/**
 * Gallery settings (photographer-dashboard/gallery/access.js) for one sign-in setup, starting from the
 * dashboard's defaults. Every audience gets the same password so any role's password step can be passed.
 */
function accessFor({ mode = 'anyone', signIn = 'none', pin = false, face = false, scope = 'all', expired = false, singleLink = true, roles = ['client', 'guest', 'vendor'], setPin = null }) {
  const a = accessDefaults()
  a.mode = mode
  a.roles = roles
  a.singleLink = singleLink
  if (expired) a.expiry.all = '2026-01-15'
  Object.values(a.data).forEach((d) => {
    d.pin.value = PASSWORD
    d.approved.people = [APPROVED]
  })
  const d = a.data.anyone
  d.signIn = signIn
  d.pin.on = pin
  d.faceSearch = { on: face, scope }
  // A set link (`?set=portraits`) to a set with its own password: SET_PASSWORD.
  if (setPin) a.setRules = { Portraits: { pin: { on: true, value: SET_PASSWORD }, download: true, share: true, link: true } }
  return a
}

/**
 * SignIn with a working session: each step passed is saved and the next one shows, using the real
 * `resolveVisitor`. When none are left, a stand-in for the gallery offers to start again.
 */
function Demo({ access, roleParam = null, setParam = null }) {
  const [session, setRaw] = useState(null)
  const visitor = useMemo(
    () => resolveVisitor({ access, configured: true, embedded: false, roleParam, setParam, session }),
    [access, roleParam, setParam, session]
  )
  const setSession = (patch) => setRaw((s) => (patch == null ? null : { ...(s ?? {}), ...patch }))
  if (!visitor.expired && visitor.steps.length === 0) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-surface-1 px-5 text-center">
        <div className="w-full max-w-[400px]">
          <p className="text-24-m text-type-0">Signed in</p>
          <p className="mt-1.5 text-14-r-p text-type-2">The gallery opens here.</p>
          <Button variant="outline" size="2xl" className="mt-6 w-full" onClick={() => setRaw(null)}>Start again</Button>
        </div>
      </div>
    )
  }
  return <SignIn gallery={gallery} cover={coverPhoto} photos={photos} state={{ visitor, session, setSession }} />
}

const story = (setup, roleParam, setParam) => ({ render: () => <Demo access={accessFor(setup)} roleParam={roleParam} setParam={setParam} /> })

export default {
  title: 'Gallery/SignIn',
  component: SignIn,
  decorators: [withGallery],
  parameters: { ...specDocs(spec), ...overlayParameters(specDocs(spec).docs) },
  argTypes: {
    gallery: { control: false }, cover: { control: false }, photos: { control: false }, state: { control: false },
  },
}

export const Role = {
  name: 'Role (one link for every role)',
  ...story({ mode: 'roles' }),
}

export const EmailCollect = {
  name: 'Email (collected)',
  ...story({ signIn: 'collect' }),
}

export const EmailApproved = {
  name: `Email (approved list: ${APPROVED.email})`,
  ...story({ signIn: 'approved' }),
}

export const Password = {
  name: `Password (${PASSWORD})`,
  ...story({ pin: true }),
}

export const FaceScan = {
  name: 'Face scan (whole gallery)',
  ...story({ face: true }),
}

export const FaceScanOwn = {
  name: 'Face scan (only photos they’re in)',
  ...story({ face: true, scope: 'own' }),
}

export const Expired = {
  name: 'Expired link',
  ...story({ signIn: 'collect', expired: true }),
}

export const ClientLink = {
  name: 'Client link (approved email)',
  ...story({ mode: 'roles', singleLink: false }, 'client'),
}

export const GuestLink = {
  name: 'Guest link (email, then face scan)',
  ...story({ mode: 'roles', singleLink: false }, 'guest'),
}

export const VendorLink = {
  name: 'Vendor link',
  ...story({ mode: 'roles', singleLink: false }, 'vendor'),
}

export const EveryStep = {
  name: `Every step (email, password ${PASSWORD}, face scan)`,
  ...story({ signIn: 'collect', pin: true, face: true }),
}

export const Tablet = {
  name: 'Tablet',
  globals: { viewport: { value: 'tablet' } },
  ...story({ signIn: 'collect' }),
}

export const Phone = {
  name: 'Phone (photo on top)',
  globals: { viewport: { value: 'phone' } },
  ...story({ mode: 'roles' }),
}

export const PhonePassword = {
  name: 'Phone, password',
  globals: { viewport: { value: 'phone' } },
  ...story({ pin: true }),
}

export const SetPassword = {
  name: 'Set link with a set password',
  ...story({ pin: true, setPin: true }, null, 'portraits'),
}
