import { Images, SidebarSimple } from '@phosphor-icons/react'
import { Tip } from '../../photographer-dashboard/components/ui'

// The dashboard's rail tooltip: a dark label beside an icon, shown on hover or keyboard focus of its
// `group relative` trigger. Used by the gallery step rail (right), the parts rails (left) and the
// collapsed sidebar (right). Hidden on phones.

export default {
  title: 'Primitives/Rail tooltip',
  component: Tip,
  args: { title: 'Galleries', detail: '3', side: 'right' },
  argTypes: { side: { control: 'inline-radio', options: ['right', 'left'] } },
  render: (args) => (
    <div className={args.side === 'right' ? 'flex p-6' : 'flex justify-end p-6'}>
      <button type="button" aria-label={args.title} className="group relative grid h-10 w-10 place-items-center rounded-lg text-type-2 hover:bg-surface-2-60 hover:text-type-0">
        <Images size={20} />
        <Tip {...args} />
      </button>
    </div>
  ),
}

export const WithHint = {}
export const TitleOnly = {
  args: { title: 'Expand sidebar', detail: undefined },
  render: (args) => (
    <div className="flex p-6">
      <button type="button" aria-label={args.title} className="group relative grid h-10 w-10 place-items-center rounded-full text-type-2 hover:bg-surface-2">
        <SidebarSimple size={20} />
        <Tip {...args} />
      </button>
    </div>
  ),
}
export const OpensLeft = { args: { title: 'Cover', detail: 'Template: Full bleed', side: 'left' } }
