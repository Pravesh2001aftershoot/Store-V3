import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Copy, EnvelopeSimple, MagnifyingGlass, PencilSimple, Plus, Sparkle, Trash } from '@phosphor-icons/react'
import { Button, Field, Tabs } from '../../components/ui'
import { notify } from '../../gallery/lib/actions'
import { BottomCTA, Empty, PageHeader } from '../components/ui'
import { usePhone } from '../lib/hooks'
import EmailCard from './EmailCard'
import { useEmailBrand, useEmailDrafts } from './emails'
import { createDoc } from './core/doc'
import { rankTemplates } from './core/rank'
import { BLANK, PURPOSES, TEMPLATES, TRIGGER_PURPOSES, purposeLabel } from './templates'

/**
 * Email editor home: every template, by category, as live thumbnails. Describe the email in a sentence and the
 * templates are ranked (the best get a "Best match" tag); the category tabs filter, and their counts follow the
 * search. Opening a template starts an email in the editor, saved as a draft on its first edit. Drafts sit above
 * the templates on All, each with Open, Duplicate and Delete.
 */
export default function EmailsPage() {
  const phone = usePhone()
  const navigate = useNavigate()
  const { brand } = useEmailBrand()
  const { drafts, duplicate, remove } = useEmailDrafts()
  const [brief, setBrief] = useState('')
  const [purpose, setPurpose] = useState('all')

  // Templates for the brief (all, in order, when it's empty), then narrowed by category.
  const ranked = useMemo(() => rankTemplates(TEMPLATES, purposeLabel, brief), [brief])
  const shown = purpose === 'all' ? ranked : ranked.filter((r) => r.template.purpose === purpose)
  const count = (id) => (id === 'all' ? ranked.length : ranked.filter((r) => r.template.purpose === id).length)
  const preview = useMemo(() => Object.fromEntries([BLANK, ...TEMPLATES].map((t) => [t.id, createDoc(t.id)])), [])

  const del = (d) => {
    if (!window.confirm(`Delete “${d.name}”? This can’t be undone.`)) return
    remove(d.id)
    notify(`${d.name} deleted`)
  }
  const dup = (d) => {
    const copy = duplicate(d.id)
    if (copy) notify(`${copy.name} created`)
  }
  const showDrafts = purpose === 'all' && !brief.trim() && drafts.length > 0
  const start = (id) => navigate(`/dashboard/emails/${id}`)

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-6 pt-6 sm:pb-24 md:px-8 md:pt-10">
      <PageHeader title="Email editor" actions={!phone && <Button size="xl" onClick={() => start('blank')} icon={Plus}>New blank email</Button>} />
      <p className="mt-2 max-w-[560px] text-14-r-p text-type-2">Pick a template, edit it beside a live preview, then export it as HTML or PDF. Your brand is applied to every email.</p>

      <Field
        size="md"
        corner="pill"
        icon={Sparkle}
        type="search"
        value={brief}
        onChange={(e) => { setBrief(e.target.value); setPurpose('all') }}
        onClear={() => setBrief('')}
        placeholder="Describe the email, e.g. remind clients their gallery expires"
        aria-label="Describe the email you need"
        className="mt-6 w-full lg:max-w-[520px]"
      />

      <div className="-mx-4 mt-6 border-b border-border px-4 md:mx-0 md:px-0">
        <Tabs
          label="Email category"
          items={[{ id: 'all', label: 'All' }, ...PURPOSES].map((p) => ({ id: p.id, label: p.label, count: count(p.id), hint: p.hint }))}
          value={purpose}
          onChange={setPurpose}
          className="-mb-px"
        />
      </div>

      {showDrafts && (
        <section className="mt-8" aria-label="Your emails">
          <h2 className="text-16-m text-type-0">Your emails</h2>
          <ul className="mt-4 grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {drafts.map((d) => (
              <li key={d.id}>
                <EmailCard
                  doc={d}
                  brand={brand}
                  to={`/dashboard/emails/${d.id}`}
                  title={d.name}
                  detail={`${purposeLabel(d.purpose)} · edited ${new Date(d.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`}
                  menuLabel={`${d.name} options`}
                  menu={[
                    { label: 'Open', icon: PencilSimple, onSelect: () => start(d.id) },
                    { label: 'Duplicate', icon: Copy, onSelect: () => dup(d) },
                    null,
                    { label: 'Delete', icon: Trash, danger: true, onSelect: () => del(d) },
                  ]}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8" aria-label="Templates">
        {(showDrafts || brief.trim()) && (
          <h2 className="text-16-m text-type-0">{brief.trim() ? `${shown.length} ${shown.length === 1 ? 'template' : 'templates'} for your description` : 'Templates'}</h2>
        )}
        {shown.length === 0 ? (
          <div className="mt-4">
            <Empty icon={MagnifyingGlass} title="No template matches that" action={<Button variant="outline" size="md" onClick={() => { setBrief(''); setPurpose('all') }}>Show all templates</Button>}>
              Try fewer words, or start from a blank email and add your own blocks.
            </Empty>
          </div>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {purpose === 'all' && !brief.trim() && !phone && (
              <li>
                <button onClick={() => start('blank')} className="group block w-full rounded-2xl border border-dashed border-border p-4 text-type-2 transition hover:border-edge-2 hover:text-type-0">
                  <span className="flex aspect-[4/5] flex-col items-center justify-center gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-2 transition group-hover:scale-105"><EnvelopeSimple size={20} /></span>
                    <span className="text-14-m">Blank email</span>
                  </span>
                </button>
              </li>
            )}
            {shown.map(({ template: t, best }) => (
              <li key={t.id}>
                <EmailCard
                  doc={preview[t.id]}
                  brand={brand}
                  to={`/dashboard/emails/${t.id}`}
                  title={t.name}
                  detail={t.description}
                  trigger={TRIGGER_PURPOSES.includes(t.purpose) && t.trigger ? `${t.purpose === 'campaign' ? 'Send' : 'Sends'}: ${t.trigger}` : undefined}
                  best={best}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <BottomCTA>
        <Button size="2xl" onClick={() => start('blank')} icon={Plus}>New blank email</Button>
      </BottomCTA>
    </div>
  )
}
