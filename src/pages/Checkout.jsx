import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import { useStore, SHIPPING } from '../state/store'
import CheckoutShell from '../components/CheckoutShell'
import { BottomCTA, Button, ChoiceCard, ChoiceGroup, Field, useIsPhone } from '../components/ui'
import { money } from '../lib/utils'

const REQUIRED = ['email', 'firstName', 'lastName', 'address', 'city', 'state', 'zip']
/** A cart of only digital downloads ships nothing: just who it's for. */
const REQUIRED_DIGITAL = ['email', 'firstName', 'lastName']

/** Field → message for everything wrong with the details. Empty object means they're complete. */
export function checkoutErrors(form, shipped = true) {
  const errs = Object.fromEntries((shipped ? REQUIRED : REQUIRED_DIGITAL).filter((k) => !form[k]?.trim()).map((k) => [k, 'Required']))
  if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email'
  return errs
}

export const Section = ({ n, title, children }) => (
  <section className="rounded-2xl border border-border bg-surface-1 p-5 md:p-6">
    <p className="mb-5 flex items-center gap-3 text-16-sb">
      <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-12-r text-primary-foreground">{n}</span>
      {title}
    </p>
    {children}
  </section>
)

export default function Checkout() {
  const { lines, checkout, shipping, dispatch, shipped } = useStore()
  const [form, setForm] = useState({ country: 'United States', ...checkout })
  const [errors, setErrors] = useState({})
  const nav = useNavigate()
  const phone = useIsPhone()
  if (!lines.length) return <Navigate to="/cart" replace />

  const f = (k) => ({
    value: form[k] || '',
    onChange: (e) => setForm({ ...form, [k]: e.target.value }),
    error: errors[k],
  })

  const submit = (e) => {
    e.preventDefault()
    const errs = checkoutErrors(form, shipped)
    setErrors(errs)
    dispatch({ type: 'checkout', data: form }) // keep the draft even if incomplete; Payment re-checks it
    if (!Object.keys(errs).length) nav('/payment')
  }

  const cta = (
    <Button type="submit" form="checkout-form" size="2xl" className="h-14 w-full" icon={ArrowRight} iconPosition="right" interaction="slide">
      Continue to payment
    </Button>
  )
  const fillDemo = () =>
    setForm({ ...form, email: 'lexie@example.com', phone: '(555) 201-4410', firstName: 'Lexie', lastName: 'Taylor', address: '24 Orchard Lane', apt: 'Apt 3', city: 'Austin', state: 'TX', zip: '78701' })

  return (
    <CheckoutShell step={1}>
      <form id="checkout-form" onSubmit={submit} className="space-y-4" noValidate>
        <div className="flex items-end justify-between gap-4">
          <h1 className="text-36-sb">Checkout</h1>
          <Button type="button" variant="ghost" size={phone ? 'xl' : 'sm'} onClick={fillDemo} className="-mr-3">
            Fill demo details
          </Button>
        </div>

        <Section n={1} title="Contact">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field className={shipped ? undefined : 'sm:col-span-2'} label="Email" type="email" autoComplete="email" placeholder="you@email.com" {...f('email')} />
            {shipped ? (
              <Field label="Phone (optional)" type="tel" autoComplete="tel" placeholder="For delivery updates" {...f('phone')} />
            ) : (
              <>
                <Field label="First name" autoComplete="given-name" {...f('firstName')} />
                <Field label="Last name" autoComplete="family-name" {...f('lastName')} />
              </>
            )}
          </div>
          {!shipped && <p className="mt-4 text-12-r text-type-3">Nothing to ship: your downloads unlock in your gallery as soon as you pay, and the receipt goes to this email.</p>}
        </Section>

        {shipped && <>
        <Section n={2} title="Shipping address">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name" autoComplete="given-name" {...f('firstName')} />
            <Field label="Last name" autoComplete="family-name" {...f('lastName')} />
            <Field className="sm:col-span-2" label="Address" autoComplete="address-line1" {...f('address')} />
            <Field className="sm:col-span-2" label="Apartment, suite (optional)" autoComplete="address-line2" {...f('apt')} />
            <Field label="City" autoComplete="address-level2" {...f('city')} />
            <div className="grid grid-cols-2 gap-4">
              <Field label="State" autoComplete="address-level1" {...f('state')} />
              <Field label="ZIP" autoComplete="postal-code" inputMode="numeric" {...f('zip')} />
            </div>
            <Field className="sm:col-span-2" label="Country" {...f('country')} />
          </div>
        </Section>

        <Section n={3} title="Delivery method">
          <ChoiceGroup label="Delivery method">
            {SHIPPING.map((s) => (
              <ChoiceCard
                key={s.id}
                indicator="start"
                selected={shipping === s.id}
                onClick={() => dispatch({ type: 'shipping', value: s.id })}
                title={s.label}
                description={s.eta}
                aside={<span className="text-14-m text-type-0">{s.price ? money(s.price) : 'Free'}</span>}
              />
            ))}
          </ChoiceGroup>
        </Section>
        </>}

        {!phone && cta}
      </form>
      <BottomCTA portal>{cta}</BottomCTA>
    </CheckoutShell>
  )
}
