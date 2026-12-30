import { CaretDown } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Button } from './Button'
import { Popover } from './Popover'
import { Tooltip } from './Tooltip'

/** One action row: icon, label and an optional hint under it. 40px in the popover, 48px in the sheet. */
function Item({ item, sheet, onPick }) {
  const Icon = item.icon
  return (
    <button
      type="button"
      role="menuitem"
      disabled={item.disabled}
      onClick={() => onPick(item)}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg bg-(--ui--surface-menu-item) px-3 text-left outline-none transition hover:bg-(--ui--surface-menu-item-hover) active:bg-(--ui--surface-menu-item-active) focus-visible:bg-(--ui--surface-menu-item-focus) disabled:pointer-events-none',
        item.disabled ? 'text-(--ui--text-menu-item-disabled)' : item.danger ? 'text-(--ui--text-menu-item-danger)' : 'text-(--ui--text-menu-item)',
        sheet ? 'min-h-12 py-2 text-16-r' : 'min-h-10 py-1.5 text-14-r'
      )}
    >
      {Icon && <Icon size={20} weight={item.active ? 'fill' : 'regular'} className={cn('shrink-0', item.disabled ? 'text-(--ui--text-menu-item-disabled)' : item.danger ? 'text-(--ui--text-menu-item-danger)' : item.active ? 'text-(--ui--text-menu-icon-active)' : 'text-(--ui--text-menu-icon)')} />}
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{item.label}</span>
        {item.hint && <span className={cn('truncate', item.disabled ? 'text-(--ui--text-menu-item-disabled)' : 'text-(--ui--text-menu-hint)', sheet ? 'text-13-r' : 'text-12-r')}>{item.hint}</span>}
      </span>
      <Tooltip title={item.title} />
    </button>
  )
}

/** Items, with `null` drawn as a 1px divider. */
function Items({ items, sheet, onPick }) {
  return items.map((it, i) =>
    it === null ? <div key={`divider-${i}`} role="separator" className="my-1 h-(--stroke) bg-(--ui--surface-menu-divider)" /> : <Item key={it.id ?? it.label} item={it} sheet={sheet} onPick={onPick} />
  )
}

/**
 * A button that opens a list of actions: a popover on tablet and desktop, a bottom sheet on phones (< 640).
 * Built on `Popover`. items: [{ id?, label, icon?, hint?, active?, danger?, disabled?, title?, onSelect }], `null` for a divider.
 * The trigger is a Button showing `label` (variant, size), or pass `trigger={({ open, toggle }) => …}`
 * to open it from your own IconButton or Button. `title` names the menu (aria-label and the sheet title).
 * `header`: content above the items (the account menu's avatar, name and email), then a divider; the
 * popover is 264px wide. side 'top' opens the popover above (bars docked at the bottom); align 'end'
 * lines it up on the right. `open`: hold it open from outside (Popover's `open`); leave it out normally.
 */
export function Menu({ label, title, items, trigger, header, side = 'bottom', align = 'start', variant = 'outline', size = 'xl', open, disabled, onOpenChange, className }) {
  return (
    <Popover
      label={title ?? label}
      role="menu"
      side={side}
      align={align}
      width={header ? 264 : undefined}
      open={open}
      disabled={disabled}
      onOpenChange={onOpenChange}
      className={className}
      trigger={({ open, toggle, id }) =>
        trigger ? trigger({ open, toggle }) : (
          <Button
            type="button"
            variant={variant}
            size={size}
            disabled={disabled}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={id}
            onClick={toggle}
            className="w-full"
            iconPosition="right"
            icon={<CaretDown className={cn('transition-transform duration-200', open && 'rotate-180')} />}
          >
            {label}
          </Button>
        )
      }
    >
      {({ close, sheet }) => {
        const pick = (item) => { close(); item.onSelect?.() }
        return (
          <>
            {header && <div className={cn('mb-1 border-b-(length:--stroke) border-(color:--ui--border-menu) pb-3', !sheet && 'px-3 pt-2.5')}>{header}</div>}
            {sheet ? (
              <div role="menu" aria-label={title ?? label}>
                <Items items={items} sheet onPick={pick} />
              </div>
            ) : (
              <Items items={items} onPick={pick} />
            )}
          </>
        )
      }}
    </Popover>
  )
}
