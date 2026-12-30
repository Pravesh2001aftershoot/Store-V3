# CLAUDE.md

Working rules for this repo (Store V3 prototype: client gallery, portfolio, print store and the photographer dashboard).

## Ask which side before changing anything

Before making any change, ask which side the component or screen belongs to: the **client side** (gallery, portfolio, print store, website) or the **photographer dashboard** (`src/photographer-dashboard/`). Don't start until it's answered. Many names exist on both sides (Select, Menu, IconButton, Badge, Empty, editors), and shared code (`src/components/ui/`, `src/index.css`, tokens) changes both, so say so when a change would reach the other side. Skip the question only when the request already names the side.

## Keep the docs in step with the code

Whenever a change adds a new flow or feature, changes an interaction, or records a product or technical decision, update the docs **in the same change**. A task isn't done until its docs are.

| Doc | Update it when… |
|---|---|
| `PRD.md` | A feature, requirement, non-goal, success criterion or open question is added, changed or answered. |
| `Architecture.md` | Files, routes, state, storage keys, data shapes or how modules connect change. Also add to "Production shape" and "Known gaps" when relevant. |
| `DesignSystem.md` | A component, pattern, token use, layout spec, breakpoint or motion value is added or changed. |
| `Interactions.md` / `Interaction.md` | What a click, tap, key, drag, toast, confirmation or empty state does changes, or a new one is added. |

Which set to update:
- **Client side** (gallery, portfolio, print store): the root docs: `PRD.md`, `Architecture.md`, `DesignSystem.md`, `Interaction.md`.
- **Photographer dashboard** (`src/photographer-dashboard/`): the docs in that folder: `PRD.md`, `Architecture.md`, `DesignSystem.md`, `Interactions.md`. Also update the root `Architecture.md` when shared code changes (routes in `App.jsx`, `src/data/`, `src/lib/`, settings hooks).
- A change that spans both updates both.

How to write them:
- Edit the existing sections; don't append a changelog. Docs describe how things work now.
- Remove or correct anything the change makes untrue, including requirements, gaps and open questions it resolves.
- Be specific: real component names, file paths, storage keys, sizes in px, limits and the exact UI copy.
- At the end of the task, list which docs you updated.

## Phone UI rules (under 640px)

1. **Buttons are full width on phones.** Primary and secondary actions (page header actions, dialog and sheet footers, form submits, empty-state actions) span the full width of their container. Two or more actions always stack vertically, each full width, primary on top (write them secondary first and reverse the column with `max-sm:flex-col-reverse`). Exceptions: icon-only buttons (`IconButton`, ✕, ⋯, steppers), chips and filters, toggles, inline text links, compact toolbar buttons in a header row, and a button attached to a text field (field + Add). On the dashboard, `PageHeader` actions, `Modal` footers, `Empty` actions and the `EditorPane` footer already do this (`PHONE_STACK` in `src/photographer-dashboard/components/ui.jsx`); add `max-sm:w-full` elsewhere.
2. **Primary actions are a bottom fixed CTA on phones.** A screen's critical or primary action (create, send, save, add) sits in a bar fixed to the bottom of the screen, not in the page header or inline in the content. Two actions in the bar stack vertically, full width, primary on top. On the dashboard use `BottomCTA` from `src/photographer-dashboard/components/ui.jsx`: it renders only on phones, so pass the same buttons to `PageHeader` only when `!phone`. Hide it while another bottom bar or sheet is showing (selection bar, editor sheet). Utility actions (Export CSV, Preview store, Reset) stay where they are. Dialogs, sheets and editor panes already keep their actions at the bottom in their footer.
3. **Dropdowns open as a bottom sheet on phones.** Any list of options (selects, menus such as ⋯ and "Move to", pickers) opens as a bottom sheet. Don't use a floating popover or the native `<select>` picker on phones. Reuse what exists rather than building a new sheet: `BottomSheet` / `Select` from `src/components/ui/` (client pages), and `Select` / `Menu` from `src/photographer-dashboard/components/ui.jsx` (dashboard). Both switch to a sheet on phones by themselves. Desktop and tablet keep the popover.

## Build only from Storybook components

Storybook (`src/stories/`, served at `/storybook`) is the component library. Every screen, on the client side and in the photographer dashboard, is built from the components that have a story there, so a UI pattern looks and behaves the same on every screen.

