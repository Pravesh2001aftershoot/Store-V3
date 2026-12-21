import { uid } from './uid'
import { templateById } from '../templates'

/** A new email from a template: fresh block ids, light theme. */
export function createDoc(templateId) {
  const t = templateById(templateId)
  if (!t) return null
  return { id: uid(), templateId: t.id, name: t.name, purpose: t.purpose, trigger: t.trigger, subject: t.subject, preheader: t.preheader, theme: 'light', blocks: t.blocks(), updatedAt: Date.now() }
}
