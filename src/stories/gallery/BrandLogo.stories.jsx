import { useEffect, useState } from 'react'
import BrandLogo from '../../components/BrandLogo'
import { LOGO_SIZES, useBrandKits } from '../../data/brandKits'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/BrandLogo.md?raw'
import { gallery, withGallery } from './fixtures'

/** The logo as the default brand kit sets it, on a dark and a light backdrop. Story controls seed the kit. */
function Demo({ mode, text, font, size, where }) {
  const brand = useBrandKits()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    brand.edit(brand.defaultId, 'logo', { mode, text: { value: text, font, bold: false, wide: false, upper: false }, coverSize: size, footerSize: size })
    setReady(true)
  }, [mode, text, font, size]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!ready) return null
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="grid h-28 place-items-center rounded-2xl bg-static-black"><BrandLogo gallery={gallery} tone="on-dark" where={where} /></div>
      <div className="grid h-28 place-items-center rounded-2xl bg-surface-2 ring-1 ring-border"><BrandLogo gallery={gallery} tone="on-light" where={where} /></div>
    </div>
  )
}

export default {
  title: 'Gallery/BrandLogo',
  component: BrandLogo,
  decorators: [withGallery],
  parameters: specDocs(spec),
  args: { mode: 'text', text: 'Esteban Gill', font: 'serif', size: 'm', where: 'cover' },
  argTypes: {
    mode: { control: 'inline-radio', options: ['image', 'text'], description: 'Story only: the kit’s logo type' },
    text: { control: 'text', description: 'Story only: the text logo' },
    font: { control: 'inline-radio', options: ['sans', 'serif', 'mono'] },
    size: { control: 'inline-radio', options: LOGO_SIZES.map((s) => s.id), description: 'Story only: the kit’s size' },
    where: { control: 'inline-radio', options: ['cover', 'footer'] },
  },
  render: (args) => <Demo {...args} />,
}

export const TextLogo = { name: 'Text logo' }
export const StudioLogo = { name: 'No logo set (studio logo, recoloured)', args: { mode: 'image' } }
export const Large = { args: { size: 'l' } }
export const Small = { args: { size: 's' } }
