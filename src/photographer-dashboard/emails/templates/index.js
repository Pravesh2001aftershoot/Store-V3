import { B } from '../core/blocks'
import transactional from './transactional'
import automation from './automation'
import communication from './communication'
import promotional from './promotional'
import campaign from './campaign'
import migration from './migration'

// Every email template lives in this folder: one file per category, each exporting its templates.
// To add a category, add a file here, list it in PURPOSES and TEMPLATES below, and add words for it to rank.js if needed.

export const PURPOSES = [
  { id: 'transactional', label: 'Transactional', hint: 'Sent because a client did something: delivery, receipts, bookings' },
  { id: 'automation', label: 'Automations', hint: 'Sent on their own when something happens in a gallery or store' },
  { id: 'communication', label: 'Communication', hint: 'A personal note: welcome, prep, reviews, news' },
  { id: 'promotional', label: 'Promotional', hint: 'A one-off offer: mini sessions, prints, gift cards' },
  { id: 'campaign', label: 'Campaigns', hint: 'Seasonal sends with a start date' },
  { id: 'migration', label: 'Gallery migration', hint: 'Updates while old galleries move into Aftershoot' },
]

export const purposeLabel = (id) => PURPOSES.find((p) => p.id === id)?.label ?? id
/** Categories whose templates have a "Sends:" trigger. */
export const TRIGGER_PURPOSES = ['automation', 'campaign', 'migration']

const BLANK = {
  id: 'blank', purpose: 'communication', name: 'Blank email', description: 'Start from a header and footer and add your own blocks.', tags: ['blank', 'scratch', 'custom'],
  subject: '', preheader: '', blocks: () => [B.header(), B.spacer(16), B.footer()],
}

export const TEMPLATES = [...transactional, ...automation, ...communication, ...promotional, ...campaign, ...migration]
export const templateById = (id) => (id === 'blank' ? BLANK : TEMPLATES.find((t) => t.id === id))
export { BLANK }
