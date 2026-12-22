# LeadForm

A lead form as a visitor fills it in: heading, intro, the visible fields, the submit button, then a thank-you.

| | |
|---|---|
| Source | `src/photographer-dashboard/contacts/LeadForm.jsx` (default export); model `contacts/forms.js` |
| Used in | Public form page `/f/:formId` (and its `?embed=1` iframe), the website's Contact section (`/site#contact`) and the portfolio's Contact footer (`/portfolio#contact`, gallery pages), each showing the form picked with `LeadFormPicker`, the form builder's live preview (Dashboard → CRM → Lead forms) |
| Built on | `Field`, `Select`, `Button` |
| Story | Primitives/Lead form |

## Anatomy

1. **Heading** (optional): `24-M` (`20-M` under 640px) `type-0`.
2. **Intro** (optional): `14-R-P` `type-2`, 8px under the heading.
3. **Fields**: a grid with 16px gaps, 24px under the intro. Two half-width kinds next to each other (Email, Phone number, Company, Event date, Location, Budget, Guest count, Event type, custom Date) share a row from 640px; anything else takes the row. Labels read "Phone number (optional)" unless the field is required.
   - Text, email and phone: `Field` (`lg`, 44px). Budget: `$` prefix, tabular figures. Guest count: digits only. Dates: `type="date"`. Message and Paragraph: `multiline`, 4 rows.
   - Dropdowns: `Select` `lg` with a "Choose…" placeholder (a bottom sheet on phones), its error in `12-R` under it.
4. **Submit**: `Button` `xl` with the form's button label, 24px under the fields; full width under 640px.
5. **Thank-you** (after a good send): a 48px `success-bg` disc with a filled `CheckCircle`, the form's thank-you message in `16-M`, and a ghost **Send another**.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `form` | form | | `{ heading, intro, submitLabel, success, fields }` from `forms.js`. Hidden fields aren't drawn. |
| `onSubmit` | `(values) => { ok } \| { ok: false, errors }` | | Saves a response (the public page passes `submitForm`). |
| `preview` | boolean | `!onSubmit` | Checks the fields and shows the thank-you without saving. |
| `disabled` | boolean | `false` | Fields and button can't be used. |

## States

| State | Trigger | Change |
|---|---|---|
| Default | | Empty fields. |
| Errors | Send with a required field empty or a value wrong | Each field shows its message ("Enter your name", "Enter a valid email", "Enter a valid phone number", "Choose one"); they update as the visitor types. |
| Sent | A good send | The form is replaced by the thank-you. **Send another** clears it and shows the form again. |

## Tokens

L1 `type-0`, `type-2`, `success-bg`, `type-success`; field errors read `--ui--text-field-error`; everything else is the `Field`, `Select` and `Button` component tokens.

## Behaviour

- Values are cleaned as they're typed for their kind (`cleanValue`): phone keeps digits, spaces and `+ - ( )`; budget digits, `.` and `,`; guest count digits.
- The builder edits the form under the preview: the preview follows every change, and errors already showing re-check against the new fields.
