import EmailCard from '../../photographer-dashboard/emails/EmailCard'
import { DEFAULT_BRAND } from '../../photographer-dashboard/emails/emails'
import { createDoc } from '../../photographer-dashboard/emails/core/doc'
import { ACCENTS } from '../../photographer-dashboard/emails/core/tokens'
import spec from '../../../design-system/components/primitives/EmailCard.md?raw'
import { specDocs } from '../../../.storybook/specDocs'
import { HIDE_THEME } from '../../../.storybook/theme'

// A library card for an email: a live thumbnail on a surface-2 panel, the name, a detail line and, for
// automations, campaigns and migrations, when it sends. Tokens: surface-2 (panel), surface-1 (frame), type-0 / 2 / 3.

const doc = createDoc('gallery-expiring')

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Email card',
  component: EmailCard,
  parameters: specDocs(spec),
  args: { doc, brand: DEFAULT_BRAND, to: '#', title: 'Gallery expiring', detail: 'A heads-up before the gallery closes.' },
  decorators: [(Story) => <div className="w-[300px]"><Story /></div>],
}

export const Default = {}

/** An automation: when it sends is shown under the detail. */
export const WithTrigger = { args: { trigger: 'Sends: 7 days before the gallery expires' } }

/** A match for the description typed in the library. */
export const BestMatch = { args: { best: true } }

/** A saved email, with its ⋯ menu. */
export const WithMenu = {
  args: {
    detail: 'Automations · edited Dec 21',
    menuLabel: 'Gallery expiring options',
    menu: [{ label: 'Open' }, { label: 'Duplicate' }, null, { label: 'Delete', danger: true }],
  },
}

/** The card follows the brand kit: every accent. */
export const Accents = {
  decorators: [],
  render: (args) => (
    <div className="grid w-[960px] max-w-full grid-cols-3 gap-4">
      {ACCENTS.map((a) => <EmailCard key={a.id} {...args} brand={{ ...DEFAULT_BRAND, accent: a.id }} title={a.label} detail="Accent" />)}
    </div>
  ),
}
