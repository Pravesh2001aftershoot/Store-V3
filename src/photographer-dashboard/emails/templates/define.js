import { B } from '../core/blocks'

/**
 * Defines a template. `blocks` is a function so every email made from it gets fresh block ids.
 * `trigger` (when it sends) is reference only: shown on cards and in the editor, never put in the email.
 */
export const tpl = (id, purpose, name, description, tags, subject, preheader, blocks, trigger) => ({ id, purpose, name, description, tags, subject, preheader, blocks, trigger })

/** The shared opening and closing of most emails. */
export const open = (art) => [B.header(), B.illo(art)]
export const close = (note) => [B.spacer(8), B.footer(note ? { note } : undefined)]
export { B }
