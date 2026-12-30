import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowsClockwise, CaretDown, ChatCircleDots, Check, CopySimple, DotsThree, DownloadSimple, EnvelopeSimple, EyeSlash, FolderSimple, GearSix,
  Heart, ImageBroken, Info, LockSimple, MagnifyingGlass, Plus, ScanSmiley, ShareFat, Trash, UserFocus, X,
} from '@phosphor-icons/react'
import { Alert, Button, ChangeTable, Checkbox, ChoiceCard, ChoiceGroup, Chip, Field, IconButton, Select, Switch, Badge, Tooltip, Dialog } from '../../components/ui'
import { Segmented } from '../../gallery/templates/cover/controls'
import { notify } from '../../gallery/lib/actions'
import { cn } from '../../lib/utils'
import { galleryPath } from '../../data/galleries'
import { PageHeader, PriceInput, StickyBar, ease } from '../components/ui'
import SaveBar from '../components/SaveBar'
import { useLeaveGuard, usePhone } from '../lib/hooks'
import { useDraft } from '../../lib/useDraft'
import {
  WEB_EDGES, HIGH_EDGES, IMAGE_SIZES, edgeLabel, setRuleOf, setLinkSlug, LIMIT_MAX, LINK_HOST, MIN_ROLES, ROLES, accessChanges, emailSignIn, filterForced, initials, linkEnding,
  normalize, passwordClash, pinReason, randomPin, roleLabel, rolePlural, saveBlocker, setsOffCopy, setsTurnedOff, slugify, slugOf,
  useGalleryAccess,
} from './access'
import { PRESET_NAME_MAX, applyPreset, matchesPreset, nameTaken, presetDiffers, usePresets } from './presets'

// The settings, in the order they're listed (the sign-in method card comes first in Access).
// `rolesOnly`: only with role-based access. `clientOnly`: only on the Client role. `expands`: has options under it while on.
// `always`: no switch; always on, with its options always open (Set visibility).
const SETTINGS = [
  { id: 'pin', group: 'access', icon: LockSimple, title: 'Password protection', desc: 'Visitors enter a password to open the gallery.', expands: true },
  { id: 'faceSearch', group: 'access', icon: ScanSmiley, title: 'Face scan sign-in', desc: 'Visitors scan their face to sign in.', expands: true },
  { id: 'filterByFace', group: 'engagement', icon: UserFocus, title: 'Filter by face', desc: 'Visitors can show only the photos they’re in.' },
  { id: 'favoriting', group: 'engagement', icon: Heart, title: 'Favorites', desc: 'Visitors can mark their favorite photos.' },
  { id: 'comments', group: 'engagement', icon: ChatCircleDots, title: 'Comments', desc: 'Visitors can comment on photos.', rolesOnly: true },
  { id: 'hideImages', group: 'engagement', icon: EyeSlash, title: 'Hide photos', desc: 'Clients can hide photos. Photos they hide don’t show to guests or vendors.', clientOnly: true },
  { id: 'screenshot', group: 'privacy', icon: ImageBroken, title: 'Screenshot protection', desc: 'Photos blur if a visitor takes a screenshot.' },
  { id: 'downloads', group: 'privacy', icon: DownloadSimple, title: 'Downloads', desc: 'Visitors can download photos and videos.', expands: true },
  { id: 'sharing', group: 'privacy', icon: ShareFat, title: 'Sharing', desc: 'Visitors can share photos and videos.', expands: true },
  { id: 'sets', group: 'privacy', icon: FolderSimple, title: 'Sets', desc: 'Choose which sets show, and give a set its own password, downloads, sharing or link.', expands: true, always: true },
]
const GROUPS = [
  { id: 'access', title: 'Access' },
  { id: 'engagement', title: 'Engagement' },
  { id: 'privacy', title: 'Privacy' },
]
// Under Hide photos while it's off: turning it off doesn't unhide anything.
const HIDE_OFF_NOTE = 'Photos clients already hid stay hidden from guests and vendors. Clients can’t unhide them; only you can.'
const SIGN_IN_TERMS = 'sign-in method no sign-in needed collect email on sign-up approved only password only'
// The Sets card also answers to these (its old name and what each set can have).
const SETS_TERMS = 'set visibility set password set link'

/**
 * Step 3 — Settings. Who can open the gallery (anyone with the link, or by role) and what visitors
 * can do in it, grouped as Access, Engagement and Privacy. Edits stay a draft until Save. Dismiss and
 * Save sit at the top right of the page (pinned while it scrolls, off until there's a change); on phones
 * they're the bottom bar while there are unsaved changes. Leaving the step with unsaved changes asks
 * first (Leave without saving?). Save asks first only when access changes (Review access changes) or
 * every set was just turned off (Hide all images?); otherwise it saves.
 *
 * Preset: the gallery uses a settings preset (presets.js), picked in the card at the top (no "Edited" marker);
 * New preset is the first row of its dropdown, and Manage presets the gear icon beside it. Saving changes to settings the
 * preset keeps asks first whether to update the preset or save them as a new one (Save changes to the
 * preset?), before any of the dialogs above. Either way only this gallery changes now; galleries already
 * made keep their settings, and galleries made later start from the default preset.
 */
