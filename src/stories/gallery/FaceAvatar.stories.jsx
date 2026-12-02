import { Check } from '@phosphor-icons/react'
import { FaceAvatar } from '../../gallery/components/FacePane'
import { people } from '../../gallery/data/faces'
import { cn } from '../../lib/utils'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/FaceAvatar.md?raw'

const byId = Object.fromEntries(people.map((p) => [p.id, p]))

export default {
  title: 'Gallery/FaceAvatar',
  component: FaceAvatar,
  parameters: specDocs(spec),
  args: { person: people[0]?.id, className: 'h-24 w-24' },
  argTypes: {
    // Pick one of the gallery's key faces (src/gallery/data/faces.js).
    person: { control: 'select', options: people.map((p) => p.id), mapping: byId, labels: Object.fromEntries(people.map((p) => [p.id, p.label])) },
    className: { control: 'text', description: 'Size and rings come from the caller' },
  },
}

export const XS = { name: 'XS 24px (people header)', args: { className: 'h-6 w-6 ring-2 ring-surface-0' } }
export const M = { name: 'M 96px (sign-in match)', args: { className: 'h-24 w-24 ring-4 ring-surface-1' } }
export const L = { name: 'L 128px (match step)', args: { className: 'h-32 w-32 ring-4 ring-surface-1' } }

/** S fills a face-grid column: 4 columns, 12px gap, in the 400px pane body. */
export const S = {
  name: 'S (face grid)',
  render: () => (
    <div className="grid w-full max-w-[400px] grid-cols-4 gap-x-3 gap-y-4">
      {people.map((p) => (
        <FaceAvatar key={p.id} person={p} className="aspect-square w-full ring-1 ring-border ring-offset-2 ring-offset-surface-1" />
      ))}
    </div>
  ),
}

/** Chosen in the FacePane grid: 2px type-0 ring and the check badge, as the caller draws them. */
export const Chosen = {
  name: 'Chosen and not chosen (face grid)',
  render: () => (
    <div className="grid w-full max-w-[400px] grid-cols-4 gap-x-3 gap-y-4">
      {people.slice(0, 4).map((p, i) => {
        const on = i % 2 === 0
        return (
          <span key={p.id} className="flex flex-col items-center gap-1.5">
            <span className="relative w-full">
              <FaceAvatar
                person={p}
                className={cn('aspect-square w-full ring-offset-2 ring-offset-surface-1 transition', on ? 'ring-2 ring-type-0' : 'ring-1 ring-border')}
              />
              {on && (
                <span className="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full bg-type-0 text-surface-1 ring-2 ring-surface-1">
                  <Check size={12} weight="bold" />
                </span>
              )}
            </span>
            <span className={cn('text-12-r tabular-nums', on ? 'text-type-0' : 'text-type-2')}>{on ? 'Chosen' : 'Not chosen'}</span>
          </span>
        )
      })}
    </div>
  ),
}

export const EveryPerson = {
  name: 'Every key face',
  render: () => (
    <div className="flex flex-wrap gap-3">
      {people.map((p) => <FaceAvatar key={p.id} person={p} className="h-16 w-16" />)}
    </div>
  ),
}
