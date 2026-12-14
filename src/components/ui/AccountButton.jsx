import { forwardRef } from 'react'
import { CaretDown } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Avatar } from './Avatar'
import { Tooltip } from './Tooltip'

// The signed-in person's row that opens their account menu (the dashboard sidebar's foot). Colours come from its
// own L1 component tokens, --ui--{surface|text|border}-account-button[-{part}][-{state}] (src/index.css).
// Spec: design-system/components/primitives/AccountButton.md

/**
 * Avatar, name and a caret that turns over while the menu is open. `compact` (an icon rail) shows the avatar only,
 * names the button "{name}, account" and gives it a `Tooltip` on the right (hidden while open). `open` holds the
 * filled look and turns the caret; `current` (you're on the account pages) holds the fill too. Pass it as a `Menu`
 * trigger with `aria-haspopup` / `aria-expanded`, which it forwards to the button.
 */
export const AccountButton = forwardRef(function AccountButton(
  { name, initials, src, compact = false, open = false, current = false, className, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={compact ? `${name}, account` : undefined}
      className={cn(
        'group relative flex w-full min-w-0 items-center gap-2.5 rounded-lg text-left transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        'outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui--border-account-button-focus)',
        compact ? 'p-1' : 'p-2',
        open || current
          ? 'bg-(--ui--surface-account-button-active)'
          : 'bg-(--ui--surface-account-button) hover:bg-(--ui--surface-account-button-hover)',
        className
      )}
      {...props}
    >
      <Avatar initials={initials} src={src} name={name} size="sm" tone="dark" />
      {compact ? (
        !open && <Tooltip side="right" title={name} detail="Account" />
      ) : (
        <>
          <span className="min-w-0 flex-1 truncate text-13-m text-(--ui--text-account-button)">{name}</span>
          <CaretDown
            size={16}
            aria-hidden
            className={cn('shrink-0 text-(--ui--text-account-button-caret) transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]', open && 'rotate-180')}
          />
        </>
      )}
    </button>
  )
})