export default function SettingsStep({ ws }) {
  const [saved, setSaved] = useGalleryAccess()
  // Edits are a draft until Save (useDraft: follows saves from another tab while clean, warns before closing while dirty).
  const { draft, setDraft, dirty, reset } = useDraft(saved)
  // Leaving the step (another step, Back, the sidebar) with unsaved changes asks first (Leave without saving?).
  const leaveGuard = useLeaveGuard(dirty)
  const phone = usePhone()
  const [role, setRole] = useState(saved.roles[0])
  const [query, setQuery] = useState('')
  const [closed, setClosed] = useState({}) // group id → collapsed
  const [adding, setAdding] = useState(false)
  const [tried, setTried] = useState(false) // Save was pressed while blocked: show the problem in red
  const [review, setReview] = useState(null) // { kind: 'access' | 'sets', rows, total, setsOff } while a Save dialog is open
  const [setOpen, setSetOpen] = useState(null) // the set whose Set settings dialog is open (its title)
  const [managing, setManaging] = useState(false) // Manage presets is open
  const [creating, setCreating] = useState(false) // New preset is open
  const presets = usePresets()
  const preset = presets.list.find((p) => p.id === draft.preset) ?? null
  const blocker = saveBlocker(draft)
  const title = ws.gallery.title
  const sets = ws.sections.map((x) => x.title)

  const roles = draft.mode === 'roles'
  const activeRole = draft.roles.includes(role) ? role : draft.roles[0]
  const aud = roles ? activeRole : 'anyone'
  const cur = draft.data[aud]

  const edit = (fn) => setDraft((d) => { const n = structuredClone(d); fn(n); return normalize(n) })
  const editCur = (fn) => edit((n) => fn(n.data[aud], n))

  const forced = filterForced(cur)
  const locked = (id) => (id === 'pin' && !!pinReason(draft, aud)) || (id === 'filterByFace' && forced !== null)
  const toFace = () => document.getElementById('setting-faceSearch')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  const lockNote = (id) => {
    if (id === 'pin') {
      return pinReason(draft, aud) === 'password'
        ? 'Required with Password only sign-in.'
        : 'Required: more than one role on the shared link signs in without an approved list, so each needs its own password.'
    }
    return (
      <>
        {forced ? 'On' : 'Off'} because of{' '}
        <button type="button" onClick={toFace} className="text-type-0 underline underline-offset-2">Face scan sign-in</button>
        {' '}→ {forced ? 'Whole gallery' : 'Only photos they’re in'}.
      </>
    )
  }
  const isOn = (id) => (id === 'filterByFace' && forced !== null ? forced : locked(id) || cur[id].on)
  const noteFor = (s) => (locked(s.id) ? lockNote(s.id) : s.id === 'hideImages' && !cur.hideImages.on ? HIDE_OFF_NOTE : null)

  const toggle = (id, on) => editCur((d) => {
    d[id].on = on
    if (!on) return
    if (id === 'sharing') { d.sharing.image = true; d.sharing.video = true }
    if (id === 'downloads') {
      d.downloads.image.on = true
      d.downloads.video.on = true
      if (!IMAGE_SIZES.some((z) => d.downloads.image.sizes[z.id])) d.downloads.image.sizes.web = true
    }
  })

  const q = query.trim().toLowerCase()
  const visible = (s) =>
    (!s.rolesOnly || roles) && (!s.clientOnly || (roles && aud === 'client')) && (!q || s.title.toLowerCase().includes(q) || (s.id === 'sets' && SETS_TERMS.includes(q)))
  const signInVisible = !q || SIGN_IN_TERMS.includes(q)

  // Save: blocked → open the audience with the problem and mark it red. Access changes → Review access
  // changes; every set just turned off (and no access change) → Hide all images?; anything else saves.
  // `action`: what Save changes to the preset first: `{ kind: 'update' }`, `{ kind: 'new', name, makeDefault }` or null.
  const confirmSave = (action) => {
    let next = draft
    if (action?.kind === 'update') {
      presets.update(preset.id, draft)
      notify(`Settings saved · “${preset.name}” updated`)
    } else if (action?.kind === 'new') {
      const p = presets.create(action.name, draft, action.makeDefault)
      next = { ...draft, preset: p.id }
      notify(`Settings saved as “${p.name}”`)
    } else {
      notify('Settings saved')
    }
    setSaved(next)
    setDraft(next)
    setReview(null)
    setTried(false)
  }
  // After the preset question (or without it): access changes → Review access changes; every set just
  // turned off → Hide all images?; else save.
  const proceed = (action) => {
    const { rows, total } = accessChanges(saved, draft, title)
    const off = setsTurnedOff(saved, draft, sets)
    const setsOff = off.length ? setsOffCopy(draft, off) : null
    if (rows.length) setReview({ kind: 'access', rows, total, setsOff, action })
    else if (setsOff) setReview({ kind: 'sets', setsOff, action })
    else confirmSave(action)
  }
  const save = () => {
    if (blocker) {
      setTried(true)
      if (blocker.aud && blocker.aud !== 'anyone') setRole(blocker.aud)
      if (blocker.field === 'pin' || blocker.field === 'sizes') setQuery('')
      if (blocker.field === 'setPin') setSetOpen(blocker.set)
      return
    }
    // Changed something the preset keeps, and it no longer matches the preset: ask what to do with the preset.
    if (preset && presetDiffers(saved, draft) && !matchesPreset(draft, preset)) setReview({ kind: 'preset' })
    else proceed(null)
  }
  // Picking a preset puts its settings in the draft (Save keeps them); what belongs to this gallery stays.
  const pickPreset = (id) => {
    const p = presets.list.find((x) => x.id === id)
    if (!p) return
    setDraft((d) => applyPreset(d, p))
    notify(`“${p.name}” applied. Save to keep it.`)
  }
  // New preset: saves this page's settings (saved or not) as a preset, and this gallery switches to it (Save keeps it).
  const createPreset = ({ name, makeDefault }) => {
    const p = presets.create(name, draft, makeDefault)
    setDraft((d) => ({ ...d, preset: p.id }))
    setCreating(false)
    notify(`“${p.name}” preset created. Save to use it for this gallery.`)
  }
  const dismiss = () => { reset(); setTried(false) }
  const showError = (field) => tried && blocker?.field === field && (blocker.aud === null || blocker.aud === aud)

  const slug = slugOf(draft, title)
  const setSlug = (v) => edit((n) => { n.slug = { custom: true, value: slugify(v) } })
  const setExpiry = (v) => edit((n) => { n.expiry.all = v })
  const links = !roles || draft.singleLink
    ? [{ key: 'all', label: roles ? 'Gallery link · all roles' : 'Gallery link' }]
    : draft.roles.map((r) => ({ key: r, label: `${roleLabel(r)} link` }))

  return (
    <div className="mx-auto max-w-[760px] px-4 pb-16 pt-6 max-sm:pb-56 md:px-6 md:pt-10">
      {/* Tablet/desktop: Dismiss and Save stay at the top right, pinned while the page scrolls (off until
          there's a change). Phones: they're the bottom bar (SaveBar) while there are unsaved changes. */}
      <StickyBar className="-mt-6 py-3 md:-mx-6 md:-mt-10 md:px-6 md:pt-10">
        <PageHeader
          title="Gallery settings"
          className="sm:items-center"
          actions={!phone && (
            <>
              {dirty && (
                <span role="status" className={cn('mr-2 flex items-center gap-2 text-13-m', tried && blocker ? 'text-type-error' : 'text-type-2')}>
                  <span className={cn('h-1.5 w-1.5 rounded-full', tried && blocker ? 'bg-(--ui--surface-dash-save-dot-blocker)' : 'bg-(--ui--surface-dash-save-dot)')} />
                  {tried && blocker ? blocker.message : 'Unsaved changes'}
                </span>
              )}
              <Button variant="outline" size="md" onClick={dismiss} disabled={!dirty}>Dismiss</Button>
              <Button size="md" onClick={save} disabled={!dirty}>Save</Button>
            </>
          )}
        />
      </StickyBar>

      {/* Preset: which saved settings this gallery uses. Whether to update it or save a new one is asked on Save. */}
      <div className="mt-6 rounded-2xl border border-border bg-surface-1 p-4 md:p-5">
        <p className="mb-1.5 text-12-m text-type-2">Preset</p>
        <div className="flex items-center gap-2">
          <Select
            label="Settings preset"
            value={draft.preset}
            placeholder="No preset"
            onChange={pickPreset}
            action={{ label: 'New preset', icon: Plus, onClick: () => setCreating(true) }}
            options={presets.list.map((p) => ({ value: p.id, label: p.id === presets.defaultId ? `${p.name} · Default` : p.name }))}
            className="min-w-0 flex-1"
          />
          <IconButton variant="outline" size="lg" label="Manage presets" onClick={() => setManaging(true)}>
            <GearSix size={20} />
          </IconButton>
        </div>
        <p className="mt-1.5 text-12-r text-type-3">
          {preset
            ? 'Covers both access modes and what visitors can do. Links, expiry, approved people, passwords and sets stay with this gallery.'
            : 'This gallery’s preset was deleted. Pick one, or save these settings as a new preset.'}
        </p>
      </div>

      {/* Who can open it */}
      <div className="mt-6 rounded-2xl border border-border bg-surface-1 p-4 md:p-5">
        <div>
          <Segmented
            label="Who can open this gallery"
            value={draft.mode}
            onChange={(mode) => edit((n) => { n.mode = mode })}
            options={[
              { id: 'anyone', label: 'Anyone with the link', hint: 'One link for everyone. Choose how visitors sign in below.' },
              { id: 'roles', label: 'By role', hint: 'Clients, guests and vendors each get their own access and permissions.' },
            ]}
          />
        </div>

        {roles && (
          <div className="mt-5 border-t border-border pt-5">
            <p className="text-13-m text-type-0">Roles <span className="text-12-r text-type-3">· at least {MIN_ROLES}</span></p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {ROLES.map((r) => {
                const on = draft.roles.includes(r.id)
                if (!on) {
                  return (
                    <Chip key={r.id} onClick={() => { edit((n) => { n.roles.push(r.id) }); setRole(r.id); notify(`${r.label} role added`) }}>
                      <Plus size={16} /> {r.label}
                    </Chip>
                  )
                }
                const keep = draft.roles.length <= MIN_ROLES
                return (
                  <span key={r.id} className="flex h-9 items-center gap-1 rounded-full bg-primary pl-3.5 pr-1.5 text-13-m text-primary-foreground">
                    {r.label}
                    <button
                      type="button"
                      disabled={keep}
                      aria-label={`Remove ${r.label} role`}
                      onClick={() => edit((n) => { n.roles = n.roles.filter((x) => x !== r.id) })}
                      className="grid h-6 w-6 place-items-center rounded-full transition hover:bg-static-white-20 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <X size={12} />
                      <Tooltip title={keep ? `Role-based access needs at least ${MIN_ROLES} roles` : undefined} />
                    </button>
                  </span>
                )
              })}
            </div>
            <div className="mt-4">
              <Checkbox checked={draft.singleLink} onChange={(v) => edit((n) => { n.singleLink = v })}>One link for all roles</Checkbox>
              <p className="ml-7 mt-1 text-12-r text-type-3">
                {draft.singleLink
                  ? 'Everyone opens the same link and picks their role. When more than one role signs in without an approved list, each needs its own password.'
                  : 'Each role gets its own link to share.'}
              </p>
            </div>
          </div>
        )}

        <div className="mt-5 space-y-4 border-t border-border pt-5">
          {links.map((l) => (
            <LinkRow
              key={l.key}
              label={l.label}
              slug={slug}
              ending={linkEnding(draft, l.key)}
              onSlug={setSlug}
              error={showError('slug') || (draft.slug.custom && !draft.slug.value.replace(/-/g, ''))}
              expiry={links.length === 1 ? draft.expiry.all : undefined}
              onExpiry={setExpiry}
            />
          ))}
          {/* A link per role: still one expiry date, for every link. */}
          {links.length > 1 && (
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
              {/* Left column: lines up with, and matches the width of, the link fields above. */}
              <ExpiryField label="Gallery expires · all links" value={draft.expiry.all} onChange={setExpiry} />
            </div>
          )}
        </div>
      </div>

      {/* What visitors can do */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        {roles && (
          <div className="sm:w-[320px]">
            <Segmented value={aud} onChange={setRole} options={draft.roles.map((r) => ({ id: r, label: rolePlural(r) }))} />
          </div>
        )}
        <Field size="md" corner="pill" icon={MagnifyingGlass} type="search" value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')} placeholder="Search settings" aria-label="Search settings" className="min-w-0 flex-1" />
      </div>
      {roles && <p className="mt-2 text-12-r text-type-3">Showing what {rolePlural(aud).toLowerCase()} can do. Each role keeps its own settings.</p>}

      <div className="mt-4">
        {GROUPS.map((g) => {
          const cards = SETTINGS.filter((s) => s.group === g.id && visible(s))
          const pair = g.id === 'access' && signInVisible
          if (!cards.length && !pair) return null
          // Set visibility has no switch, so it isn't counted.
          const counted = cards.filter((s) => !s.always)
          const onCount = counted.filter((s) => isOn(s.id)).length + (pair && cur.signIn !== 'none' ? 1 : 0)
          const open = !!q || !closed[g.id]
          return (
            <section key={g.id} className="border-t border-border first:border-t-0">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setClosed((c) => ({ ...c, [g.id]: !c[g.id] }))}
                className="group flex h-14 w-full items-center gap-3 text-left"
              >
                <span className="flex-1 text-11-sb uppercase text-type-2 transition group-hover:text-type-0">{g.title}</span>
                <span className="text-12-r text-type-3">{onCount} of {counted.length + (pair ? 1 : 0)} on</span>
                <CaretDown size={16} className={cn('text-type-2 transition-transform duration-300', open && 'rotate-180')} />
              </button>
              <Collapse open={open}>
                <div className="space-y-3 pb-6">
                  {pair && <SignInChoice d={cur} role={aud} onMode={(m) => editCur((d) => { d.signIn = m })} onAdd={() => setAdding(true)} onRemove={(id) => editCur((d) => { d.approved.people = d.approved.people.filter((p) => p.id !== id) })} />}
                  {cards.map((s) => (
                    <SettingCard
                      key={s.id}
                      id={`setting-${s.id}`}
                      setting={s}
                      on={s.always || isOn(s.id)}
                      locked={locked(s.id)}
                      note={noteFor(s)}
                      onChange={(on) => toggle(s.id, on)}
                    >
                      {s.expands && <Options id={s.id} d={cur} aud={aud} editCur={editCur} pinError={showError('pin')} clash={roles ? passwordClash(draft, aud) : null} sizesError={showError('sizes')} sets={sets} setRules={draft} onSetSettings={setSetOpen} />}
                    </SettingCard>
                  ))}
                </div>
              </Collapse>
            </section>
          )
        })}
        {GROUPS.every((g) => !SETTINGS.some((s) => s.group === g.id && visible(s))) && !signInVisible && (
          <p className="py-10 text-center text-14-r text-type-3">No settings match “{query.trim()}”.</p>
        )}
      </div>

      {phone && <SaveBar show={dirty} blocker={tried ? blocker?.message : null} onSave={save} onDismiss={dismiss} />}
      <LeaveWithoutSaving open={!!leaveGuard.pending} onStay={leaveGuard.stay} onLeave={leaveGuard.leave} />
      <SetSettings
        title={setOpen}
        rule={setOpen ? setRuleOf(draft, setOpen) : null}
        url={setOpen ? `${window.location.origin}${galleryPath(ws.gallery.id)}?set=${setLinkSlug(setOpen)}` : ''}
        pinError={tried && blocker?.field === 'setPin' && blocker.set === setOpen}
        onChange={(fn) => edit((n) => { const r = setRuleOf(n, setOpen); fn(r); n.setRules[setOpen] = r })}
        onClose={() => setSetOpen(null)}
      />
      <PresetPrompt
        open={review?.kind === 'preset'}
        preset={preset}
        isDefault={preset?.id === presets.defaultId}
        list={presets.list}
        onCancel={() => setReview(null)}
        onSave={(action) => { setReview(null); proceed(action) }}
      />
      <NewPreset open={creating} list={presets.list} onCancel={() => setCreating(false)} onCreate={createPreset} />
      <ManagePresets open={managing} onOpenChange={setManaging} presets={presets} />
      <ReviewAccess review={review?.kind === 'access' ? review : null} onCancel={() => setReview(null)} onSave={() => confirmSave(review.action)} />
      <HideAllImages copy={review?.kind === 'sets' ? review.setsOff : null} onCancel={() => setReview(null)} onSave={() => confirmSave(review.action)} />
      <PersonModal
        open={adding}
        onOpenChange={setAdding}
        title={`Add ${roleLabel(aud).toLowerCase()}`}
        onAdd={(p) => { editCur((d) => { d.approved.people.push(p) }); notify(`${p.name} added`) }}
      />
    </div>
  )
}

