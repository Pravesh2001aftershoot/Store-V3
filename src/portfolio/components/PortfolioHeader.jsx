import { Link } from 'react-router-dom'
import { CaretLeft } from '@phosphor-icons/react'
import { Button, IconButton } from '../../components/ui'
import { usePortfolio } from '../data/config'

/** Sticky top bar: a way back (to the client gallery or the portfolio), the name, section links and the enquiry CTA. */
export default function PortfolioHeader({ back, links = [] }) {
  const { profile, contact } = usePortfolio()
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface-0">
      <div className="mx-auto flex h-16 max-w-[1800px] items-center gap-3 px-4 md:px-8">
        {/* Caret only on phones (an IconButton named by the label); caret and label from 640. */}
        <IconButton as={Link} to={back.to} variant="ghost" size="lg" icon={CaretLeft} label={back.label} className="-ml-2 sm:hidden" />
        <Button as={Link} to={back.to} variant="ghost" size="xl" icon={CaretLeft} className="-ml-2 shrink-0 max-sm:hidden">
          {back.label}
        </Button>
        <span className="hidden h-5 w-px bg-border sm:block" />
        <Link to="/portfolio" className="min-w-0 truncate text-16-sb text-type-0">
          {profile.name}
        </Link>

        <nav aria-label="Sections" className="ml-auto hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Button key={l.href} as="a" href={l.href} variant="ghost" size="lg">
              {l.label}
            </Button>
          ))}
        </nav>
        {contact.enquire && (
          <Button as="a" href={`mailto:${profile.email}`} size="md" className="ml-auto shrink-0 md:ml-2">
            Enquire
          </Button>
        )}
      </div>
    </header>
  )
}