1. **Use the Storybook component.** Before writing UI, look in `src/stories/` (Foundations, Primitives, Editor, Gallery, Store, Portfolio, Templates) for a component that does the job, and import it: atoms from `src/components/ui/` (`Button`, `IconButton`, `Chip`, `Badge`, `CountBadge`, `Checkbox`, `Radio`, `Tabs`, `Select`, `BottomSheet`, `Field`, `Accordion`, `Spinner`, …), and the rest from the files their stories import. Change appearance through the component's props (`variant`, `size`, `tone`, …), not by restyling it with `className`. `className` is for layout only (margin, width, grid placement).
2. **Don't hand-roll a pattern that exists.** No raw `<button>`, `<input>`, `<select>`, pill, tag, badge, tab bar, checkbox or sheet built from Tailwind classes when a component covers it. Don't keep a second copy of a component in another file either.
3. **If nothing fits, add it to the library first.** Build the new component (or a new variant of an existing one) in `src/components/ui/` (or the shared folder for its area), add a story for it under the right group in `src/stories/`, document it in `DesignSystem.md`, and then use it on the screen. A pattern used on one screen today should be reusable on the next.
4. **A change to a component updates its Storybook entry in the same change.** When a component's look, props, variants, states, copy or behaviour changes (including hiding a part of it behind a flag), update its story in `src/stories/` (add, rename or remove stories so none shows something the component no longer does) and its spec in `design-system/components/` (the text shown in the story's docs tab). Check for other stories and specs that render or describe it too (pages built from it, e.g. `QuickBuy` showing package rows). A component change isn't done until Storybook matches it.
5. **When you touch a screen, move it onto the library.** If the code you're changing still hand-rolls something Storybook has, swap it for the component as part of the change.
6. **Every new screen is built from Foundations.** Any screen, page, pane or flow added from now on, on either side, is put together from the Foundations components (`src/components/ui/`, the Foundations group in Storybook) and the library components built on them. A new screen adds no new hand-styled controls.

## Foundations use L1 tokens only

Colours come in layers, all in `src/index.css`: **L0 · Primitives** (the raw palette: `grey-*`, the colour scales and their transparents), **L1 · Semantic tokens** (`surface-*`, `type-*`, `edge-*`, `primary`, `static-*`, `scrim-*`, …, each pointing at L0), and the **component tokens** (`--ui--{surface|text|border|ring}-{component}[-{part}][-{state}]`).

1. **Foundations components are coloured only by their component tokens.** Every colour in a component in `src/components/ui/` (base, hover, active, focus, disabled, selected) reads a `--ui--*` token. No raw hex, `white`, `black`, Tailwind palette classes (`bg-gray-100`, `text-red-500`), or L0 variables.
2. **Component tokens point at L1 semantic tokens, never at L0.** Write `--ui--surface-chip: var(--surface-2)`, not `var(--grey-75)`. If no L1 token fits, add the L1 token first (pointing at L0), document it in `DesignSystem.md`, then point the component token at it.
3. **Nothing uses L0 directly.** Screens and components never reference an L0 primitive, either as a CSS variable or as a class. Only L1 tokens point at L0.
4. **A new component or variant adds its tokens.** Give it its own `--ui--*` tokens for each state, list them in `DesignSystem.md` (Component colour map) and in the component's spec, and show them in its story's Tokens table where the component has one.
5. **No transparency on top of a token.** A component token, and any colour class in a Foundations component, uses an L1 token exactly as it is. Don't use `color-mix(in srgb, var(--type-3) 80%, transparent)`, an alpha modifier (`text-type-3/80`, `bg-(--ui--surface-chip)/50`, `border-current/30`) or `opacity-*` to fade a colour. Pick the solid L1 token that looks closest (for example `edge-4` instead of `edge-3` at 30%). Only when the colour really has to show what's behind it (scrims, frosted bars, disabled fills) use a named transparent L1 step (`scrim-40`, `surface-1-90`, `type-disabled`). If the step you need doesn't exist, add it as an L0 transparent plus an L1 token, as in rule 2. Fading a whole element in or out in motion (`initial={{ opacity: 0 }}`) and fading a photo (not a colour) are fine. A disabled state gets its own solid `-disabled` tokens, not `disabled:opacity-*`.

## Conventions

- Use the existing tokens and type classes (`surface-*`, `type-*`, `text-14-m`, …). Don't add colours, fonts or one-off sizes.
- Motion uses the app curve `[0.22, 1, 0.36, 1]`.
- Every screen must work at 390px wide.
- Settings are saved with `src/lib/persisted.js`. Per-gallery settings are keyed with `galleryKey(id, name)` from `src/data/galleries.js`.
- Check UI changes in the browser at desktop (1440), tablet (820) and phone (390) widths, and run `npx vite build` before calling a task done.
- Don't commit unless asked.