/**
 * A gallery link, `gallery.aftershoot.com/` + gallery name + ending, with Copy, and beside it the
 * gallery's expiry date when `expiry` is given (one link). Only the gallery name (highlighted) can be
 * edited; it's shared by every link of the gallery.
 */
function LinkRow({ label, slug, ending, onSlug, error, expiry, onExpiry }) {
  const url = `https://${LINK_HOST}${slug}${ending}`
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); notify('Link copied') } catch { notify('Couldn’t copy — select the link and copy it') }
  }
  return (
    // Always the same two columns, so every link field is the same width with or without a date beside it.
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
      <div className="min-w-0">
        <p className="mb-1.5 text-12-m text-type-2">{label}</p>
        <div className={cn('flex h-10 items-center rounded-full border bg-surface-0 pl-4 pr-1 transition focus-within:border-edge-0', error ? 'border-destructive' : 'border-input')}>
          <span className="flex min-w-0 flex-1 items-center text-13-r text-type-3">
            <span className="min-w-0 shrink truncate">{LINK_HOST}</span>
            {/* Fills the space left in the field and keeps that width; a long name scrolls inside it. */}
            <input
              value={slug}
              onChange={(e) => onSlug(e.target.value)}
              size={1}
              aria-label="Gallery name in the link"
              spellCheck={false}
              className="min-w-[6ch] flex-1 rounded-md bg-surface-2 px-1 py-0.5 text-13-m text-type-0 outline-none"
            />
            <span className="shrink-0">{ending}</span>
          </span>
          <IconButton variant="clear" size="sm" label={`Copy ${label.toLowerCase()}`} onClick={copy}><CopySimple size={16} /></IconButton>
        </div>
        {error && <p className="mt-1.5 text-12-r text-type-error">Enter a gallery name: lowercase letters, numbers and hyphens.</p>}
      </div>
      {expiry !== undefined && <ExpiryField label="Expires" value={expiry} onChange={onExpiry} />}
    </div>
  )
}

