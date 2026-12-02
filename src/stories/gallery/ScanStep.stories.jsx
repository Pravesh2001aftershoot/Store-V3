import { within, userEvent, fn } from 'storybook/test'
import { ScanStep } from '../../gallery/components/FacePane'
import { photos } from '../../data/gallery'
import { cameraBlocked, cameraFake, cameraWaiting, selfieFile } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/ScanStep.md?raw'

// There's no real camera in Storybook: each story stubs getUserMedia (fixtures.jsx) to reach one state.
// Docs render each story in its own iframe so the stubs don't meet.

export default {
  title: 'Gallery/ScanStep',
  component: ScanStep,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  args: { total: photos.length, onFound: fn() },
  argTypes: { onFound: { control: false } },
  // The step's place in FacePane: the 440px pane body, 20px padding.
  render: (args) => (
    <div className="min-h-screen bg-surface-1">
      <div className="mx-auto w-full max-w-[440px] p-5">
        <ScanStep {...args} />
      </div>
    </div>
  ),
}

const uploadSelfie = async ({ canvasElement }) => {
  const input = canvasElement.querySelector('input[type="file"]')
  await within(canvasElement).findByRole('button', { name: /Upload a selfie/ })
  await userEvent.upload(input, await selfieFile())
}

export const Waiting = { name: 'Waiting for the camera', beforeEach: cameraWaiting }
export const Live = { name: 'Live (simulated camera feed)', beforeEach: cameraFake }
export const Blocked = { name: 'Camera blocked', beforeEach: cameraBlocked }
export const Scanning = { name: 'Scanning (selfie upload)', beforeEach: cameraBlocked, play: uploadSelfie }

export const PhoneBlocked = { name: 'Phone, camera blocked', beforeEach: cameraBlocked, globals: { viewport: { value: 'phone' } } }
export const PhoneScanning = { name: 'Phone, scanning (selfie upload)', beforeEach: cameraBlocked, play: uploadSelfie, globals: { viewport: { value: 'phone' } } }
