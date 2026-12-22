import { useEffect, useRef, useSyncExternalStore } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { ClipboardText } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { getForm, submitForm, subscribeForms } from './forms'
import LeadForm from './LeadForm'

/**
 * A lead form's public page (`/f/:formId`), what the share link opens. `?embed=1` (the embed code's
 * iframe) drops the page around the form and posts the form's height to the parent page
 * (`{ type: 'store-v3-form', id, height }`) so the iframe grows to fit. Sending it runs `submitForm`:
 * the person becomes (or is matched to) one contact, a Lead if they're new.
 */
export default function PublicFormPage() {
  const { formId } = useParams()
  const [params] = useSearchParams()
  const embed = params.get('embed') === '1'
  const form = useSyncExternalStore(subscribeForms, () => getForm(formId), () => getForm(formId))
  const box = useRef(null)

  useEffect(() => {
    if (!embed || !box.current || window.parent === window) return
    const post = () => window.parent.postMessage({ type: 'store-v3-form', id: formId, height: Math.ceil(box.current.getBoundingClientRect().height) }, '*')
    const ro = new ResizeObserver(post)
    ro.observe(box.current)
    post()
    return () => ro.disconnect()
  }, [embed, formId, !!form]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (form && !embed) document.title = form.heading || form.name }, [form, embed])

  const body = form
    ? <LeadForm form={form} onSubmit={(values) => submitForm(form.id, values)} />
    : (
      <div className="flex flex-col items-center py-10 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-2 text-type-2"><ClipboardText size={24} /></span>
        <p className="mt-4 text-16-m text-type-0">This form isn’t available</p>
        <p className="mt-1 max-w-[340px] text-14-r-p text-type-2">It may have been removed. Get in touch with the photographer another way.</p>
      </div>
    )

  if (embed) return <div ref={box} className="bg-surface-1 p-1">{body}</div>
  return (
    <main className="min-h-svh bg-surface-0 px-4 py-10 md:py-20">
      <div ref={box} className={cn('mx-auto w-full max-w-[600px] rounded-3xl border border-border bg-surface-1 p-5 shadow-sm sm:p-10')}>
        {body}
      </div>
    </main>
  )
}
