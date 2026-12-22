import { useState } from 'react'
import { cn } from '../../../lib/utils'
import EditorPane from '../editor/EditorPane'
import FitThumb from '../editor/FitThumb'
import { Segmented, TextField } from '../cover/controls'
import { LEGAL, LIMITS, SOCIAL_STYLE, SURFACES, TEMPLATES, isEmail, isUrl, socialUrl, supports } from './config'
import SocialProfiles from './SocialProfiles'
import Footer from './Footer'
import { FOLLOW_OPTION } from '../../lib/background'
import { Alert, Button, Label, PhotoTile, Section, Swatches, Switch, TemplateCard } from '../../../components/ui'

const TABS = [
  { id: 'templates', label: 'Templates' },
  { id: 'content', label: 'Content' },
  { id: 'socials', label: 'Socials' },
  { id: 'style', label: 'Style' },
]

/**
 * Footer editor. Same shell as the cover editor (left pane / phone sheet). Non-modal, so the
 * preview beside it can scroll: a footer is often taller than the space left for it.
 */
export default function FooterEditor({ open, onClose, phone, peek, onPeek, gallery, footer, photo, photos, inline = false, resettable = true }) {
  const [tab, setTab] = useState('templates')
  return (
    <EditorPane
      open={open}
      onClose={onClose}
      phone={phone}
      peek={peek}
      onPeek={onPeek}
      title="Customize footer"
      previewLabel="Preview footer"
      tabs={TABS}
      tab={tab}
      onTab={setTab}
      onReset={resettable ? footer.reset : undefined}
      modal={false}
      inline={inline}
    >
      {tab === 'templates' && <TemplatesTab footer={footer} gallery={gallery} photo={photo} />}
      {tab === 'content' && <ContentTab footer={footer} />}
      {tab === 'socials' && <SocialsTab footer={footer} />}
      {tab === 'style' && <StyleTab footer={footer} photos={photos} />}
    </EditorPane>
  )
}

// ── Templates ───────────────────────────────────────────────────────────────

function TemplatesTab({ footer, gallery, photo }) {
  const { config } = footer
  return (
    <div>
      <div className="space-y-4">
        {TEMPLATES.map((t) => {
          // The thumbnail is a real footer (with its own links); TemplateCard lays its button over it.
          return (
            <TemplateCard key={t.id} name={t.name} selected={config.layout.template === t.id} onClick={() => footer.applyTemplate(t.id)}>
              <FitThumb>
                <Footer gallery={gallery} photo={photo} config={{ ...config, layout: { ...t.layout, photoId: config.layout.photoId }, show: t.show }} />
              </FitThumb>
            </TemplateCard>
          )
        })}
      </div>
    </div>
  )
}

// ── Content ─────────────────────────────────────────────────────────────────

function Toggle({ label, hint, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <Label className="mb-0">{label}</Label>
        {hint && <p className="mt-0.5 text-12-r text-type-2">{hint}</p>}
      </div>
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  )
}

