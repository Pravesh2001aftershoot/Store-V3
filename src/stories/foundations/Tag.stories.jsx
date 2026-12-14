import { Tag } from '../../components/ui'
import { CORNER_NAMES } from '../../components/ui/corners'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Tag.md?raw'
import { ToneTokens } from './tokenTable'

const TAG_TONES = ['muted', 'neutral', 'dark', 'success', 'warn', 'danger', 'info']

export default {
  title: 'Foundations/Tag',
  component: Tag,
  parameters: specDocs(spec),
  args: { children: 'Free', tone: 'neutral', size: 'sm', corner: 'pill' },
  argTypes: { tone: { control: 'inline-radio', options: TAG_TONES }, size: { control: 'inline-radio', options: ['sm', 'md'] }, corner: { control: 'inline-radio', options: CORNER_NAMES } },
}

export const Playground = {}
/** `pill` (default), `rounded` (4px) or `sharp`, the same corners as Button. */
export const Corners = {
  render: () => (
    <div className="space-y-3">
      {CORNER_NAMES.map((c) => (
        <div key={c} className="flex items-center gap-2"><span className="w-20 text-12-r text-type-2">{c}</span><Tag corner={c}>Free</Tag><Tag corner={c} tone="dark">$15</Tag><Tag corner={c} tone="success" size="md">Delivered</Tag><Tag corner={c} tone="muted" size="md">Draft</Tag></div>
      ))}
    </div>
  ),
}
export const Tones = {
  render: () => (
    <div className="flex items-center gap-2">
      <Tag tone="neutral">Free</Tag>
      <Tag tone="dark">$15</Tag>
      <Tag tone="dark">from $9</Tag>
      <Tag tone="success">Yours</Tag>
    </div>
  ),
}
export const Statuses = {
  name: 'Order statuses',
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Tag tone="warn">Pending</Tag>
      <Tag tone="success">Confirmed</Tag>
      <Tag tone="neutral">Cancelled</Tag>
      <Tag tone="danger">Failed</Tag>
      <Tag tone="info">Shipped</Tag>
    </div>
  ),
}
export const Sizes = {
  name: 'Sizes (S · M)',
  render: () => (
    <div className="space-y-3">
      <div className="flex items-center gap-2"><Tag>Free</Tag><Tag tone="dark">$15</Tag><span className="text-12-r text-type-2">S · 16px · next to titles and prices</span></div>
      <div className="flex items-center gap-2"><Tag size="md" tone="muted">Hidden</Tag><Tag size="md" tone="success">Published</Tag><Tag size="md" tone="dark">Yours</Tag><span className="text-12-r text-type-2">M · 20px · dashboard rows and tiles</span></div>
    </div>
  ),
}
export const NextToALabel = {
  name: 'Next to a label',
  render: () => (
    <div className="max-w-[360px] space-y-2">
      {[['Web size', 'Free', 'neutral'], ['High res', 'from $9', 'dark'], ['Original', 'Yours', 'success']].map(([l, t, tone]) => (
        <div key={l} className="flex items-center gap-2 rounded-xl border border-border px-3.5 py-3">
          <span className="text-14-m text-type-0">{l}</span><Tag tone={tone}>{t}</Tag>
        </div>
      ))}
    </div>
  ),
}

/** The L1 tag tokens: --ui--{surface|text|border}-tag-{tone}. No states (a tag isn't interactive); only `neutral` has a border. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <p className="max-w-[720px] text-13-r text-type-2"><code>--ui--{'{surface|text|border}'}-tag-{'{tone}'}</code>, each pointing at a semantic token.</p>
      <div className="flex flex-wrap gap-2">{TAG_TONES.map((t) => <Tag key={t} tone={t}>{t}</Tag>)}</div>
      <ToneTokens component="tag" tones={TAG_TONES} />
    </div>
  ),
}
