import { useState } from 'react'
import { DotsThree } from '@phosphor-icons/react'
import { IconButton } from '../../components/ui'
import GalleriesTable from '../../photographer-dashboard/galleries/GalleriesTable'
import { getGalleries } from '../../data/galleries'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/GalleriesTable.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Galleries table',
  component: GalleriesTable,
  parameters: specDocs(spec),
}

const make = (n) => [
  ...getGalleries(),
  ...Array.from({ length: n }, (_, i) => ({ id: `demo-${i}`, title: ['Priya & Dev — Wedding', 'Alvarez family', 'Studio portraits'][i % 3], client: 'Demo', date: 'May 2026', collections: ['Highlights'], catalogId: 'default', genre: ['wedding', 'family', 'portraits'][i % 3], created: Date.UTC(2026, 10, 3 + i), status: i % 2 ? 'draft' : 'published' })),
]

/** Click a row to open its details, click a name to open the gallery; tick rows to select. */
export const Default = {
  render: function Demo() {
    const items = make(2)
    const [selected, setSelected] = useState(() => new Set())
    return (
      <div className="w-[960px] max-w-full">
        <GalleriesTable
          items={items}
          selected={selected}
          onToggle={(id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })}
          onToggleAll={(on) => setSelected(on ? new Set(items.map((g) => g.id)) : new Set())}
          renderMenu={(g) => <IconButton variant="ghost" size="sm" icon={DotsThree} label={`${g.title} options`} />}
          onOpen={(g) => alert(`Open ${g.title}`)}
        />
      </div>
    )
  },
}
