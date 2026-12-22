# LeadFormPicker

Picks which lead form a public page shows. Used in the Website tab's two Contact editors.

| | |
|---|---|
| Source | `src/photographer-dashboard/contacts/LeadFormPicker.jsx` (default export) |
| Used in | Dashboard: Website → Website → Contact (the `/site` Contact section), Website → Portfolio → Contact (the portfolio's Contact footer) |
| Built on | `Select`, `Button`, react-router `Link`, `useForms()` |
| Story | Primitives/Lead form picker |

## Anatomy

Rendered inside an editor `Section`, under its "Show a form" switch, only while that is on. Its pieces are siblings, so the `Section` spaces them (12px).

1. **Form**: a `Select` (`lg`, full width, label "Form") of every form in CRM → Lead forms, newest first, by name. A bottom sheet on phones.
2. **Note**: `12-R type-2` "Its fields, button and thank-you message are set in Lead forms."
3. **Edit form**: an outline `md` `Button`, full width, 16px `PencilSimple`; opens `/dashboard/crm/forms/<id>`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | string | | The picked form's id (`contact.formId`). |
| `onChange` | `(id) => void` | | A form was picked. |

## States

| State | Trigger | Change |
|---|---|---|
| Picked | `value` names a form | Select shows its name; note; Edit form. |
| Deleted | `value` names no form | Select reads "Choose a form…"; the note becomes `12-R type-warning` "That form was deleted. Visitors see an email button until you choose another."; no Edit form. |
| No forms | CRM → Lead forms is empty | Only `12-R type-warning` "You have no forms. Visitors see an email button until you make one." and an outline `md` **Go to lead forms** (16px `Plus`, full width). |

## Tokens

No tokens of its own: `type-2` and `type-warning` (L1) for the notes, and the `Select` and `Button` component tokens.

## Phone

The `Select` opens as a bottom sheet (CLAUDE.md phone rule 3). Buttons are full width at every size.
