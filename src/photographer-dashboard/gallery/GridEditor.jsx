import { CORNERS, ORIENTATION, REVEAL, SIZE, SPACING } from '../../gallery/lib/settings'
import { Segmented } from '../../gallery/templates/cover/controls'
import EditorPane from '../../gallery/templates/editor/EditorPane'
import { cn } from '../../lib/utils'
import { Section, Switch } from '../../components/ui'
import { Select } from '../../components/ui/Select'

/**
 * The gallery grid's default layout — what clients see when they open the gallery. Clients can
 * still switch their own view from the gallery's Layout menu; that only changes it for them.
 * Same shell as the gallery's other editors.
 */
export default function GridEditor({ open, onClose, phone, peek, onPeek, inline, grid, setGrid, resetGrid }) {
  return (
    <EditorPane
      open={open}
      onClose={onClose}
      phone={phone}
      peek={peek}
      onPeek={onPeek}
      inline={inline}
      modal={false}
      title="Customize grid"
      previewLabel="Preview grid"
      tabs={[{ id: 'layout', label: 'Layout' }]}
      tab="layout"
      onTab={() => {}}
      onReset={resetGrid}
    >
      <Section title="Arrangement" hint="How photos flow down the page.">
        <div className="grid grid-cols-2 gap-2">
          {ORIENTATION.map((o) => (
            <button
              key={o.id}
              onClick={() => setGrid('orientation', o.id)}
              aria-pressed={grid.orientation === o.id}
              className={cn('rounded-xl p-2 text-left ring-1 transition', grid.orientation === o.id ? 'ring-2 ring-edge-0' : 'ring-border hover:ring-edge-3')}
            >
              <Diagram kind={o.id} />
              <p className="mt-2 text-13-m text-type-0">{o.label}</p>
              <p className="text-12-r text-type-2">{o.hint}</p>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Photo size" hint="Per row on desktop; tablets and phones step down.">
        <Segmented options={SIZE} value={grid.size} onChange={(v) => setGrid('size', v)} />
      </Section>
      <Section title="Spacing" hint="The gap between photos and the page edge.">
        <Segmented options={SPACING} value={grid.spacing} onChange={(v) => setGrid('spacing', v)} />
      </Section>
      <Section title="Corners" hint="The shape of each photo.">
        <Segmented options={CORNERS} value={grid.corners} onChange={(v) => setGrid('corners', v)} />
      </Section>
      <Section title="Reveal" hint="How photos appear as the gallery loads and as they scroll into view.">
        <Select
          label="Reveal"
          value={grid.reveal ?? 'none'}
          onChange={(v) => setGrid('reveal', v)}
          options={REVEAL.map((o) => ({ value: o.id, label: o.label }))}
          variant="muted"
          className="w-full"
        />
      </Section>
      <Section>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-13-m text-type-0">Hover effect</p>
            <p className="text-12-r text-type-3">Photos zoom in slightly and darken under the pointer.</p>
          </div>
          <Switch checked={grid.hover} onChange={(on) => setGrid('hover', on)} label="Hover effect" />
        </div>
      </Section>
    </EditorPane>
  )
}

/** A tiny sketch of masonry columns or justified rows. */
function Diagram({ kind }) {
  const cols = [[60, 36, 48], [40, 56, 44], [52, 40, 52]]
  const rows = [[34, 50, 26], [46, 54], [30, 30, 40]]
  return (
    <div className="flex h-24 gap-1 overflow-hidden rounded-lg bg-surface-2 p-1.5">
      {kind === 'vertical'
        ? cols.map((c, i) => (
            <div key={i} className="flex flex-1 flex-col gap-1">
              {c.map((h, k) => <span key={k} className="rounded-[3px] bg-type-3/40" style={{ height: h }} />)}
            </div>
          ))
        : (
          <div className="flex w-full flex-col gap-1">
            {rows.map((r, i) => (
              <div key={i} className="flex h-[26px] gap-1">
                {r.map((w, k) => <span key={k} className="rounded-[3px] bg-type-3/40" style={{ flex: w }} />)}
              </div>
            ))}
          </div>
        )}
    </div>
  )
}