/** The gallery's one expiry date (today or later); empty reads "never". */
function ExpiryField({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-12-m text-type-2">{label} {value ? '' : <span className="text-type-3">· never</span>}</span>
      <Field size="md" corner="pill" variant="subtle" type="date" value={value} min={new Date().toISOString().slice(0, 10)} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

/** A setting: icon, title and description, a switch (none when `always`), and its options underneath while on. */
function SettingCard({ id, setting: s, on, locked, note, onChange, children }) {
  const Icon = s.icon
  return (
    <div id={id} className="scroll-mt-24 rounded-2xl border border-border bg-surface-1 p-4">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2 text-type-1"><Icon size={20} /></span>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-14-m text-type-0">{s.title}</p>
          <p className="mt-0.5 text-13-r text-type-2">{s.desc}</p>
          {note && <p className="mt-1 text-12-r text-type-3">{note}</p>}
        </div>
        {!s.always && <span className="pt-1.5"><Switch checked={on} disabled={locked} onChange={onChange} label={s.title} /></span>}
      </div>
      <Collapse open={on && !!children}>
        <div className="mt-4 space-y-4 border-t border-border pt-4 sm:ml-12">{children}</div>
      </Collapse>
    </div>
  )
}

/** The options under a setting that's on. */
function Options({ id, d, aud, editCur, pinError, clash, sizesError, sets, setRules, onSetSettings }) {
  if (id === 'pin') {
    const empty = !d.pin.value
    // Red: another role already uses it, or Save was pressed without one.
    const message = clash
      ? `${rolePlural(clash)} already use this password. Choose a different one.`
      : pinError && empty ? 'Enter 1–20 letters or numbers to save.' : null
    return (
      <label className="block">
        <span className="mb-1.5 block text-12-m text-type-2">Password</span>
        <Field
          size="md"
          corner="pill"
          variant="subtle"
          autoComplete="off"
          spellCheck={false}
          value={d.pin.value}
          onChange={(e) => { const v = e.target.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 20); editCur((x) => { x.pin.value = v }) }}
          placeholder="1–20 letters or numbers"
          aria-label="Password"
          aria-invalid={!!message}
          error={!!message}
          className="w-[240px] max-sm:w-full"
        />
        {message
          ? <span className="mt-1.5 block text-12-r text-type-error">{message}</span>
          : aud !== 'anyone' && <span className="mt-1.5 block text-12-r text-type-3">Must be different from the other roles’ passwords.</span>}
      </label>
    )
  }
  if (id === 'faceSearch') {
    return (
      <Radios
        label="Face scan options"
        hideLabel
        value={d.faceSearch.scope}
        onChange={(v) => editCur((x) => { x.faceSearch.scope = v })}
        options={[
          { id: 'all', label: 'Whole gallery', tag: 'Filter Face On', info: 'Visitors browse every photo and can filter to the ones they’re in.' },
          { id: 'own', label: 'Only photos they’re in', tag: 'Filter Face Off', info: 'Visitors only see the sets and photos they appear in, so there’s nothing to filter.' },
        ]}
      />
    )
  }
  if (id === 'downloads') {
    const dl = d.downloads
    return (
      <>
        <p className="rounded-xl bg-surface-2 px-3 py-2.5 text-12-r-p text-type-2">These rules apply to every download: one photo, a selection or the whole gallery.</p>
        <div>
          <Checkbox checked={dl.pin.on} onChange={(v) => editCur((x) => { x.downloads.pin.on = v; if (v && !x.downloads.pin.code) x.downloads.pin.code = randomPin() })}>
            Require a download PIN <Badge size="md" tone="muted" className="ml-1">Optional</Badge>
          </Checkbox>
          {dl.pin.on && (
            <div className="ml-7 mt-2.5">
              <div className="flex items-center gap-1">
                <span className="flex h-10 items-center rounded-full border border-input bg-surface-0 px-4 text-16-m tabular-nums tracking-widest text-type-0">{dl.pin.code}</span>
                <IconButton variant="clear" size="lg" label="Copy download PIN" onClick={async () => { try { await navigator.clipboard.writeText(dl.pin.code); notify('Download PIN copied') } catch { notify('Couldn’t copy the PIN') } }}><CopySimple size={16} /></IconButton>
                <IconButton variant="clear" size="lg" label="New download PIN" onClick={() => { editCur((x) => { x.downloads.pin.code = randomPin() }); notify('New download PIN made') }}><ArrowsClockwise size={16} /></IconButton>
              </div>
              <p className="mt-1.5 text-12-r text-type-3">Visitors enter this PIN before they can download.</p>
            </div>
          )}
        </div>
        <div>
          <Checkbox checked={dl.personalUse} onChange={(v) => editCur((x) => { x.downloads.personalUse = v })}>
            Personal use only <Badge size="md" tone="muted" className="ml-1">Optional</Badge>
          </Checkbox>
          <p className="ml-7 mt-1 text-12-r text-type-3">Before their first download, visitors agree to use photos for personal, non-commercial use only. They’re asked to contact you for commercial use.</p>
        </div>
        <div className="border-t border-border pt-4">
          <Checkbox checked={dl.image.on} onChange={(v) => editCur((x) => { x.downloads.image.on = v })}>Photo downloads</Checkbox>
          {dl.image.on && (
            <div className="ml-7 mt-3 space-y-3">
              <div>
                <p className="mb-2 text-12-m text-type-2">Sizes</p>
                <div className="flex flex-wrap gap-2">
                  {IMAGE_SIZES.map((z) => (
                    <Chip key={z.id} selected={dl.image.sizes[z.id]} aria-pressed={dl.image.sizes[z.id]} onClick={() => editCur((x) => { x.downloads.image.sizes[z.id] = !x.downloads.image.sizes[z.id] })}>
                      {dl.image.sizes[z.id] ? <Check size={16} weight="bold" /> : <Plus size={16} />} {z.label}
                    </Chip>
                  ))}
                </div>
                {!IMAGE_SIZES.some((z) => dl.image.sizes[z.id]) && <p className={cn('mt-1.5 text-12-r', sizesError ? 'text-type-error' : 'text-type-warning')}>Pick at least one size.</p>}
              </div>
              {dl.image.sizes.web && <WebSizeOptions web={dl.image.web} edit={(fn) => editCur((x) => fn(x.downloads.image.web))} />}
              {dl.image.sizes.high && (
                <ResolutionSelect label="High res resolution" edges={HIGH_EDGES} value={dl.image.high.edge} onChange={(v) => editCur((x) => { x.downloads.image.high.edge = v })} />
              )}
              <LimitField
                label="Download limit"
                disabled={!emailSignIn(d)}
                hint={!emailSignIn(d)
                  ? `Limits count per visitor email. To set one, choose ${aud === 'anyone' ? 'Collect email on sign-up or Approved clients only' : `Collect email on sign-up or Approved ${rolePlural(aud).toLowerCase()} only`} under sign-in.`
                  : 'Most photos each visitor can download (per email).'}
                value={dl.image.limit}
                onChange={(v) => editCur((x) => { x.downloads.image.limit = v })}
              />
            </div>
          )}
        </div>
        <div className="border-t border-border pt-4">
          <Checkbox checked={dl.video.on} onChange={(v) => editCur((x) => { x.downloads.video.on = v })}>Video downloads</Checkbox>
        </div>
      </>
    )
  }
  if (id === 'sharing') {
    return (
      <div className="space-y-3">
        <Checkbox checked={d.sharing.image} onChange={(v) => editCur((x) => { x.sharing.image = v })}>Photo sharing</Checkbox>
        <Checkbox checked={d.sharing.video} onChange={(v) => editCur((x) => { x.sharing.video = v })}>Video sharing</Checkbox>
      </div>
    )
  }
  if (id === 'sets') {
    if (!sets.length) return <p className="text-center text-13-r text-type-3">No sets yet. Add them in Photos.</p>
    return (
      <div className="space-y-3">
        {/* The checkbox is this audience's visibility; ⋯ opens the set's own rules, the same for everyone. */}
        {sets.map((t) => {
          const shown = !d.sets.hidden.includes(t)
          const r = setRuleOf(setRules, t)
          const tags = [r.pin.on && 'Password', !r.download && 'No downloads', !r.share && 'No sharing', r.link && 'Set link'].filter(Boolean)
          return (
            <div key={t} className="flex items-center gap-2">
              <Checkbox checked={shown} onChange={(v) => editCur((x) => { x.sets.hidden = v ? x.sets.hidden.filter((h) => h !== t) : [...x.sets.hidden, t] })} className="min-w-0 flex-1">
                <span className="truncate">{t}</span>
              </Checkbox>
              <span className="flex shrink-0 flex-wrap justify-end gap-1 max-sm:hidden">
                {tags.map((x) => <Badge key={x} size="md" tone="muted">{x}</Badge>)}
              </span>
              <IconButton variant="clear" size="sm" label={`Set settings for ${t}`} onClick={() => onSetSettings(t)}><DotsThree size={16} weight="bold" /></IconButton>
            </div>
          )
        })}
        <p className="text-12-r text-type-3">Ticked sets show {aud === 'anyone' ? 'in the gallery' : `to ${rolePlural(aud).toLowerCase()}`}. Use ⋯ for a set’s password, downloads, sharing and link; those apply to everyone.</p>
      </div>
    )
  }
  return null
}

/**
 * Sign-in method, one at a time. Anyone with the link: No sign-in needed, Collect email on sign-up or
 * Approved clients only. A role: Password only, Collect email on sign-up or Approved [role]s only.
 */
function SignInChoice({ d, role, onMode, onAdd, onRemove }) {
  const anyone = role === 'anyone'
  const who = rolePlural(role)
  const people = d.approved.people
  const first = anyone
    ? { id: 'none', label: 'No sign-in needed', hint: 'Anyone with the link can view the gallery.' }
    : { id: 'password', label: 'Password only', hint: `No email. ${who} enter the password you set below.` }
  return (
    <div className="rounded-2xl border border-border bg-surface-1 p-4">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2 text-type-1"><EnvelopeSimple size={20} /></span>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-14-m text-type-0">{anyone ? 'How visitors sign in' : `How ${who.toLowerCase()} sign in`}</p>
          <div className="mt-3">
            <Radios
              label="Sign-in method"
              hideLabel
              value={d.signIn}
              onChange={onMode}
              options={[
                first,
                { id: 'collect', label: 'Collect email on sign-up', hint: 'Anyone with the link enters their email to get in.' },
                { id: 'approved', label: `Approved ${who.toLowerCase()} only`, hint: 'Only the emails you add can open the link.' },
              ]}
            />
          </div>
        </div>
      </div>
      <Collapse open={d.signIn === 'approved'}>
        <div className="mt-4 border-t border-border pt-4 sm:ml-12">
          <p className="mb-2.5 text-12-m text-type-2">Approved {who.toLowerCase()} · {people.length}</p>
          {people.length > 0 && (
            <ul className="mb-3 divide-y divide-border rounded-xl border border-border">
              {people.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-3 py-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-12-sb text-primary-foreground">{initials(p.name)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-13-m text-type-0">{p.name}</span>
                    <span className="block truncate text-12-r text-type-3">{[p.email, p.phone].filter(Boolean).join(' · ')}</span>
                  </span>
                  <IconButton variant="clear" size="sm" label={`Remove ${p.name}`} onClick={() => onRemove(p.id)}><X size={16} /></IconButton>
                </li>
              ))}
            </ul>
          )}
          {people.length === 0 && <p className="mb-3 text-center text-13-r text-type-3">No one added yet. Until you add someone, nobody can open this link as a {roleLabel(role).toLowerCase()}.</p>}
          <Button variant="outline" size="md" onClick={onAdd} className="max-sm:w-full" icon={Plus}>Add {roleLabel(role).toLowerCase()}</Button>
        </div>
      </Collapse>
    </div>
  )
}

