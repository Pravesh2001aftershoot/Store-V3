// Where the CRM pages live. Contacts (clients, guests, vendors) stays under Marketing at
// `/dashboard/contacts`; leads and the lead forms that collect them are under CRM.
export const LEADS_PATH = '/dashboard/crm/leads'
export const FORMS_PATH = '/dashboard/crm/forms'
export const formPath = (id) => `${FORMS_PATH}/${id}`
/** Leads, filtered to the people who sent one form. */
export const leadsPath = (formId) => `${LEADS_PATH}?source=form:${formId}`
