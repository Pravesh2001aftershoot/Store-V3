# Button

The pill-shaped action button used across the store, gallery, portfolio and website.

| | |
|---|---|
| Source | `src/components/ui/index.jsx` (`export const Button`, styles in `buttonVariants`) |
| Used in | About 96 places on the client side, including `Home`, `Product`, `Cart`, `Checkout`, `Payment`, `Builder`, `CartDrawer`, `OrderSummary`, `QuickBuy`, `SizePrompt`, `DownloadPane`, `FacePane`, `SignIn`, `EditorPane`, `Cover`, `Composed`, `Footer`, portfolio `Hero` / `Contact` / `PortfolioHeader`, and `WebsitePage` |
| Built on | `class-variance-authority` (`cva`), `forwardRef`, Phosphor `ArrowRight`, merged with `cn()` |

## Anatomy

1. **Container**: an inline-flex pill (`rounded-full`), centred content, 8px gap.
2. **Label**: the `children`, one line (`whitespace-nowrap`).
3. **Leading or trailing icon** (optional): a Phosphor icon passed in `children`.
4. **Arrow** (optional, `arrow`): a 16×16 slot after the label holding two `ArrowRight` icons (bold) that swap on hover. It pulls 4px into the right padding (`-mr-1`).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `variant` | `default` · `outline` · `secondary` · `ghost` · `light` · `link` | `default` | Colour treatment, see Variants. |
| `size` | `sm` · `md` · `lg` · `icon` · `icon-sm` | `md` | Height, padding and type token, see Sizes. |
| `arrow` | boolean | `false` | Adds the sliding arrow after the label. |
| `as` | element or component | `'button'` | What to render. `as={Link}` (react-router) or `as="a"` makes it a link with the same styling (about 19 uses). |
| `className` | string | | Merged last with `cn()`, so it can override any class (for example `w-full`, `max-sm:w-full`). |
| `ref` | ref | | Forwarded to the rendered element. |
| `...props` | | | Passed through (`onClick`, `disabled`, `type`, `to`, `href`, `aria-*`). |

## Variants

Usage counts are from explicit `variant=` props on the client side. The rest use `default`.

| Variant | Background | Text / icon | Border | Shadow | Hover | Use for |
|---|---|---|---|---|---|---|
| `default` | `primary` (#181818) | `primary-foreground` (#fafafa) | none | `0 1px 2px rgba(0,0,0,.2)` + inset `0 1px 0 rgba(255,255,255,.08)` | bg `#2c2c2c` (hard-coded) | The one primary action on a screen or in a footer: Add to cart, Checkout, Download, Done |
| `outline` (16 uses) | `surface-1` (#ffffff) | `type-0` (#181818) | 1px `input` (#e4e4e7) | none | bg `surface-2` (#f6f6f6) | Secondary actions next to a primary: View cart, Sign out, social icons in the footer |
| `secondary` (3 uses) | `surface-2` (#f6f6f6) | `type-0` | none | none | bg `#ededed` (hard-coded) | Quiet filled actions such as "Show more" in the cover photo picker |
| `ghost` (24 uses) | transparent | `type-1` (#474747) | none | none | bg `surface-2`, text `type-0` | Tertiary actions: Cancel, Clear, Reset all, Back |
| `light` (2 uses) | white | `type-0` | none | none | bg `white/90` | Buttons on a photo or a dark surface: website full-bleed hero, featured pricing card |
| `link` | transparent | `type-0` | none | none | underline, 4px offset | Inline text actions. Drops padding and height (`px-0 h-auto`) whatever the size. |

## Sizes

| Scale | Prop value | Height | Width | Padding x | Gap | Type token | Uses |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | Not defined |
| S | `sm` | 32px (`h-8`) | auto | 14px (`px-3.5`) | 8px | `text-13-m` (13/20, 500) | 18 |
| M | `md` (default) | 40px (`h-10`) | auto | 20px (`px-5`) | 8px | `text-14-m` (14/20, 500) | about 34 (11 explicit) |
| L | `lg` | 48px (`h-12`) | auto | 24px (`px-6`) | 8px | `text-16-m` (16/20, 500) | 43 |
| Icon S | `icon-sm` | 32px | 32px (`w-8`) | 0 | — | inherits | 0 |
| Icon M | `icon` | 40px | 40px (`w-10`) | 0 | — | inherits | 1 |

Radius is `rounded-full` at every size. Icons inside are usually 16px (`sm`, `md`) or 18px (`lg`, nav), set by the caller.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover | Pointer over | Background (and text for `ghost`) per Variants. With `arrow`, the visible arrow slides out to the right (`translate-x-full`) while a second one slides in from the left. |
| Focus-visible | Keyboard focus | 2px `ring` (#181818) with a 2px offset (`focus-visible:ring-2 ring-ring ring-offset-2`), no outline. |
| Pressed | `:active` | Scales to 0.98 (`active:scale-[0.98]`). |
| Disabled | `disabled` | 40% opacity, no pointer events (no hover, no press). |
| Loading | | Not built in. Callers swap the label or icon (for example a spinner) themselves. |
| Selected | | Not built in. Toggles use their own pills (see the Segmented control). |

## Spacing and layout

- Inline by default (`inline-flex`). Add `w-full` for full-width buttons.
- Content is centred with an 8px gap (`gap-2`) between icon, label and arrow.
- Never wraps (`whitespace-nowrap`), so long labels widen the button.
- `select-none`, so a double click doesn't select the label.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Primary and secondary buttons go full width (`max-sm:w-full`), and stacked pairs put the primary on top (`max-sm:flex-col-reverse`), per CLAUDE.md. A screen's primary action sits in a bottom fixed bar. The component doesn't do this itself; the caller adds the classes. |
| Tablet / desktop | Auto width, laid out by the caller. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Container | all (colour, shadow) | 300ms | CSS default (`transition-all duration-300`) | Hover, focus |
| Container | scale to 0.98 | 300ms | CSS default | Press |
| Arrow pair | `translate-x` by 100% | 300ms | CSS default | Hover on the button (`group-hover`) |

## Accessibility

- Renders a native `<button>` by default, so Enter and Space work. Pass `type="button"` inside forms unless it submits.
- Icon-only buttons (`icon`, `icon-sm`) need an `aria-label`, plus a `title` where a tooltip helps.
- Focus ring uses `focus-visible`, so it shows for the keyboard and not for clicks.
- `disabled` removes it from interaction. Use `aria-disabled` instead when it must stay focusable.
- With `as={Link}` or `as="a"`, it's a link: use it for navigation, not for actions.

## Content

- Sentence case, a verb first: "Add to cart", "Show 12 photos", "Download".
- Keep it to one line. The button doesn't wrap.

## Usage

- **Do:** use one `default` button per area; pair it with `outline` or `ghost` for the alternative.
- **Do:** use `lg` for full-width actions in panes, sheets and checkout; `md` in footers and toolbars; `sm` inside cards and dense rows.
- **Do:** set width with `className` (`w-full`, `max-sm:w-full`).
- **Don't:** override the type token or height with `className`, or add new colours. Add a variant instead.
- **Don't:** use `light` on light surfaces; it disappears.

## Known gaps

- No XS size, and no `lg` icon size.
- `icon-sm` is defined but unused.
- Hover colours `#2c2c2c` (`default`) and `#ededed` (`secondary`) are hard-coded. They're candidates for `primary-hover` and `surface-3` tokens.
- No built-in loading or selected state.
- The transition uses the CSS default curve, not the app curve `[0.22, 1, 0.36, 1]`.