function PersonModal({ open, onOpenChange, title, onAdd }) {
  const [f, setF] = useState({ name: '', email: '', phone: '' })
  useEffect(() => { if (open) setF({ name: '', email: '', phone: '' }) }, [open])
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())
  const ok = f.name.trim() && emailOk
  const submit = (e) => {
    e?.preventDefault()
    if (!ok) return
    onAdd({ id: `p${Date.now().toString(36)}`, name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim() })
    onOpenChange(false)
  }
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      footer={(
        <>
          <Button variant="outline" size="xl" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="xl" disabled={!ok} onClick={submit}>Add</Button>
        </>
      )}
    >
      <form onSubmit={submit} className="space-y-4 pb-1">
        <Field label="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value.slice(0, 60) })} placeholder="Sam Lee" autoFocus />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Email"
            type="email"
            value={f.email}
            onChange={(e) => setF({ ...f, email: e.target.value })}
            placeholder="sam@example.com"
            error={f.email.trim() && !emailOk ? 'Enter a valid email' : null}
          />
          <Field label="Phone (optional)" type="tel" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/[^\d+\-() ]/g, '').slice(0, 18) })} placeholder="+1 555 010 0199" />
        </div>
        <button type="submit" hidden />
      </form>
    </Dialog>
  )
}

