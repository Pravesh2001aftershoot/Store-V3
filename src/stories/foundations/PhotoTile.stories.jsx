import { useState } from 'react'
import { PhotoTile } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/PhotoTile.md?raw'
import { photos } from '../../data/gallery'

export default {
  title: 'Foundations/PhotoTile',
  component: PhotoTile,
  parameters: specDocs(spec),
  args: { src: photos[0].thumb ?? photos[0].src, label: 'Use photo', selected: false },
  decorators: [(Story) => <div className="w-[120px]"><Story /></div>],
}

export const Playground = {}
export const States = {
  decorators: [(Story) => <div className="w-[400px]"><Story /></div>],
  render: () => (
    <div className="grid grid-cols-4 gap-1.5">
      <PhotoTile src={photos[0].thumb ?? photos[0].src} label="Default" />
      <PhotoTile src={photos[1].thumb ?? photos[1].src} label="Selected" selected />
      <PhotoTile src={photos[2].thumb ?? photos[2].src} label="In spot 2" badge={2} />
      <PhotoTile selected={false}>Cover photo</PhotoTile>
    </div>
  ),
}

function Picker({ cols = 3, cover = false }) {
  const [value, setValue] = useState(cover ? null : photos[0].id)
  return (
    <div className={`grid gap-1.5 ${cols === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
      {cover && <PhotoTile selected={!value} onClick={() => setValue(null)}>Cover photo</PhotoTile>}
      {photos.slice(0, cover ? 7 : 9).map((p) => (
        <PhotoTile key={p.id} src={p.thumb ?? p.src} label={`Use ${p.name}`} selected={value === p.id} onClick={() => setValue(p.id)} />
      ))}
    </div>
  )
}
/** The cover editor's "From this gallery" grid: 3 across. */
export const CoverPicker = { name: 'Cover photo picker', decorators: [(Story) => <div className="w-[360px]"><Story /></div>], render: () => <Picker /> }
/** The footer editor's "Card photo": a text tile first, 4 across. */
export const FooterPicker = { name: 'Card photo picker (footer)', decorators: [(Story) => <div className="w-[360px]"><Story /></div>], render: () => <Picker cols={4} cover /> }
/** Another size: the uploaded photo in the cover editor (80 × 56). */
export const Wide = { name: 'Uploaded photo (80 × 56)', render: () => <PhotoTile src={photos[3].thumb ?? photos[3].src} label="Use uploaded photo" selected className="h-14 w-20" /> }
