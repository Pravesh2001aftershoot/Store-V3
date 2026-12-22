import GalleryDetails, { StatusTag } from '../../photographer-dashboard/galleries/GalleryDetails'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/GalleryDetails.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'

const meta = { catalog: 'Main catalog', kit: 'Studio brand kit', genre: 'Wedding', created: 'Nov 3, 2026', published: true }

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Gallery details',
  component: GalleryDetails,
  parameters: specDocs(spec),
  args: { meta, count: 356 },
}

/** The card's ⓘ popover: label left, value right. The card shows the status on its cover, so the popover leaves it out. */
export const List = { args: { fields: ['catalog', 'kit', 'files', 'genre', 'created'] }, decorators: [(Story) => <div className="w-[268px] rounded-xl border border-border p-4"><Story /></div>] }

/** An expanded table row: label over value, in columns. */
export const Grid = { args: { layout: 'grid', fields: ['catalog', 'kit', 'genre', 'status'] }, decorators: [(Story) => <div className="w-[720px] max-w-full"><Story /></div>] }

/** Nothing set yet: the draft's status and "—" for a genre that isn't set. */
export const Draft = { args: { meta: { ...meta, genre: '—', published: false }, count: 0 }, decorators: List.decorators }

export const Status = { render: () => <div className="flex gap-2"><StatusTag published /><StatusTag published={false} /></div> }
