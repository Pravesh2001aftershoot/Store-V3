# ChoiceCard

A choice card: one choice picked from a short list, showing a title, a description and, optionally, an icon, a price and a radio dot. `control` makes it a radio (default), a checkbox, or an action that moves on when tapped. `ChoiceGroup` is the radiogroup around a set of radio cards.

| | |
|---|---|
| Source | `src/components/ui/ChoiceCard.jsx` (`export const ChoiceCard`, `export function ChoiceGroup`, `CHOICE_SIZES`, `CHOICE_VARIANTS`, `CHOICE_LAYOUTS`, `CHOICE_CONTROLS`, `CHOICE_TRAILING`) |
| Used in | Client: `SizePrompt` (download sizes, each with its resolution as the description), `Payment` (payment method, `lg`, icon), `OptionGroup` `card` options (no radio, price difference aside). Checkbox rows (`control="checkbox" variant="row"`): `DownloadPane` `SourceRow` (cover thumbnail as `media`), `SizePrompt` `CheckRow` (box at the start, photo as `aside`). Actions (`control="action"`): `SignIn` role picker (`lg`, icon), `QuickBuy` product rows (`md`, `titleTone="soft"`, mockup as `media`, price as `children`), its package rows (`md`, `titleSize="lg"`, collage as `media`) and its store card (`lg`, icon). Dashboard: `GalleryForm` "Start with" and `SendToGallery` "Copy or move" (tiles), `AlbumsPage` page size (centred tiles with a size glyph), `SettingsStep` `Radios` (`plain`). `Swatches` uses `ChoiceGroup`. |
| Built on | `Radio`, `Checkbox` (box only), `Button` and `IconButton` (the drawn CTAs), Phosphor `CaretRight` / `ArrowRight`, `cn()` |

## Anatomy

1. **Card**: a `role="radio"` button.
2. **Radio dot** (optional): the `Radio` ring at the start or end.
3. **Icon / media** (optional): a Phosphor icon (filled while selected) or any visual.
4. **Title**: the choice's name; may hold a `Badge` (`xs`) or an ⓘ.
5. **Description** (optional): a quieter line.
6. **Aside** (optional): right-hand content, usually a price.

## API

`ChoiceCard`:

