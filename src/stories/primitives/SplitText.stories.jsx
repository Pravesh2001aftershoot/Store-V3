import { SplitText } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/SplitText.md?raw'

// Word-by-word heading reveal. Use the toolbar's "Remount component" to replay.
export default {
  title: 'Primitives/SplitText',
  component: SplitText,
  parameters: specDocs(spec),
  args: { text: 'Lexie & Taylor, an engagement session', as: 'h1', delay: 0, className: 'text-48-sb text-type-0' },
  argTypes: { as: { control: 'inline-radio', options: ['h1', 'h2', 'p'] }, delay: { control: { type: 'number', step: 0.1 } } },
}

export const Heading = {}
export const Display = { args: { text: 'Hello, I’m Esteban', className: 'text-48-sb md:text-72-sb text-type-0' } }
