import { useState } from 'react'
import GalleryGrid from '../../gallery/components/GalleryGrid'
import Toaster from '../../gallery/components/Toaster'
import { notify } from '../../gallery/lib/actions'
import { CORNERS, ORIENTATION, REVEAL, SIZE, SPACING } from '../../gallery/lib/settings'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/GalleryGrid.md?raw'
import { idsOf, pagePhotos, photos, sectionsOf, useHeadings, withGallery } from './fixtures'

const toggle = (set, id) => {
  const n = new Set(set)
  n.has(id) ? n.delete(id) : n.add(id)
  return n
}

/**
 * The grid with the state GalleryPage keeps for it: favourites, hidden photos and the selection.
 * Story args `size`, `spacing`, `orientation`, `corners`, `hover` and `reveal` make up its `settings`.
 */
function Grid({ size, spacing, orientation, corners, hover, reveal, list = pagePhotos, sectioned = false, selecting: startSelecting = false, preselected = 0, favourited = 2, emptyMessage }) {
  const headings = useHeadings(list.length)
  const { ordered, sections } = sectionsOf(list)
  const shown = sectioned ? ordered : list
  const [favorites, setFavorites] = useState(() => idsOf(shown.slice(1), favourited))
  const [hidden, setHidden] = useState(() => new Set())
  const [selecting, setSelecting] = useState(startSelecting)
  const [selected, setSelected] = useState(() => idsOf(shown, preselected))
  return (
    <div className="min-h-screen bg-background">
      <GalleryGrid
        photos={shown.filter((p) => !hidden.has(p.id))}
        sections={sectioned ? sections : undefined}
        settings={{ size, spacing, orientation, corners, hover, reveal }}
        favorites={favorites}
        onFavorite={(id) => setFavorites((s) => toggle(s, id))}
        hidden={hidden}
        onHide={(id) => { setHidden((s) => toggle(s, id)); notify('Photo hidden — find it under Hidden') }}
        onOpen={(i) => notify(`Open photo ${i + 1} in the lightbox`)}
        onBuy={(p) => notify(`Buy a print of ${p.name}`)}
        selecting={selecting}
        selected={selected}
        onSelect={(i) => {
          setSelecting(true)
          setSelected((s) => toggle(s, shown[i].id))
        }}
        headings={headings}
        emptyMessage={emptyMessage}
      />
      <Toaster />
    </div>
  )
}

export default {
  title: 'Gallery/GalleryGrid',
  component: GalleryGrid,
  decorators: [withGallery],
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  args: { size: 'medium', spacing: 'thin', orientation: 'vertical', corners: 'edgy', hover: true, reveal: 'none' },
  argTypes: {
    size: { control: 'inline-radio', options: SIZE.map((o) => o.id), description: 'Story only: settings.size' },
    spacing: { control: 'inline-radio', options: SPACING.map((o) => o.id), description: 'Story only: settings.spacing' },
    orientation: { control: 'inline-radio', options: ORIENTATION.map((o) => o.id), description: 'Story only: settings.orientation' },
    corners: { control: 'inline-radio', options: CORNERS.map((o) => o.id), description: 'Story only: settings.corners' },
    hover: { control: 'boolean', description: 'Story only: settings.hover' },
    reveal: { control: 'select', options: REVEAL.map((o) => o.id), description: 'Story only: settings.reveal (how photos arrive as they scroll into view; changing it replays)' },
    photos: { control: false }, sections: { control: false }, settings: { control: false }, favorites: { control: false }, hidden: { control: false },
    selected: { control: false }, headings: { control: false }, onFavorite: { control: false }, onHide: { control: false }, onOpen: { control: false },
    onBuy: { control: false }, onSelect: { control: false }, onEditHeading: { control: false }, resetKey: { control: false }, minCount: { control: false },
    selecting: { control: false }, emptyMessage: { control: false },
  },
  render: (args) => <Grid {...args} />,
}

export const Default = { name: 'Default (medium, thin, vertical)' }

export const Small = { name: 'Small (4 per row)', args: { size: 'small' } }

export const Large = { name: 'Large (2 per row)', args: { size: 'large' } }

export const Airy = { name: 'Airy spacing', args: { spacing: 'airy' } }

export const NoSpacing = { name: 'No spacing', args: { spacing: 'none' } }

export const Horizontal = { name: 'Horizontal (justified rows)', args: { orientation: 'horizontal' } }

export const Rounded = { name: 'Rounded corners', args: { corners: 'rounded', spacing: 'airy' } }

export const HoverOff = { name: 'Hover effect off', args: { hover: false } }

/** `reveal`: how photos arrive as the grid loads and as they scroll in. Pick another in the controls to replay it; every preset: Foundations/Interactions. */
export const RevealBlur = { name: 'Reveal: Basic - Blur', args: { reveal: 'blur' } }

export const RevealAlign = { name: 'Reveal: Align', args: { reveal: 'align' } }

export const RevealUnveil = { name: 'Reveal: Unveil', args: { reveal: 'unveil', spacing: 'airy' } }

export const RevealParallax = { name: 'Reveal: Parallax', args: { reveal: 'parallax', size: 'large' } }

export const WithSections = {
  name: 'Collections as sections',
  render: (args) => <Grid {...args} list={photos.slice(0, 48)} sectioned />,
}

export const Selecting = {
  name: 'Selecting',
  render: (args) => <Grid {...args} selecting preselected={3} />,
}

export const Loading = {
  name: 'Loading more (scroll down)',
  render: (args) => <Grid {...args} list={photos.slice(0, 60)} />,
}

export const Empty = {
  name: 'Empty (Favourites)',
  render: (args) => <Grid {...args} list={[]} emptyMessage="No favourites yet. Tap the heart on any photo to add it here." />,
}

export const Tablet = { name: 'Tablet (3 per row)', globals: { viewport: { value: 'tablet' } } }

export const Phone = { name: 'Phone (2 per row)', globals: { viewport: { value: 'phone' } } }

export const PhoneLarge = { name: 'Phone, large (1 per row)', args: { size: 'large' }, globals: { viewport: { value: 'phone' } } }

export const PhoneAiry = { name: 'Phone, airy', args: { spacing: 'airy' }, globals: { viewport: { value: 'phone' } } }
