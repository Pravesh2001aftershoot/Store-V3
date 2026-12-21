import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowsLeftRight, FloppyDisk, Trash, UploadSimple } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Button, IconButton, Label, Section, Slider, Switch } from '../../components/ui'
import EditorPane from '../../gallery/templates/editor/EditorPane'
import { PositionGrid, Segmented, TextField } from '../../gallery/templates/cover/controls'
import { LIMITS, LOGO_FONTS, LOGO_SIZES, MARK_FORMATS, WATERMARK_DEFAULT, applyKitTemplate, galleriesOnKit, readMark, saveGalleryToKit } from '../../data/brandKits'
import { notify } from '../../gallery/lib/actions'
import { useGalleries } from '../../data/galleries'

// The Brand kit's editors, in the gallery editor's shell (EditorPane). Each part has a body (the
// fields) so the Brand kit tab can dock them one per part (Logo, Watermark, Terms) and a gallery's
// Design step can show them together as tabs (KitPanelEditor). `kit` is the kit being edited and
// `onEdit(area, patch)` changes one area of it (`'logo'`, `'watermark'`, `'terms'`); it saves as you go.

const SIZE_OPTIONS = LOGO_SIZES.map(({ id, label }) => ({ id, label }))

/**
 * An image the kit keeps (a logo, the watermark): a preview on the background it's meant for, Upload /
 * Replace and remove. `backdrop`: `light`, `dark` or `checker` (for a mark of any colour).
 */
function MarkUpload({ label, hint, value, onChange, backdrop = 'checker' }) {
  const input = useRef(null)
  const [error, setError] = useState(null)
  const pick = async (file) => {
    if (!file) return
    try { onChange(await readMark(file)); setError(null) } catch (e) { setError(e.message) }
  }
  return (
    <div>
      <Label>{label}</Label>
      <div className="flex items-stretch gap-3">
        <div
          className={cn(
            'grid h-20 w-32 shrink-0 place-items-center overflow-hidden rounded-xl p-3 ring-1 ring-border',
            backdrop === 'light' && 'bg-static-white',
            backdrop === 'dark' && 'bg-static-black',
            backdrop === 'checker' && 'bg-surface-2 bg-[conic-gradient(var(--surface-1)_25%,transparent_0_50%,var(--surface-1)_0_75%,transparent_0)] bg-[length:16px_16px]'
          )}
        >
          {value ? <img src={value} alt="" className="max-h-full max-w-full object-contain" draggable={false} /> : <span className="text-12-r text-type-3">None yet</span>}
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start justify-center gap-2">
          <div className="flex items-center gap-1">
            <Button variant="secondary" size="md" icon={UploadSimple} onClick={() => input.current?.click()}>{value ? 'Replace' : 'Upload'}</Button>
            {value && <IconButton variant="ghost" size="sm" icon={Trash} label={`Remove ${label.toLowerCase()}`} onClick={() => onChange(null)} />}
          </div>
          <p className="text-12-r text-type-3">{hint}</p>
        </div>
      </div>
      {error && <p role="alert" className="mt-1.5 text-12-r text-destructive">{error}</p>}
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
      {!value && !error && <p className="sr-only">{MARK_FORMATS}</p>}
    </div>
  )
}

function Toggle({ label, hint, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <Label className="mb-0">{label}</Label>
        {hint && <p className="text-12-r text-type-2">{hint}</p>}
      </div>
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  )
}

/** A kit is shared: what's edited changes every gallery on it. */
export function SharedNote({ kit, count }) {
  return (
    <p className="mb-4 rounded-xl bg-surface-2 px-4 py-3 text-12-r-p text-type-2">
      You’re editing <span className="text-type-0">{kit.name}</span>. {count === 1 ? 'One gallery uses' : `${count} galleries use`} this kit, and changes show on {count === 1 ? 'it' : 'all of them'} straight away.
    </p>
  )
}

// ── Logo ────────────────────────────────────────────────────────────────────