/**
 * Save's confirmation when access changes: the changes that decide who can open the gallery, in a
 * Setting · Before · After table, with an info banner when every set was just turned off too.
 */
function ReviewAccess({ review, onCancel, onSave }) {
  return (
    <Dialog
      open={!!review}
      onOpenChange={(o) => { if (!o) onCancel() }}
      size="lg"
      title="Review access changes"
      description={review && `${review.total} ${review.total === 1 ? 'setting' : 'settings'} changed. Those below change who can open this gallery once you save.`}
      footer={(
        <>
          <Button variant="outline" size="xl" onClick={onCancel}>Cancel</Button>
          <Button size="xl" onClick={onSave}>Save</Button>
        </>
      )}
    >
      {review && (
        <div className="space-y-4 pb-1">
          {review.setsOff && <Alert tone="info">{review.setsOff.banner}</Alert>}
          <ChangeTable rows={review.rows} caption="Access changes" />
        </div>
      )}
    </Dialog>
  )
}

/**
 * One set's own rules, for everyone who can see it: a password, whether its photos can be downloaded or
 * shared, and a set link that opens only this set. Edits go to the page's draft (Save saves them).
 * A centred dialog; a bottom sheet on phones.
 */
function SetSettings({ title, rule, url, pinError, onChange, onClose }) {
  // Keeps the last set while the dialog animates out (title goes null on close).
  const last = useRef({ title, rule })
  if (title) last.current = { title, rule }
  const r = rule ?? last.current.rule
  const t = title ?? last.current.title
  const badPin = pinError && r && !r.pin.value
  return (
    <Dialog
      open={!!title}
      onOpenChange={(o) => { if (!o) onClose() }}
      size="sm"
      title={t ? `Set settings · ${t}` : 'Set settings'}
      description="These apply to everyone who can see this set."
      footer={<Button size="xl" onClick={onClose}>Done</Button>}
    >
      {r && (
        <div className="space-y-5 pb-1">
          <div>
            <SwitchRow
              label="Password protection"
              hint="Visitors enter this password to open the set. Until then it shows locked."
              checked={r.pin.on}
              onChange={(v) => onChange((x) => { x.pin.on = v })}
            />
            {r.pin.on && (
              <div className="mt-2.5">
                <Field
                  size="md"
                  corner="pill"
                  variant="subtle"
                  autoComplete="off"
                  spellCheck={false}
                  value={r.pin.value}
                  onChange={(e) => { const v = e.target.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 20); onChange((x) => { x.pin.value = v }) }}
                  placeholder="1–20 letters or numbers"
                  aria-label="Set password"
                  aria-invalid={badPin}
                  error={badPin}
                  className="w-full"
                />
                {badPin && <p className="mt-1.5 text-12-r text-type-error">Enter 1–20 letters or numbers to save.</p>}
              </div>
            )}
          </div>
          <div className="space-y-3 border-t border-border pt-4">
            <Checkbox checked={r.download} onChange={(v) => onChange((x) => { x.download = v })}>Photos in this set can be downloaded</Checkbox>
            <Checkbox checked={r.share} onChange={(v) => onChange((x) => { x.share = v })}>Photos in this set can be shared</Checkbox>
            <p className="text-12-r text-type-3">Only where Downloads and Sharing are on for the visitor.</p>
          </div>
          <div className="border-t border-border pt-4">
            <SwitchRow
              label="Set link"
              hint={`Opens only this set. Visitors still sign in as the gallery asks${r.pin.on ? ', with the set password in place of the gallery password' : ''}. The link works once you save.`}
              checked={r.link}
              onChange={(v) => onChange((x) => { x.link = v })}
            />
            {r.link && (
              <div className="mt-2.5 flex h-10 min-w-0 items-center rounded-full bg-surface-2 pl-4 pr-1">
                <span className="min-w-0 flex-1 truncate text-13-r text-type-1">{url}</span>
                <IconButton variant="clear" size="sm" label="Copy set link" onClick={async () => { try { await navigator.clipboard.writeText(url); notify('Set link copied') } catch { notify('Couldn’t copy — select the link and copy it') } }}><CopySimple size={16} /></IconButton>
              </div>
            )}
          </div>
        </div>
      )}
    </Dialog>
  )
}

