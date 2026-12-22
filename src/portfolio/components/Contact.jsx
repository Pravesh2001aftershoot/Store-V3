import { useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, InstagramLogo, ArrowRight } from '@phosphor-icons/react'
import { Button, Reveal } from '../../components/ui'
import { usePortfolio } from '../data/config'
import LeadForm from '../../photographer-dashboard/contacts/LeadForm'
import { getForm, submitForm, subscribeForms } from '../../photographer-dashboard/contacts/forms'

/**
 * Closing call to action + footer. With a lead form on (picked in the dashboard: Website → Portfolio →
 * Contact; the pre-built Website enquiry form by default) the heading, details and Browse galleries sit
 * on the left and the form on the right; sending it makes the visitor a lead in CRM → Leads
 * (`submitForm`). Form off, or its form deleted: the email button.
 */
export default function Contact({ workHref = '#work' }) {
  const { profile, contact, contactHeading } = usePortfolio()
  const leadForm = useSyncExternalStore(subscribeForms, () => getForm(contact.formId), () => getForm(contact.formId))
  const showForm = contact.form && leadForm
  const browse = (
    <Button as={workHref.startsWith('#') ? 'a' : Link} href={workHref} to={workHref} size="2xl" variant="outline" className="w-full sm:w-auto">
      Browse galleries
    </Button>
  )
  const rows = [
    showForm && { k: 'Email', v: profile.email, href: `mailto:${profile.email}` },
    contact.availability && { k: 'Availability', v: profile.availability },
    contact.location && { k: 'Based in', v: profile.location },
    contact.social && { k: 'Social', v: profile.instagram, icon: InstagramLogo },
  ].filter(Boolean).map((r) => {
    const C = r.href ? 'a' : 'div'
    return (
      <C key={r.k} href={r.href} className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
        <p className="text-14-r text-type-2">{r.k}</p>
        <p className="flex min-w-0 items-center gap-1.5 truncate text-right text-14-m text-type-0">
          {r.icon && <r.icon size={16} />}
          {r.v}
        </p>
      </C>
    )
  })

  return (
    <footer id="contact" className="mt-10 scroll-mt-16 border-t border-border bg-surface-1">
      <div className="mx-auto max-w-[1800px] px-4 py-16 md:px-8 md:py-24">
        {showForm ? (
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <p className="text-12-sb uppercase text-type-3">Contact</p>
              <h2 className="mt-4 text-36-sb text-type-0 md:text-48-sb">{contactHeading}</h2>
              {rows.length > 0 && <div className="mt-10 space-y-6">{rows}</div>}
              <div className="mt-8">{browse}</div>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-7">
              <div className="rounded-2xl border border-border bg-surface-0 p-5 md:p-8">
                <LeadForm key={leadForm.id} form={leadForm} onSubmit={(values) => submitForm(leadForm.id, values)} />
              </div>
            </Reveal>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <p className="text-12-sb uppercase text-type-3">Contact</p>
              <h2 className="mt-4 text-36-sb text-type-0 md:text-60-sb">{contactHeading}</h2>
              <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <Button as="a" href={`mailto:${profile.email}`} size="2xl" icon={ArrowRight} iconPosition="right" interaction="slide" className="w-full sm:w-auto">
                  {profile.email}
                </Button>
                {browse}
              </div>
            </Reveal>
            <Reveal delay={0.1} className="space-y-6 lg:col-span-4 lg:pt-10">{rows}</Reveal>
          </div>
        )}

        <div className="mt-16 flex flex-col gap-2 text-12-r text-type-3 sm:flex-row sm:items-center sm:justify-between md:mt-24">
          <p>© 2026 {profile.name}</p>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-1 self-start transition hover:text-type-0">
            Back to top <ArrowUpRight size={12} className="-rotate-45" />
          </button>
        </div>
      </div>
    </footer>
  )
}
