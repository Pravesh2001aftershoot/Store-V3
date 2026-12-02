import Footer from '../../gallery/templates/footer/Footer'
import { PLATFORMS, SOCIAL_STYLE, SURFACES, TEMPLATES } from '../../gallery/templates/footer/config'
import { coverPhoto, defined, gallery, phone, select, tablet, useFooterDefaults, withFrame } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/templates/Footer.md?raw'

const SHOW = ['logo', 'tagline', 'email', 'location', 'socials', 'links', 'cta', 'wordmark', 'credit', 'backToTop', 'terms', 'privacy']

/** A handle for every platform, for the "All platforms" story. */
const ALL_SOCIALS = PLATFORMS.map((p) => ({ platform: p.id, value: p.id === 'website' ? 'aftershoot.com' : p.placeholder }))

/**
 * Builds `config` from the controls: the template's preset, background and social style, then any
 * show switch that's been set. Words and socials are the gallery's own, from the portfolio profile.
 */
function Demo({ template, surface, socialStyle, editable, legal, allSocials, ...rest }) {
  const { defaults, socials } = useFooterDefaults()
  const tpl = TEMPLATES.find((t) => t.id === template) ?? TEMPLATES[0]
  const config = {
    layout: { ...tpl.layout, ...defined({ surface, socialStyle }) },
    show: { ...tpl.show, ...defined(Object.fromEntries(SHOW.map((k) => [k, rest[`show_${k}`]]))) },
    content: { ...defaults, ...(legal ? { terms: 'aftershoot.com/terms', privacy: 'aftershoot.com/privacy' } : {}) },
    socials: allSocials ? ALL_SOCIALS : socials,
  }
  return <Footer gallery={gallery} config={config} photo={coverPhoto} onGallery={() => {}} onEdit={editable ? () => {} : undefined} />
}

const showArg = (label) => ({ control: 'boolean', description: `Show ${label}. Unset: the template's preset.`, table: { category: 'Show' } })

export default {
  title: 'Gallery templates/Footer',
  component: Footer,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  decorators: [withFrame],
  args: { template: 'simple', surface: 'white', editable: false, legal: false, allSocials: false },
  argTypes: {
    template: select(TEMPLATES, 'Template (`TEMPLATES`)'),
    surface: select(SURFACES, 'Background (`SURFACES`)'),
    socialStyle: select(SOCIAL_STYLE, 'Socials as icons or names. Unset: the template\'s preset'),
    editable: { control: 'boolean', description: 'Story only: passes onEdit, which shows "Edit footer"' },
    legal: { control: 'boolean', description: 'Story only: fills in web addresses for Terms of use and Privacy policy', table: { category: 'Content' } },
    allSocials: { control: 'boolean', description: 'Story only: a profile on every platform', table: { category: 'Content' } },
    show_logo: showArg('the logo'),
    show_tagline: showArg('the tagline'),
    show_email: showArg('the email'),
    show_location: showArg('the location'),
    show_socials: showArg('socials'),
    show_links: showArg('quick links'),
    show_cta: showArg('the button'),
    show_wordmark: showArg('the wordmark'),
    show_credit: showArg('the credit'),
    show_backToTop: showArg('Back to top'),
    show_terms: showArg('Terms of use'),
    show_privacy: showArg('Privacy policy'),
    gallery: { control: false }, config: { control: false }, photo: { control: false },
    onGallery: { control: false }, onEdit: { control: false }, className: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

// ── Simple ──
export const Simple = { name: 'Simple · white' }
export const SimplePage = { name: 'Simple · page', args: { surface: 'page' } }
export const SimpleGrey = { name: 'Simple · grey', args: { surface: 'grey' } }
export const SimpleDark = { name: 'Simple · dark', args: { surface: 'dark' } }

// ── Statement ──
export const Statement = { name: 'Statement · white', args: { template: 'statement' } }
export const StatementPage = { name: 'Statement · page', args: { template: 'statement', surface: 'page' } }
export const StatementGrey = { name: 'Statement · grey', args: { template: 'statement', surface: 'grey' } }
export const StatementDark = { name: 'Statement · dark', args: { template: 'statement', surface: 'dark' } }

// ── Let's talk ──
export const Talk = { name: 'Let’s talk · white', args: { template: 'talk' } }
export const TalkPage = { name: 'Let’s talk · page', args: { template: 'talk', surface: 'page' } }
export const TalkGrey = { name: 'Let’s talk · grey', args: { template: 'talk', surface: 'grey' } }
export const TalkDark = { name: 'Let’s talk · dark', args: { template: 'talk', surface: 'dark' } }

// ── Photo card ──
export const Card = { name: 'Photo card · white', args: { template: 'card' } }
export const CardPage = { name: 'Photo card · page', args: { template: 'card', surface: 'page' } }
export const CardGrey = { name: 'Photo card · grey', args: { template: 'card', surface: 'grey' } }
export const CardDark = { name: 'Photo card · dark', args: { template: 'card', surface: 'dark' } }

// ── Grid ──
export const Grid = { name: 'Grid · white', args: { template: 'grid' } }
export const GridPage = { name: 'Grid · page', args: { template: 'grid', surface: 'page' } }
export const GridGrey = { name: 'Grid · grey', args: { template: 'grid', surface: 'grey' } }
export const GridDark = { name: 'Grid · dark', args: { template: 'grid', surface: 'dark' } }

// ── Wordmark ──
export const Wordmark = { name: 'Wordmark · white', args: { template: 'wordmark' } }
export const WordmarkPage = { name: 'Wordmark · page', args: { template: 'wordmark', surface: 'page' } }
export const WordmarkGrey = { name: 'Wordmark · grey', args: { template: 'wordmark', surface: 'grey' } }
export const WordmarkDark = { name: 'Wordmark · dark', args: { template: 'wordmark', surface: 'dark' } }

// ── Socials and small print ──
export const SocialNames = { name: 'Socials as names', args: { socialStyle: 'names' } }
export const SocialIcons = { name: 'Socials as icons (Statement)', args: { template: 'statement', socialStyle: 'icons' } }
export const AllPlatforms = { name: 'Every social platform', args: { template: 'card', allSocials: true } }
export const WithLegal = { name: 'With legal links', args: { legal: true } }
export const Minimal = {
  name: 'Logo and credit only',
  args: { show_socials: false, show_email: false, show_backToTop: false },
}

// ── Editing vs viewing ──
export const Editable = { name: 'With Edit footer', args: { editable: true } }
export const EditableDark = { name: 'With Edit footer · dark', args: { editable: true, surface: 'dark', template: 'talk' } }

// ── Phone and tablet ──
export const PhoneStatement = { name: 'Phone, statement', ...phone, args: { template: 'statement' } }
export const PhoneCard = { name: 'Phone, photo card', ...phone, args: { template: 'card', editable: true } }
export const PhoneGrid = { name: 'Phone, grid', ...phone, args: { template: 'grid' } }
export const PhoneWordmark = { name: 'Phone, wordmark', ...phone, args: { template: 'wordmark', surface: 'dark' } }
export const TabletTalk = { name: 'Tablet, let’s talk', ...tablet, args: { template: 'talk' } }
export const TabletGrid = { name: 'Tablet, grid', ...tablet, args: { template: 'grid' } }