/** A label and hint with a Switch on the right. */
function SwitchRow({ label, hint, checked, onChange }) {
  return (
    <div className="flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-14-m text-type-0">{label}</p>
        <p className="mt-0.5 text-12-r text-type-3">{hint}</p>
      </div>
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  )
}

/**
 * Save's first question when settings the preset keeps changed: update the preset with them, or save them
 * as a new preset (named here, optionally the default for new galleries). Either way this gallery saves
 * them; galleries already made keep their own settings.
 */
function PresetPrompt({ open, preset, isDefault, list, onCancel, onSave }) {
  const [choice, setChoice] = useState('update')
  const [name, setName] = useState('')
  const [makeDefault, setMakeDefault] = useState(false)
  const [seen, setSeen] = useState(false)
  if (open !== seen) {
    setSeen(open)
    if (open) { setChoice('update'); setName(''); setMakeDefault(false) }
  }
  // Keeps the last preset while the dialog animates out.
  const last = useRef(preset)
  if (preset) last.current = preset
  const p = preset ?? last.current
  const taken = name.trim() && nameTaken(list, name)
  const ok = choice === 'update' || (name.trim() && !taken)
  const submit = (e) => {
    e?.preventDefault()
    if (!ok) return
    onSave(choice === 'update' ? { kind: 'update' } : { kind: 'new', name, makeDefault })
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => { if (!o) onCancel() }}
      title="Save changes to the preset?"
      description={p && `This gallery uses “${p.name}”, and you changed settings that are part of it.`}
      footer={(
        <>
          <Button variant="outline" size="xl" onClick={onCancel}>Cancel</Button>
          <Button size="xl" disabled={!ok} onClick={submit}>Save</Button>
        </>
      )}
    >
      {p && (
        <form onSubmit={submit} className="space-y-4 pb-1">
          <Radios
            label="What to do with the preset"
            hideLabel
            value={choice}
            onChange={setChoice}
            options={[
              {
                id: 'update',
                label: `Update “${p.name}”`,
                hint: isDefault
                  ? 'This gallery and every gallery you create from now on get these settings. Galleries you’ve already made keep theirs.'
                  : 'This gallery and any gallery you pick it for later get these settings. Galleries you’ve already made keep theirs.',
              },
              { id: 'new', label: 'Save as a new preset', hint: `“${p.name}” stays as it is. This gallery uses the new preset.` },
            ]}
          />
          <Collapse open={choice === 'new'}>
            <div className="space-y-3 pt-1">
              <Field
                label="Preset name"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, PRESET_NAME_MAX))}
                placeholder="Weddings"
                error={taken ? 'You already have a preset with this name' : null}
                autoFocus
              />
              <Checkbox checked={makeDefault} onChange={setMakeDefault}>Use for new galleries</Checkbox>
            </div>
          </Collapse>
          <button type="submit" hidden />
        </form>
      )}
    </Dialog>
  )
}

/**
 * Manage presets: every preset, the default first marked Default. Make default picks the preset new
 * galleries start from; Delete removes a preset (not Standard). Galleries that used it keep their settings.
 * New presets are made from New preset on the page.
 */
