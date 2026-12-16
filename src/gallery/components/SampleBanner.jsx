import { Sparkle } from '@phosphor-icons/react'
import { Alert, Button, useIsPhone } from '../../components/ui'

// Set for this browser tab when a gallery opens with `?tour=sample` (the dashboard welcome's View sample gallery).
export const SAMPLE_TOUR = 'store-v3:sample-tour'
export const SAMPLE_TOUR_PARAM = 'tour'

/** Whether this tab is on the sample-gallery tour. Reading `?tour=sample` starts it for the tab. */
export function sampleTourOn() {
  try {
    if (new URLSearchParams(window.location.search).get(SAMPLE_TOUR_PARAM) === 'sample') sessionStorage.setItem(SAMPLE_TOUR, '1')
    return sessionStorage.getItem(SAMPLE_TOUR) === '1'
  } catch { return false }
}
export const endSampleTour = () => { try { sessionStorage.removeItem(SAMPLE_TOUR) } catch { /* ignore */ } }

/**
 * Strip at the very top of a gallery opened as the photographer's sample: "This is a sample gallery",
 * with **Explore other features** and **Create your own**. Built on the library `Alert` (`info`).
 * From 640px the two buttons sit on the right of the alert; on phones they stack under it, full
 * width, Create your own on top.
 */
export default function SampleBanner({ onExplore, onCreate }) {
  const phone = useIsPhone()
  const actions = (
    <>
      <Button variant="outline" size={phone ? '2xl' : 'md'} onClick={onExplore}>Explore other features</Button>
      <Button size={phone ? '2xl' : 'md'} onClick={onCreate}>Create your own</Button>
    </>
  )
  return (
    <div className="bg-background p-2 sm:p-3">
      <Alert tone="info" icon={Sparkle} title="This is a sample gallery" action={!phone && <div className="flex gap-2">{actions}</div>}>
        It’s what your clients see when you share a gallery. Explore the rest of Galleries, or create your own.
      </Alert>
      {phone && <div className="mt-2 flex flex-col-reverse gap-2">{actions}</div>}
    </div>
  )
}