| Prop | Type | Default | What it does |
|---|---|---|---|
| `control` | `radio` · `checkbox` · `action` | `radio` | `radio`: `role="radio"`, a radio dot, picked from a `ChoiceGroup`. `checkbox`: `role="checkbox"`, the 20px `Checkbox` box; toggles on its own (no group). `action`: a plain button with no role or `aria-checked`; a 16px `CaretRight` (`type-2`, `type-0` and 2px right on hover) takes the indicator's place. |
| `selected` | boolean | `false` | Sets `aria-checked` and the selected look (radio and checkbox; ignored for `action`). |
| `title` | node | | The choice's name. |
| `description` | node | | Second line. |
| `icon` | Phosphor component | | Leading (row) or top (tile) icon; `fill` weight while selected. |
| `media` | node | | Any visual in place of the icon. |
| `thumbnail` | string (image URL) | | A photo on the left in place of the icon: a `rounded-lg` `object-cover` square, 32 / 40 / 48px for `sm` / `md` / `lg` (48px on a tile). Off unless given; `media` wins over it. |
| `aside` | node | | Right-hand content (`13-M tabular-nums`). |
| `trailing` | `caret` · `icon` · `text` · node | `caret` | Action cards only: what sits on the right. `caret`: the 16px ›. `icon`: an icon CTA, a muted 32px `IconButton` showing `trailingIcon`. `text`: a text CTA, an outline `sm` `Button` reading `trailingText`. Any other node is placed as is. Without `onTrailingClick` the CTA is only drawn (`as="span"`, `aria-hidden`) and the whole card is the one action. `aside` sits before it. |
| `trailingIcon` | Phosphor component | `ArrowRight` | The icon CTA's icon (`trailing="icon"`). |
| `trailingText` | string | `Select` | The text CTA's label (`trailing="text"`). |
| `onTrailingClick` | `() => void` | | Makes an `icon` or `text` CTA its own button, clickable apart from the card: it runs `onTrailingClick` and the card's `onClick` doesn't fire. The card then renders inside a `relative` wrapper (which takes `className`), and the real CTA sits over the spot the drawn one keeps (centred, at the card's right padding: 12 / 14 / 16px for `sm` / `md` / `lg`). Row layout with `indicator="end"` only; otherwise the CTA stays drawn. |
| `trailingLabel` | string | `Open` | The icon CTA's accessible name and tooltip, with `onTrailingClick`. |
| `indicator` | `start` · `end` · `none` | `end` | Where the radio dot, checkbox or › sits. |
| `layout` | `row` · `tile` | `row` | `tile` stacks the icon above the text, for 2–4 across. |
| `center` | boolean | `false` | Centres a tile's content. |
| `variant` | `card` · `row` · `plain` | `card` | `row`: no edge; fills on hover and while selected (a list in a pane). `plain`: no box; a radio list row. |
| `size` | `sm` · `md` · `lg` | `md` | See Sizes. |
| `titleTone` | `default` · `soft` | `default` | `soft`: the title reads `--ui--text-choice-title-soft` (`type-1`) in place of `--ui--text-choice-title` (`type-0`), in every state. Quick buy's product rows use it so the name sits quieter than the `16-SB` price. Not for `plain`. |
| `titleSize` | `sm` · `md` · `lg` | follows `size` | The title's type on its own: `sm` `13-M`, `md` `14-M`, `lg` `16-SB`. Padding and icon still follow `size`. Quick buy's package rows use `lg` so the name matches the `16-SB` price under it. |
| `disabled` | boolean | | Solid `-disabled` colours: edge `edge-5` (`edge-3` while selected), title, description, aside, icon and caret `type-3`, the radio or checkbox disabled, a drawn CTA `aria-disabled`; a `thumbnail` photo fades to 50%. Not clickable. |
| `children` | node | | Extra content under the description. |
| `...props` | | | `onClick` and other button props. |

`ChoiceGroup`: `label` (the radiogroup's `aria-label`), `className` (grid layout: columns and gap; `grid gap-2` by default), `style`, `children`.

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Card | `surface-1` (#ffffff); hover and selected `surface-2` (#f6f6f6) | Title `type-0`, description `type-2` (#71717a) | 1px `edge-4`; hover `edge-3`; selected `edge-0` (#181818) | none | Every boxed choice |
| Row | none; hover and selected `surface-2` (#f6f6f6) | Title `type-0`, description `type-2` | none | none | Lists of things to tick in a pane (DownloadPane sources, SizePrompt checks), the Quick buy store link |
| Plain | none | Title `type-1` (#474747), `type-0` when selected; description `type-2` | none | none | Dashboard settings lists |

Layouts: `row` (default: dot, icon, text, aside in a line) and `tile` (icon or media on top, text under it; optionally centred).

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | `sm` | content | 12px / 8px | 12px | Title `13-M`, description `12-R` | 16px; radio 16px | 12px |
| M | `md` (default) | content | 14px / 12px | 12px | Title `14-M` (tiles `13-M`), description `12-R` | 20px; radio 20px | 12px |
| L | `lg` | content | 16px | 12px | Title `14-M`, description `12-R` | 20px; radio 20px | 12px |

`titleSize` overrides only the title's type token (`sm` `13-M`, `md` `14-M`, `lg` `16-SB`); everything else in the table still follows `size`.

### Tokens (L1)

`--ui--surface-choice[-hover|-selected]`, `--ui--border-choice[-hover|-selected|-focus]`, `--ui--ring-choice-offset` (→ `surface-1`, the plain row's focus-ring gap), `--ui--text-choice-{title|title-plain|title-soft|description|aside}`, `--ui--surface-choice-thumb` (→ `surface-3`, the thumbnail's fill while its image loads), and for `disabled` `--ui--border-choice-disabled` (→ `edge-5`), `--ui--border-choice-selected-disabled` (→ `edge-3`), `--ui--text-choice-disabled` (→ `type-3`, every text part) in `src/index.css`. The dot reads the Radio tokens. Storybook: Foundations/ChoiceCard › Tokens (L1).

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | `surface-1` | | `edge-4` | |
| Hover | Pointer over | `surface-2` | | `edge-3` | |
| Focus-visible | Keyboard | | | 2px `edge-focus` ring (plain: with a 2px offset) | |
| Selected | `selected` | `surface-2` | Icon filled; plain title `type-0` | `edge-0` | `aria-checked="true"`, dot filled |
| Disabled | `disabled` | unchanged | `type-3` | `edge-5`; selected `edge-3` | No pointer events; radio / checkbox disabled; thumbnail photo 50% |

## Spacing and layout

- `ChoiceGroup` is a `grid gap-2`; pass `grid-cols-2` / `sm:grid-cols-4` etc. in `className`. Plain lists use `gap-3`.
- Rows: `items-center`; tiles: `flex-col gap-2`. Plain rows: `items-start gap-2.5`, the dot nudged 2px down.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Full width; tiles keep the columns the caller sets (2 across in the dashboard dialogs). |
| Tablet / desktop | Same. |

An inline choice list, not a dropdown, so phone rule 3 doesn't apply.

## Motion

Colour transitions (150ms). The dot pops in (`Radio`, 0.2s, app curve).

## Accessibility

- `ChoiceGroup`: `role="radiogroup"` with `aria-label`; ←/→/↑/↓ move focus to the next enabled choice and pick it (wrapping).
- `ChoiceCard`: a native button (Enter / Space pick it). `radio`: `role="radio"` with `aria-checked`. `checkbox`: `role="checkbox"` with `aria-checked`; its accessible name is the title and description. `action`: a plain button; put a list of them in a `role="list"` with each card in a `role="listitem"` wrapper (SignIn).

## Content

Titles are the option's name ("High res", "Card", "Upload photos"); descriptions say what it means in one line.

## Usage

- **Do:** use it for 2–5 choices that need a second line, an icon or a price; `checkbox` for a list of things to tick that need a thumbnail or second line; `action` for a card that opens the next step.
- **Don't:** use `action` for a plain text link or a single primary step (use `Button`).
- **Don't:** use it for short equal options (use `Tabs variant="fill"`) or long lists (use `Select`).

## Known gaps

- Each card is still its own Tab stop (no roving tab index); arrow keys work once one has focus.