function ContentTab({ footer }) {
  const { content: C, show, layout: L } = footer.config
  const has = (key) => supports(L, key)
  const text = (key) => ({ value: C[key] ?? '', onChange: (v) => footer.setContent({ [key]: v }), limit: LIMITS[key] })
  const toggle = (key) => ({ enabled: show[key], onToggle: (on) => footer.setShow({ [key]: on }) })
  const flag = (key) => ({ checked: show[key], onChange: (on) => footer.setShow({ [key]: on }) })
  const emailError = C.email?.trim() && !isEmail(C.email) ? 'Enter a full email address, like name@studio.com' : C.email?.trim() ? null : 'Add an email, or turn it off'
  return (
    <div>
      <Section title="Brand">
        {has('logo') && <Toggle label="Show logo" {...flag('logo')} />}
        {has('wordmark') && <TextField label="Wordmark" hint="Your name, drawn edge to edge" {...text('wordmark')} {...toggle('wordmark')} />}
      </Section>

      <Section title="Message">
        <TextField label="Tagline" hint="A line about you or your work" multiline {...text('tagline')} {...toggle('tagline')} />
        {has('cta') && <TextField label="Button" hint="Opens an email to you" {...text('cta')} {...toggle('cta')} />}
      </Section>

      <Section title="Contact" hint="Clients can tap your email to write to you.">
        <TextField label="Email" type="email" placeholder="hello@yourstudio.com" error={emailError} hint="Shown as a link" {...text('email')} {...toggle('email')} />
        <TextField label="Location" placeholder="City, country" hint="Where you’re based" {...text('location')} {...toggle('location')} />
      </Section>

      <Section title="Links & small print">
        <Toggle label="Quick links" hint="View gallery · Print store · Portfolio" {...flag('links')} />
        <Toggle label="Photographer credit" hint="Your name, linked to your portfolio" {...flag('credit')} />
        <Toggle label="Back to top" {...flag('backToTop')} />
        {LEGAL.map((l) => (
          <TextField
            key={l.id}
            label={l.label}
            type="url"
            placeholder={`yourstudio.com/${l.id}`}
            hint="A link to your page, opens in a new tab"
            error={C[l.id]?.trim() && !isUrl(C[l.id]) ? 'Enter a web address, like yourstudio.com/' + l.id : null}
            {...text(l.id)}
            {...toggle(l.id)}
          />
        ))}
      </Section>
    </div>
  )
}

// ── Socials ─────────────────────────────────────────────────────────────────

function SocialsTab({ footer }) {
  const { socials, show, layout: L } = footer.config
  const kit = footer.fromKit
  const shown = socials.filter((s) => socialUrl(s)).length

  return (
    <div>
      <Section title="Social links">
        <Toggle label="Show socials" hint={`${shown} of ${socials.length} filled in`} checked={show.socials} onChange={(on) => footer.setShow({ socials: on })} />
        <div className={cn('space-y-3', !show.socials && 'pointer-events-none opacity-50')} aria-disabled={!show.socials}>
          <Segmented label="Display as" options={SOCIAL_STYLE} value={L.socialStyle} onChange={(socialStyle) => footer.setLayout({ socialStyle })} />
        </div>
      </Section>

      <SocialProfiles
        socials={socials}
        onChange={(list) => footer.setSocials(() => list)}
        className={cn(!show.socials && 'opacity-50')}
        before={kit && (kit.own ? (
          <Alert size="sm" cta="Use brand kit’s" onCta={footer.resetSocials}>This gallery has its own links, not the “{kit.name}” brand kit’s.</Alert>
        ) : (
          <Alert size="sm">From the “{kit.name}” brand kit. Changes here apply to this gallery only.</Alert>
        ))}
      />
    </div>
  )
}

// ── Style ───────────────────────────────────────────────────────────────────

const PHOTO_PAGE = 24

function StyleTab({ footer, photos }) {
  const { layout: L } = footer.config
  const [limit, setLimit] = useState(PHOTO_PAGE)
  return (
    <div>
      <Section title="Background">
        <Swatches label="Background" options={[FOLLOW_OPTION, ...SURFACES]} columns={5} value={L.surface} onChange={(surface) => footer.setLayout({ surface })} />
      </Section>

      {L.template === 'card' && (
        <Section title="Card photo" hint="The photo beside your text. Tap one to use it.">
          <div className="grid grid-cols-4 gap-1.5">
            <PhotoTile selected={!L.photoId} onClick={() => footer.setLayout({ photoId: null })}>
              Cover photo
            </PhotoTile>
            {photos.slice(0, limit).map((p) => (
              <PhotoTile
                key={p.id}
                src={p.thumb ?? p.src}
                label={`Use ${p.name}`}
                selected={L.photoId === p.id}
                onClick={() => footer.setLayout({ photoId: p.id })}
              />
            ))}
          </div>
          {photos.length > limit && (
            <Button variant="secondary" size="md" className="w-full" onClick={() => setLimit((l) => l + PHOTO_PAGE)}>
              Show more ({photos.length - limit})
            </Button>
          )}
        </Section>
      )}
    </div>
  )
}
