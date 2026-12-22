import { useEffect, useState } from 'react'
import { LogoEditor, SocialsEditor, TermsEditor, WatermarkEditor } from '../../photographer-dashboard/brand/KitEditors'
import { useBrandKits } from '../../data/brandKits'
import { useBreakpoint } from '../../gallery/lib/hooks'
import { coverPhoto, withStoryGallery } from '../templates/fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/BrandKitEditors.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'

/**
 * One of the Brand kit's editors docked beside a blank stage, the way the Brand kit tab docks them. It edits the
 * default brand kit (saved in this browser, like the app), seeded by the story's `seed`.
 */
function Demo({ Editor, seed, extra }) {
  const brand = useBrandKits()
  const kit = brand.kits.find((k) => k.id === brand.defaultId)
  const phone = useBreakpoint() === 'mobile'
  const [peek, setPeek] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    Object.entries(seed ?? {}).forEach(([area, patch]) => brand.edit(kit.id, area, patch))
    setReady(true)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (!ready) return null
  return (
    <div className="flex min-h-screen bg-surface-2">
      <div className="flex-1" />
      <aside className="h-screen w-[400px] border-l border-border bg-surface-1">
        <Editor open inline kit={kit} onEdit={(area, patch) => brand.edit(kit.id, area, patch)} phone={phone} peek={peek} onPeek={setPeek} photo={coverPhoto} {...extra} />
      </aside>
    </div>
  )
}

const OFF = { watermark: { on: false } }

export default {
  title: 'Gallery editor/BrandKitEditors',
  component: LogoEditor,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  decorators: [withStoryGallery],
  argTypes: { ...HIDE_THEME, open: { control: false }, kit: { control: false }, onEdit: { control: false }, photo: { control: false } },
}

export const Logo = { render: () => <Demo Editor={LogoEditor} seed={{ logo: { mode: 'image', light: null, dark: null, coverSize: 'm', footerSize: 'm' } }} /> }
export const TextLogo = {
  name: 'Logo, text logo',
  render: () => <Demo Editor={LogoEditor} seed={{ logo: { mode: 'text', text: { value: 'Esteban Gill', font: 'serif', bold: false, wide: true, upper: true }, coverSize: 'l' } }} />,
}
export const Watermark = { render: () => <Demo Editor={WatermarkEditor} seed={{ watermark: { on: true, kind: 'text', text: '© Esteban Gill', rotation: -20, opacity: 60 } }} /> }
export const WatermarkOff = { name: 'Watermark, off', render: () => <Demo Editor={WatermarkEditor} seed={OFF} /> }
export const Terms = { render: () => <Demo Editor={TermsEditor} seed={{ terms: { on: true, title: 'Terms & conditions', body: 'Photos are for personal use only.' } }} /> }
export const Socials = {
  name: 'Social links',
  render: () => <Demo Editor={SocialsEditor} seed={{ socials: [{ platform: 'instagram', value: '@estebangill' }, { platform: 'tiktok', value: 'estebangill' }, { platform: 'website', value: 'estebangill.com' }] }} />,
}
export const SocialsUnset = { name: 'Social links, not set up (profile defaults)', render: () => <Demo Editor={SocialsEditor} seed={{ socials: null }} /> }
export const Phone = { name: 'Phone (sheet)', globals: { viewport: { value: 'phone' } }, render: () => <Demo Editor={LogoEditor} extra={{ inline: false }} /> }
