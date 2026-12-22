import { useState } from 'react'
import { Palette, Trash } from '@phosphor-icons/react'
import { BarButton, SelectionBar } from '../../photographer-dashboard/components/SelectionBar'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/DashboardSelectionBar.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Selection bar (dashboard)',
  component: SelectionBar,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
}

/** The galleries' bar: Apply brand kit and Delete. Tick "Select all" to see the count change; ✕ clears it. */
export const Default = {
  render: function Demo() {
    const [count, setCount] = useState(2)
    return (
      <div className="h-[200px]">
        <SelectionBar count={count} total={5} onAll={() => setCount(5)} onClear={() => setCount(0)}>
          <BarButton icon={Palette} label="Apply brand kit" />
          <BarButton icon={Trash} label="Delete" danger />
        </SelectionBar>
        {count === 0 && <button className="m-4 text-14-m underline" onClick={() => setCount(2)}>Select two again</button>}
      </div>
    )
  },
}
