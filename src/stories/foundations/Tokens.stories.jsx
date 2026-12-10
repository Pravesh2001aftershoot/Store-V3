import { useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, MagnifyingGlass, ShoppingBag, DownloadSimple, X, Plus, ArrowRight, Check } from '@phosphor-icons/react'
import { Button } from '../../components/ui'

// Radius, elevation, motion and iconography foundations. Values from DesignSystem.md and src/index.css.

const Page = ({ title, note, children }) => (
  <div className="mx-auto max-w-[1200px] p-8">
    <h2 className="text-24-m text-type-0">{title}</h2>
    <p className="mt-1 max-w-[640px] text-14-r-p text-type-2">{note}</p>
    <div className="mt-8">{children}</div>
  </div>
)

const Caption = ({ name, value, use }) => (
  <div className="mt-3 space-y-0.5">
    <p className="text-14-sb text-type-0">{name}</p>
    <p className="text-12-r tabular-nums text-type-2">{value}</p>
    {use && <p className="text-12-r-p text-type-3">{use}</p>}
  </div>
)

export default {
  title: 'Foundations',
  parameters: { layout: 'fullscreen' },
  tags: ['!autodocs'],
}

export const Radius = {
  render: () => (
    <Page title="Radius" note="The base radius is --radius: 0.75rem (12px). Pills for anything you press; 12–16px for cards and sheets.">
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ['rounded-full', 'pill', 'Buttons, badges, chips, tabs', 'rounded-full'],
          ['rounded-2xl', '16px', 'Large cards, sheets, panes', 'rounded-2xl'],
          ['rounded-xl', '12px', 'Cards, notices, option cards', 'rounded-xl'],
          ['rounded-lg', '12px (--radius)', 'Inputs, list rows', 'rounded-lg'],
          ['rounded-md', '10px', 'Small inner elements', 'rounded-md'],
          ['rounded-sm', '8px', 'Small inner elements', 'rounded-sm'],
        ].map(([name, value, use, cls]) => (
          <div key={name}>
            <div className={`h-24 border border-border bg-surface-2 ${cls}`} />
            <Caption name={name} value={value} use={use} />
          </div>
        ))}
      </div>
    </Page>
  ),
}

export const Elevation = {
  render: () => (
    <Page title="Elevation and effects" note="Shadows are kept to a minimum. Separation comes from borders and surface changes.">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="h-28 rounded-xl border border-border bg-surface-1" />
          <Caption name="Border" value="1px border (#ebebeb)" use="The default way to separate a card from the page" />
        </div>
        <div>
          <div className="grid h-28 place-items-center rounded-xl bg-surface-2">
            <Button size="xl">Primary</Button>
          </div>
          <Caption name="Primary button" value="0 1px 2px rgba(0,0,0,.2) + inset 0 1px 0 rgba(255,255,255,.08)" />
        </div>
        <div>
          <div className="relative h-28 overflow-hidden rounded-xl">
            <img src="https://picsum.photos/id/1011/600/300" alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-x-3 bottom-3 rounded-full bg-surface-1-90 px-4 py-2 text-13-m text-type-0 backdrop-blur">surface-1/90 + blur</div>
          </div>
          <Caption name="Translucent overlay" value="bg-surface-1-90 backdrop-blur" use="Sticky bars, tile actions" />
        </div>
        <div>
          <div className="wall h-28 rounded-xl" />
          <Caption name=".wall" value="radial-gradient #fff → #f3f3f2 → #ebeae8" use="Backdrop for product mockups" />
        </div>
      </div>
    </Page>
  ),
}

const ease = [0.22, 1, 0.36, 1]

export const Motion = {
  render: function MotionDemo() {
    const [on, setOn] = useState(false)
    return (
      <Page
        title="Motion"
        note="One curve everywhere: cubic-bezier(0.22, 1, 0.36, 1). Press Play to compare the standard durations."
      >
        <Button onClick={() => setOn((v) => !v)} size="md">{on ? 'Reset' : 'Play'}</Button>
        <div className="mt-6 space-y-4">
          {[
            [0.3, 'Buttons and hover changes'],
            [0.35, 'Number changes, segmented pill, bottom sheet'],
            [0.45, 'Accordions and step pills'],
            [0.9, 'Reveals and SplitText'],
          ].map(([d, use]) => (
            <div key={d} className="grid items-center gap-4 sm:grid-cols-[220px_1fr]">
              <div>
                <p className="text-14-sb tabular-nums text-type-0">{d}s</p>
                <p className="text-12-r text-type-2">{use}</p>
              </div>
              <div className="relative h-10 rounded-full bg-surface-2">
                <motion.div
                  className="absolute left-1 top-1 h-8 w-8 rounded-full bg-type-0"
                  animate={{ left: on ? 'calc(100% - 36px)' : '4px' }}
                  transition={{ duration: d, ease }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-12-r text-type-3">Press feedback: buttons scale to 0.98 while pressed.</p>
      </Page>
    )
  },
}

export const Iconography = {
  render: () => (
    <Page
      title="Iconography"
      note="Phosphor icons. 14–16px in dense controls, 18px in nav and toolbar buttons. Regular weight by default, fill for an active state, bold for small arrows and plus/minus. Icon-only buttons need an aria-label."
    >
      <div className="flex flex-wrap items-end gap-10">
        {[14, 16, 18, 22].map((s) => (
          <div key={s} className="text-center">
            <div className="flex gap-3 text-type-0">
              <MagnifyingGlass size={s} /><ShoppingBag size={s} /><DownloadSimple size={s} /><X size={s} />
            </div>
            <p className="mt-2 text-12-r tabular-nums text-type-2">{s}px</p>
          </div>
        ))}
        <div className="text-center">
          <div className="flex gap-3">
            <Heart size={18} className="text-type-0" /><Heart size={18} weight="fill" className="text-destructive" />
          </div>
          <p className="mt-2 text-12-r text-type-2">regular · fill (active)</p>
        </div>
        <div className="text-center">
          <div className="flex gap-3 text-type-0">
            <Plus size={14} weight="bold" /><ArrowRight size={14} weight="bold" /><Check size={14} weight="bold" />
          </div>
          <p className="mt-2 text-12-r text-type-2">bold (small marks)</p>
        </div>
      </div>
    </Page>
  ),
}
