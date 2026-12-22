import { Plus, Trash } from '@phosphor-icons/react'
import { Button, Field, IconButton, Section } from '../../../components/ui'
import { PLATFORMS, platform, socialUrl } from './config'

/**
 * A list of social profiles to fill in: one row per platform (a handle or a link), then "Add a profile" buttons for the
 * platforms not in the list. Used by the footer editor's Socials tab and the Brand kit's Social links part.
 * `socials` is `[{ platform, value }]`; `onChange(list)` gets the whole new list. `before` sits above the rows
 * (e.g. where the list comes from); `className` goes on the "Your profiles" section.
 */
export default function SocialProfiles({ socials, onChange, title = 'Your profiles', hint = 'Type a handle or paste a link. Empty ones stay hidden.', before, className }) {
  const used = new Set(socials.map((s) => s.platform))
  const free = PLATFORMS.filter((p) => !used.has(p.id))
  const set = (i, value) => onChange(socials.map((s, j) => (j === i ? { ...s, value } : s)))
  const remove = (i) => onChange(socials.filter((_, j) => j !== i))
  const add = (id) => onChange([...socials, { platform: id, value: '' }])

  return (
    <>
      <Section title={title} hint={hint} className={className}>
        {before}
        {socials.length === 0 && <p className="rounded-xl border border-dashed border-border px-4 py-5 text-center text-13-r text-type-2">No profiles yet. Add one below.</p>}
        <div className="space-y-2.5">
          {socials.map((s, i) => platform(s.platform) && (
            <SocialRow key={s.platform} entry={s} onChange={(v) => set(i, v)} onRemove={() => remove(i)} />
          ))}
        </div>
      </Section>

      {free.length > 0 && (
        <Section title="Add a profile">
          <div className="flex flex-wrap gap-1.5">
            {free.map((p) => (
              <Button key={p.id} variant="secondary" size="md" icon={Plus} onClick={() => add(p.id)}>
                <p.icon />{p.label}
              </Button>
            ))}
          </div>
        </Section>
      )}
    </>
  )
}

function SocialRow({ entry, onChange, onRemove }) {
  const p = platform(entry.platform)
  const url = socialUrl(entry)
  return (
    <Field
      id={`social-${entry.platform}`}
      size="md"
      icon={p.icon}
      aria-label={p.label}
      value={entry.value}
      maxLength={120}
      onChange={(e) => onChange(e.target.value)}
      placeholder={p.placeholder}
      autoComplete="off"
      spellCheck={false}
      trailing={<IconButton onClick={onRemove} variant="ghost" size="sm" icon={Trash} label={`Remove ${p.label}`} />}
      hint={<span className="block truncate">{url ? url.replace(/^https?:\/\//, '') : `${p.label} · hidden until filled in`}</span>}
    />
  )
}
