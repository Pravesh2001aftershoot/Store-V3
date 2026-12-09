import { useEffect } from 'react'
import ScreenshotGuard from '../../gallery/components/ScreenshotGuard'
import { Button } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/ScreenshotGuard.md?raw'
import { overlayParameters, pagePhotos } from './fixtures'

/** A page of photos for the shield to blur. */
const Backdrop = ({ children }) => (
  <div className="relative min-h-screen bg-background">
    <div className="grid grid-cols-2 gap-1 p-1 sm:grid-cols-3 lg:grid-cols-4">
      {pagePhotos.slice(0, 16).map((p) => (
        <img key={p.id} src={p.thumb} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" />
      ))}
    </div>
    {children}
  </div>
)

/**
 * The shield shows itself on a screenshot key or when the window loses focus. `on: 'blur'` tells it
 * the window went to the background (held until focus comes back). Print Screen is never sent on
 * load: the guard clears the clipboard when it sees that key, so only the button below sends it.
 */
function Demo({ on }) {
  useEffect(() => {
    if (!on) return
    const t = setTimeout(() => window.dispatchEvent(new Event('blur')), 200)
    return () => clearTimeout(t)
  }, [on])
  return (
    <Backdrop>
      <div className="fixed inset-x-0 top-4 z-[100] flex justify-center px-4">
        <Button size="xl" variant="outline" className="max-sm:w-full" onClick={pressKey}>Press Print Screen (clears your clipboard)</Button>
      </div>
      <ScreenshotGuard />
    </Backdrop>
  )
}

const pressKey = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PrintScreen' }))

export default {
  title: 'Gallery/ScreenshotGuard',
  component: ScreenshotGuard,
  parameters: { ...specDocs(spec), ...overlayParameters(specDocs(spec).docs) },
  render: () => <Demo on="blur" />,
}

export const Held = { name: 'Shown while the window is in the background' }

export const Hidden = { name: 'Hidden: press the button to show it for 2.5s', render: () => <Demo /> }

export const Phone = { name: 'Phone', globals: { viewport: { value: 'phone' } } }