function ManagePresets({ open, onOpenChange, presets }) {
  const list = [...presets.list].sort((a, b) => (b.id === presets.defaultId) - (a.id === presets.defaultId))
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Manage presets"
      description="New galleries start from the default preset. Changing or deleting a preset never changes galleries you’ve already made."
      footer={<Button size="xl" onClick={() => onOpenChange(false)}>Done</Button>}
    >
      <div className="pb-1">
        <ul className="divide-y divide-border rounded-xl border border-border">
          {list.map((p) => {
            const isDefault = p.id === presets.defaultId
            return (
              <li key={p.id} className="flex min-h-14 items-center gap-2 px-3 py-2">
                <span className="flex min-w-0 flex-1 items-center gap-1.5">
                  <span className="truncate text-14-m text-type-0">{p.name}</span>
                  {isDefault && <Badge size="md" tone="dark">Default</Badge>}
                </span>
                {!isDefault && <Button variant="ghost" size="md" onClick={() => { presets.makeDefault(p.id); notify(`New galleries will use “${p.name}”`) }}>Make default</Button>}
                {!p.builtIn && (
                  <IconButton variant="clear" size="sm" label={`Delete ${p.name}`} onClick={() => { presets.remove(p.id); notify(`“${p.name}” deleted. Galleries that used it keep their settings.`) }}>
                    <Trash size={16} />
                  </IconButton>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </Dialog>
  )
}

/**
 * New preset: name the settings on this page (saved or not) as a preset, optionally the default for new
 * galleries. This gallery switches to it; Save keeps that.
 */
function NewPreset({ open, list, onCancel, onCreate }) {
  const [name, setName] = useState('')
  const [makeDefault, setMakeDefault] = useState(false)
  useEffect(() => { if (open) { setName(''); setMakeDefault(false) } }, [open])
  const taken = name.trim() && nameTaken(list, name)
  const ok = name.trim() && !taken
  const submit = (e) => {
    e?.preventDefault()
    if (ok) onCreate({ name, makeDefault })
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => { if (!o) onCancel() }}
      title="New preset"
      description="Saves the settings on this page as a preset you can pick for any gallery. Links, expiry, approved people, passwords and sets aren’t part of it."
      footer={(
        <>
          <Button variant="outline" size="xl" onClick={onCancel}>Cancel</Button>
          <Button size="xl" disabled={!ok} onClick={submit}>Create preset</Button>
        </>
      )}
    >
      <form onSubmit={submit} className="space-y-3 pb-1">
        <Field
          label="Preset name"
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, PRESET_NAME_MAX))}
          placeholder="Weddings"
          error={taken ? 'You already have a preset with this name' : null}
          autoFocus
        />
        <Checkbox checked={makeDefault} onChange={setMakeDefault}>Use for new galleries</Checkbox>
        <button type="submit" hidden />
      </form>
    </Dialog>
  )
}

/** Leaving the step with unsaved changes: stay (keep editing) or leave, which drops the changes. */
function LeaveWithoutSaving({ open, onStay, onLeave }) {
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => { if (!o) onStay() }}
      size="sm"
      title="Leave without saving?"
      footer={(
        <>
          <Button variant="outline" size="xl" onClick={onStay}>Keep editing</Button>
          <Button variant="negative" size="xl" onClick={onLeave}>Leave without saving</Button>
        </>
      )}
    >
      <p className="pb-1 text-14-r text-type-2">You have unsaved changes to this gallery’s settings. If you leave now, they’ll be lost.</p>
    </Dialog>
  )
}

/** Save's warning when every set was just turned off and access didn't change. */
function HideAllImages({ copy, onCancel, onSave }) {
  return (
    <Dialog
      open={!!copy}
      onOpenChange={(o) => { if (!o) onCancel() }}
      size="sm"
      title="Hide all images?"
      footer={(
        <>
          <Button variant="outline" size="xl" onClick={onCancel}>Cancel</Button>
          <Button size="xl" onClick={onSave}>Save</Button>
        </>
      )}
    >
      {copy && <p className="pb-1 text-14-r text-type-2">{copy.body}</p>}
    </Dialog>
  )
}

function Radios({ label, hideLabel, value, onChange, options }) {
  return (
    <div>
      {label && !hideLabel && <p className="mb-2.5 text-12-m text-type-2">{label}</p>}
      <ChoiceGroup label={label} className="gap-3">
        {options.map((o) => (
          <ChoiceCard
            key={o.id}
            variant="plain"
            indicator="start"
            selected={o.id === value}
            onClick={() => onChange(o.id)}
            title={
              <>
                {o.label}
                {o.tag && <Badge size="md" tone={o.id === value ? 'dark' : 'muted'}>{o.tag}</Badge>}
                {o.info && (
                  <span aria-label={o.info} className="grid h-5 w-5 place-items-center text-type-3 hover:text-type-0">
                    <Info size={16} />
                    <Tooltip title={o.info} />
                  </span>
                )}
              </>
            }
            description={o.hint}
          />
        ))}
      </ChoiceGroup>
    </div>
  )
}

/** Web size: its resolution (long edge) and whether it's watermarked. */
function WebSizeOptions({ web, edit }) {
  return (
    <div className="space-y-3">
      <ResolutionSelect label="Web size resolution" edges={WEB_EDGES} value={web.edge} onChange={(v) => edit((w) => { w.edge = v })} />
      <Checkbox checked={web.watermark} onChange={(v) => edit((w) => { w.watermark = v })}>Watermark web-size downloads</Checkbox>
    </div>
  )
}

/** A download size's resolution: one of `edges` (long edge in px; 0 = original file). */
function ResolutionSelect({ label, edges, value, onChange }) {
  return (
    <div>
      <span className="mb-1.5 block text-12-m text-type-2">{label}</span>
      <Select size="sm" variant="subtle"
        label={label}
        value={String(value)}
        onChange={(v) => onChange(Number(v))}
        options={edges.map((e) => ({ value: String(e), label: edgeLabel(e) }))}
        className="w-[220px] max-sm:w-full"
      />
    </div>
  )
}

/** Whole number up to LIMIT_MAX; empty means no limit. */
function LimitField({ label, hint, value, onChange, disabled }) {
  return (
    <label className="block">
      <span className={cn('mb-1.5 block text-12-m', disabled ? 'text-type-3' : 'text-type-2')}>{label}</span>
      <Field
        size="md"
        corner="pill"
        variant="subtle"
        inputMode="numeric"
        disabled={disabled}
        value={value}
        onChange={(e) => { const v = e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 5); onChange(v && String(Math.min(Number(v), LIMIT_MAX))) }}
        placeholder="No limit"
        aria-label={label}
        className="w-[160px]"
      />
      {hint && <span className="mt-1.5 block text-12-r text-type-3">{hint}</span>}
    </label>
  )
}

/** Height + fade reveal (0.3s, app curve). */
function Collapse({ open, children }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="overflow-hidden">
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