export function LogoBody({ kit, onEdit }) {
  const L = kit.logo
  const set = (patch) => onEdit('logo', patch)
  const setText = (patch) => set({ text: { ...L.text, ...patch } })
  return (
    <div>
      <Section title="Logo" hint="What clients see on the cover and in the footer.">
        <Segmented label="Use" options={[{ id: 'image', label: 'Images' }, { id: 'text', label: 'Text logo' }]} value={L.mode} onChange={(mode) => set({ mode })} />
      </Section>

      {L.mode === 'image' ? (
        <Section title="Logo images" hint="Add both for the best result. With one, it’s recoloured to fit. With none, your studio logo is used.">
          <MarkUpload label="Dark logo" hint="For light backgrounds. Used on light footers and covers." backdrop="light" value={L.dark} onChange={(dark) => set({ dark })} />
          <MarkUpload label="Light logo" hint="For dark backgrounds. Used over photos and on dark footers." backdrop="dark" value={L.light} onChange={(light) => set({ light })} />
        </Section>
      ) : (
        <Section title="Text logo" hint="No logo file? Set your name as one.">
          <TextField label="Name" placeholder="Your studio" value={L.text.value} limit={LIMITS.logoText} onChange={(value) => setText({ value })} error={!L.text.value.trim() ? 'Add a name, or your studio logo is used instead' : null} />
          <Segmented label="Font" options={LOGO_FONTS.map(({ id, label }) => ({ id, label }))} value={L.text.font} onChange={(font) => setText({ font })} />
          <Toggle label="Bold" checked={L.text.bold} onChange={(bold) => setText({ bold })} />
          <Toggle label="Capitals" checked={L.text.upper} onChange={(upper) => setText({ upper })} />
          <Toggle label="Wide spacing" checked={L.text.wide} onChange={(wide) => setText({ wide })} />
        </Section>
      )}

      <Section title="Size" hint="How big the logo is drawn, relative to each template’s own size.">
        <Segmented label="On the cover" options={SIZE_OPTIONS} value={L.coverSize} onChange={(coverSize) => set({ coverSize })} />
        <Segmented label="In the footer" options={SIZE_OPTIONS} value={L.footerSize} onChange={(footerSize) => set({ footerSize })} />
      </Section>
    </div>
  )
}

// ── Watermark ───────────────────────────────────────────────────────────────

export function WatermarkBody({ kit, onEdit, photo }) {
  const W = kit.watermark
  const set = (patch) => onEdit('watermark', patch)
  return (
    <div>
      <Section>
        <Toggle label="Show watermark" hint="Drawn over your clients’ photos." checked={W.on} onChange={(on) => set({ on })} />
      </Section>
      <div className={cn(!W.on && 'pointer-events-none opacity-50')} aria-disabled={!W.on}>
        <Section title="Mark">
          <Segmented label="Type" options={[{ id: 'text', label: 'Text' }, { id: 'image', label: 'Image' }]} value={W.kind} onChange={(kind) => set({ kind })} />
          {W.kind === 'text' ? (
            <>
              <TextField label="Text" placeholder="Your studio name" hint="Empty uses your studio name" value={W.text} limit={LIMITS.watermarkText} onChange={(text) => set({ text })} />
              <Segmented label="Colour" options={[{ id: 'white', label: 'White' }, { id: 'black', label: 'Black' }]} value={W.color} onChange={(color) => set({ color })} />
            </>
          ) : (
            <MarkUpload label="Watermark image" hint="A PNG with a transparent background works best." value={W.image} onChange={(image) => set({ image })} />
          )}
        </Section>

        <Section title="Appearance">
          <Slider label="Size" min={5} max={80} value={W.size} onChange={(size) => set({ size })} format={(v) => `${v}%`} />
          <Slider label="Opacity" min={5} max={100} value={W.opacity} onChange={(opacity) => set({ opacity })} format={(v) => `${v}%`} />
          <Slider label="Rotation" min={-180} max={180} step={1} value={W.rotation} onChange={(rotation) => set({ rotation })} format={(v) => `${v}°`} />
          <Toggle label="Flip horizontally" checked={W.flipH} onChange={(flipH) => set({ flipH })} />
          <Toggle label="Flip vertically" checked={W.flipV} onChange={(flipV) => set({ flipV })} />
        </Section>

        <Section title="Placement">
          <PositionGrid value={W.position} onChange={(position) => set({ position })} photo={photo} />
          <Slider label="Distance from the edge" min={0} max={15} value={W.margin} onChange={(margin) => set({ margin })} format={(v) => `${v}%`} />
        </Section>

        <Section title="Show on" hint="Downloads follow Settings › Downloads › Watermark web-size downloads.">
          <Toggle label="Photo grid" checked={W.grid} onChange={(grid) => set({ grid })} />
          <Toggle label="Full-size view" checked={W.view} onChange={(view) => set({ view })} />
        </Section>
      </div>
    </div>
  )
}

// ── Terms ───────────────────────────────────────────────────────────────────

export function TermsBody({ kit, onEdit }) {
  const T = kit.terms
  const set = (patch) => onEdit('terms', patch)
  return (
    <div>
      <Section title="Terms & conditions" hint="Shown as a link in the gallery footer. It opens the text in a window.">
        <Toggle label="Show terms" checked={T.on} onChange={(on) => set({ on })} />
        <div className={cn('space-y-3', !T.on && 'pointer-events-none opacity-50')} aria-disabled={!T.on}>
          <TextField label="Title" hint="The link’s name" value={T.title} limit={LIMITS.termsTitle} onChange={(title) => set({ title })} />
          <TextField label="Terms" multiline placeholder="Usage rights, print licence, delivery and refunds…" value={T.body} limit={LIMITS.termsBody} onChange={(body) => set({ body })} error={T.on && !T.body.trim() ? 'Add your terms, or turn this off' : null} />
        </div>
      </Section>
    </div>
  )
}

