import { ArrowCounterClockwise, Bell, CheckCircle, DownloadSimple, Heart, Info, Lightbulb, Lock, Question, ShieldCheck, Sparkle, Warning, WarningCircle, X } from '@phosphor-icons/react'

// A Phosphor icon picker for Storybook controls: `argTypes: { icon: iconControl() }` gives a select of these names
// and passes the component itself to the story. `none` passes `false` (the component drops its icon).
export const ICONS = { Info, Warning, WarningCircle, CheckCircle, Bell, Lightbulb, Question, ShieldCheck, Lock, Sparkle, Heart, DownloadSimple, ArrowCounterClockwise, X }

/** `extra` adds entries before the icons, e.g. `{ default: undefined }` for "the component's own icon". */
export const iconControl = (extra = {}, description) => {
  const mapping = { ...extra, ...ICONS }
  return { control: 'select', options: Object.keys(mapping), mapping, ...(description && { description }) }
}
