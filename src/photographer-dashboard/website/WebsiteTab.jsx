import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CurrencyDollar, EnvelopeSimple, GearSix, Images, Panorama, Question, SidebarSimple, TextAa, UserCircle } from '@phosphor-icons/react'
import { useWebsite } from '../../website/data/config'
import PreviewFrame from '../components/PreviewFrame'
import PartsRail from '../components/PartsRail'
import { ease } from '../components/ui'
import { Chip, IconButton, Tabs } from '../../components/ui'
import { useDocked, usePhone, useTopOffset } from '../lib/hooks'
import WebsiteEditor, { PART_META as HOME_META } from './WebsiteEditor'
import PortfolioEditor, { PART_META as PORTFOLIO_META } from '../portfolio/PortfolioEditor'

export const WEBSITE_PATH = '/site'

const HOME_ICONS = { site: GearSix, hero: Panorama, about: UserCircle, portfolio: Images, pricing: CurrencyDollar, faq: Question, contact: EnvelopeSimple }
const PORTFOLIO_ICONS = { profile: UserCircle, intro: TextAa, work: Images, contact: EnvelopeSimple }

/**
 * The pages the tab edits. Each has its client URL, its parts (as rail groups, a divider between
 * groups), the part open by default when docked, and its editor.
 */
const PAGES = {
  home: {
    label: 'Website',
    src: WEBSITE_PATH,
    meta: HOME_META,
    first: 'hero',
    groups: (w) => [['site'], ['hero', ...w.state.order, 'contact']].map((ids) => ids.map((id) => {
      const hidden = w.isHidden(id)
      return { id, title: HOME_META[id].title, icon: HOME_ICONS[id], detail: hidden ? 'Hidden from your website' : HOME_META[id].detail, muted: hidden }
    })),
    editor: (props, w, onPart) => <WebsiteEditor {...props} w={w} onPart={onPart} />,
  },
  portfolio: {
    label: 'Portfolio',
    src: '/portfolio',
    meta: PORTFOLIO_META,
    first: 'profile',
    groups: () => [Object.keys(PORTFOLIO_META).map((id) => ({ id, title: PORTFOLIO_META[id].title, icon: PORTFOLIO_ICONS[id], detail: PORTFOLIO_META[id].detail }))],
    editor: (props) => <PortfolioEditor {...props} />,
  },
}
const PAGE_TABS = Object.entries(PAGES).map(([id, p]) => ({ id, label: p.label }))

/**
 * Website: every page of the photographer's public site in one tab: Website (the one-page site at
 * /site) and Portfolio (/portfolio). A Website | Portfolio switch picks the page; then it works like a
 * gallery's Design step: a live preview of that page, the picked part's editor docked on its right,
 * and an icon rail of the page's parts on the far right. Page and part are in the URL (`?page=`,
 * `?part=`), so either can be linked to; the preview scrolls to the part. Narrower than 960px: the
 * switch, then the parts as chips, then a full-width preview; picking a part opens its editor as a
 * bottom sheet. Docked, the toolbar's last button hides or shows the editor column.
 */
export default function WebsiteTab() {
  const w = useWebsite()
  const docked = useDocked()
  const phone = usePhone()
  const top = useTopOffset()
  const [params, setParams] = useSearchParams()
  const pageId = PAGES[params.get('page')] ? params.get('page') : 'home'
  const page = PAGES[pageId]
  const picked = page.meta[params.get('part')] ? params.get('part') : null
  const setEditing = (id) => setParams((prev) => {
    const next = new URLSearchParams(prev)
    if (id) next.set('part', id); else next.delete('part')
    return next
  }, { replace: true })
  // Switching page closes the open part: part ids belong to a page (both have a Contact).
  const setPage = (id) => setParams((prev) => {
    const next = new URLSearchParams(prev)
    next.set('page', id)
    next.delete('part')
    return next
  }, { replace: true })
  // Docked, one editor is always open (the page's first part to start); as a sheet, none until a part is picked.
  const editing = docked ? picked ?? page.first : picked
  const [peek, setPeek] = useState(false)
  useEffect(() => { setPeek(false) }, [editing, pageId])
  const [panel, setPanel] = useState(true)
  useEffect(() => { setPanel(true) }, [picked, pageId])

  const groups = page.groups(w)
  const parts = groups.flat()
  const target = page.meta[editing]?.target ?? 'top'
  const switcher = <Tabs variant="fill" size="sm" role="radiogroup" label="Page" items={PAGE_TABS} value={pageId} onChange={setPage} className="w-full sm:w-[200px] sm:shrink-0" />
  // Docked, the toolbar's heading is just the page switch.
  const heading = <div className="flex min-w-0 items-center">{switcher}</div>
  const editor = editing && page.editor(
    {
      part: editing,
      open: true,
      inline: docked,
      // Docked editors can't be closed: the parts rail switches between them.
      onClose: docked ? undefined : () => setEditing(null),
      phone: !docked,
      peek,
      onPeek: setPeek,
    },
    w,
    setEditing
  )

  if (docked) {
    return (
      <div className="flex" style={{ height: `calc(100svh - ${top}px)` }}>
        <PreviewFrame
          key={pageId}
          src={page.src}
          target={target}
          label={page.label}
          heading={heading}
          actions={
            <IconButton variant="clear" size="sm" label={panel ? 'Hide editor panel' : 'Show editor panel'} aria-pressed={panel} onClick={() => setPanel((v) => !v)}>
              <SidebarSimple size={16} weight={panel ? 'fill' : 'regular'} className="-scale-x-100" />
            </IconButton>
          }
          className="min-w-0 flex-1"
        />
        <motion.div
          className="shrink-0 overflow-hidden"
          initial={false}
          animate={{ width: panel ? 'auto' : 0 }}
          transition={{ duration: 0.3, ease }}
          aria-hidden={!panel || undefined}
          inert={!panel || undefined}
        >
          <aside className="flex h-full w-[380px] flex-col border-l border-border bg-surface-1 xl:w-[400px]">{editor}</aside>
        </motion.div>
        <PartsRail label={`${page.label} parts`} layoutId="website-part" groups={groups} part={editing} onPick={setEditing} />
      </div>
    )
  }

  return (
    <div className="flex flex-col" style={{ height: `calc(100svh - ${top}px)` }}>
      <div className="shrink-0 border-b border-border bg-surface-1 px-4 pt-3">{switcher}</div>
      <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto border-b border-border bg-surface-1 px-4 py-3">
        {parts.map((p) => <Chip key={p.id} size="md" icon={p.icon} selected={editing === p.id} title={p.muted ? p.detail : undefined} onClick={() => setEditing(p.id)}>{p.title}</Chip>)}
      </div>
      <PreviewFrame key={pageId} src={page.src} target={target} fit={phone} label={page.label} className="min-h-0 flex-1" />
      {editor}
    </div>
  )
}