// ── Panes ───────────────────────────────────────────────────────────────────

/** Brand kit tab: one pane per part. */
export function LogoEditor({ kit, onEdit, ...pane }) {
  return (
    <EditorPane {...pane} modal={false} title="Customize logo" previewLabel="Preview logo" tabs={[{ id: 'logo', label: 'Logo' }]} tab="logo" onTab={() => {}} onReset={() => onEdit('logo', { mode: 'image', light: null, dark: null, text: { value: '', font: 'sans', bold: false, wide: false, upper: false }, coverSize: 'm', footerSize: 'm' })}>
      <LogoBody kit={kit} onEdit={onEdit} />
    </EditorPane>
  )
}

export function WatermarkEditor({ kit, onEdit, photo, ...pane }) {
  return (
    <EditorPane {...pane} modal={false} title="Customize watermark" previewLabel="Preview watermark" tabs={[{ id: 'watermark', label: 'Watermark' }]} tab="watermark" onTab={() => {}} onReset={() => onEdit('watermark', { ...WATERMARK_DEFAULT, on: false })}>
      <WatermarkBody kit={kit} onEdit={onEdit} photo={photo} />
    </EditorPane>
  )
}

export function TermsEditor({ kit, onEdit, ...pane }) {
  return (
    <EditorPane {...pane} modal={false} title="Terms & conditions" previewLabel="Preview footer" tabs={[{ id: 'terms', label: 'Terms' }]} tab="terms" onTab={() => {}} onReset={() => onEdit('terms', { on: false, title: 'Terms & conditions', body: '' })}>
      <TermsBody kit={kit} onEdit={onEdit} />
    </EditorPane>
  )
}

/**
 * A gallery's Design step › Brand kit: the kit the gallery uses, edited in place — Logo, Watermark,
 * Terms — and a Kit tab to pull the kit's cover, grid, heading and footer style into this gallery or to send this
 * gallery's style back to the kit. Same fields as the Brand kit tab.
 */
export function KitPanelEditor({ kit, onEdit, galleryId, photo, ...pane }) {
  const [tab, setTab] = useState('logo')
  const { galleries } = useGalleries()
  const count = galleriesOnKit(kit.id, galleries).length
  return (
    <EditorPane
      {...pane}
      modal={false}
      title="Brand kit"
      previewLabel="Preview gallery"
      tabs={[{ id: 'logo', label: 'Logo' }, { id: 'watermark', label: 'Watermark' }, { id: 'terms', label: 'Terms' }, { id: 'kit', label: 'Kit' }]}
      tab={tab}
      onTab={setTab}
    >
      {tab !== 'kit' && <SharedNote kit={kit} count={count} />}
      {tab === 'logo' && <LogoBody kit={kit} onEdit={onEdit} />}
      {tab === 'watermark' && <WatermarkBody kit={kit} onEdit={onEdit} photo={photo} />}
      {tab === 'terms' && <TermsBody kit={kit} onEdit={onEdit} />}
      {tab === 'kit' && <KitTab kit={kit} galleryId={galleryId} />}
    </EditorPane>
  )
}

function KitTab({ kit, galleryId }) {
  return (
    <div>
      <Section title="Gallery template" hint={`The cover, grid, heading and footer style of ${kit.name}.`}>
        <Button variant="secondary" size="md" icon={ArrowsLeftRight} className="w-full" onClick={() => { applyKitTemplate(kit.id, galleryId); notify('Kit template applied to this gallery') }}>
          Apply the kit’s template here
        </Button>
        <p className="text-12-r text-type-3">Replaces this gallery’s cover, grid, heading and footer style with the kit’s. Your photos and words stay.</p>
        <Button variant="secondary" size="md" icon={FloppyDisk} className="w-full" onClick={() => { saveGalleryToKit(galleryId, kit.id); notify('Saved to the kit, and applied to its galleries') }}>
          Save this gallery’s style to the kit
        </Button>
        <p className="text-12-r text-type-3">Makes this gallery’s style the kit’s, so every gallery on the kit gets it.</p>
      </Section>
      <Section title="Brand kits" hint="Switch this gallery’s kit under Gallery info. Create, duplicate and delete kits in the Brand kit tab.">
        <Button as={Link} to={`/dashboard/brand-kit/${kit.id}`} variant="secondary" size="md" className="w-full">Open Brand kit</Button>
      </Section>
    </div>
  )
}
