import { useState } from 'react'
import { AnimatedNumber, Button } from '../../components/ui'
import { money } from '../../lib/utils'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/AnimatedNumber.md?raw'

export default {
  title: 'Primitives/AnimatedNumber',
  component: AnimatedNumber,
  parameters: specDocs(spec),
  args: { value: 65 },
  argTypes: { value: { control: { type: 'number' } }, format: { control: false } },
}

export const Plain = { render: (args) => <p className="text-30-m text-type-0"><AnimatedNumber {...args} /></p> }

export const Price = {
  render: function PriceDemo() {
    const [n, setN] = useState(65)
    return (
      <div className="flex flex-wrap items-center gap-4">
        <p className="text-30-m text-type-0"><AnimatedNumber value={n} format={money} /></p>
        <Button size="md" variant="outline" onClick={() => setN((v) => v + 24)}>Add a frame (+$24)</Button>
        <Button size="md" variant="ghost" onClick={() => setN(65)}>Reset</Button>
      </div>
    )
  },
}
