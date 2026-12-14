import { useState } from 'react'
import { TemplateCard } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/TemplateCard.md?raw'
import { photos } from '../../data/gallery'

/** A stand-in preview: a photo with a title over it, like a cover template thumbnail. */
const Preview = ({ photo, title, align = 'center' }) => (
  <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-surface-2">
    <img src={photo.thumb ?? photo.src} alt="" className="absolute inset-0 h-full w-full object-cover" />
    <div className={`absolute inset-0 flex items-end bg-gradient-to-t from-scrim-60 to-transparent p-3 ${align === 'center' ? 'justify-center' : 'justify-start'}`}>
      <span className="text-14-sb text-static-white">{title}</span>
    </div>
  </div>
)

const TEMPLATES = [
  { id: 'classic', name: 'Classic', align: 'center' },
  { id: 'editorial', name: 'Editorial', align: 'start' },
  { id: 'minimal', name: 'Minimal', align: 'center' },
  { id: 'split', name: 'Split', align: 'start' },
]

export default {
  title: 'Foundations/TemplateCard',
  component: TemplateCard,
  parameters: specDocs(spec),
  args: { name: 'Classic', selected: true },
  decorators: [(Story) => <div className="max-w-[360px]"><Story /></div>],
  render: (args) => (
    <TemplateCard {...args}>
      <Preview photo={photos[0]} title="Lexie & Taylor" />
    </TemplateCard>
  ),
}

export const Playground = {}

function Picker() {
  const [value, setValue] = useState('classic')
  return (
    <div className="grid grid-cols-2 gap-3">
      {TEMPLATES.map((t, i) => (
        <TemplateCard key={t.id} name={t.name} selected={value === t.id} onClick={() => setValue(t.id)}>
          <Preview photo={photos[i]} title="Lexie & Taylor" align={t.align} />
        </TemplateCard>
      ))}
    </div>
  )
}
/** Two across, as in the cover editor's Templates tab. The footer and heading editors stack them one per row. */
export const Grid = { name: 'Picker (cover editor)', render: () => <Picker /> }
