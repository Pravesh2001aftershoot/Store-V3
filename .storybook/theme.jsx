import { useEffect } from 'react'

/**
 * The Theme control (light / dark) on every story, set up in preview.jsx: the client-side components are mapped to
 * the dark theme (src/index.css, "L1 · Dark" and the dark mapping). `theme` is a Storybook arg, not a component prop:
 * the decorator takes it out of the story's args.
 *
 * Dark wraps the story in `data-theme="dark"` on a `surface-0` panel and, on a story's own page, also sets it on
 * <html>, so parts portalled to <body> (Dialog, Menu, Select's sheet, Popover, Tooltip, Toast) turn dark too. Light
 * renders the story as it is. Stories that can't use it (the photographer dashboard's) hide it with HIDE_THEME.
 */
export const THEMES = ['light', 'dark']

export const THEME_ARG_TYPES = {
  theme: {
    name: 'Theme',
    control: 'inline-radio',
    options: THEMES,
    description: 'Not a component prop: sets `data-theme` on the story (and on `<html>` for portalled parts), so the L1 tokens and the components\' tokens resolve to their dark values (src/index.css, L1 · Dark).',
    table: { category: 'Theme' },
  },
}

/** Spread into a story's or a file's `argTypes` to hide the Theme control (dashboard stories, side-by-side theme stories). */
export const HIDE_THEME = { theme: { table: { disable: true } } }

function Root({ dark, page, full, children }) {
  useEffect(() => {
    if (!page) return
    const html = document.documentElement
    if (dark) html.dataset.theme = 'dark'
    else delete html.dataset.theme
    return () => { delete html.dataset.theme }
  }, [dark, page])
  if (!dark) return children
  return <div data-theme="dark" className={full ? 'min-h-screen bg-surface-0 text-type-0' : 'rounded-xl bg-surface-0 p-6 text-type-0'}>{children}</div>
}

export function withTheme(Story, { args, viewMode, parameters }) {
  const { theme = 'light', ...rest } = args
  return (
    <Root dark={theme === 'dark'} page={viewMode === 'story'} full={parameters.layout === 'fullscreen'}>
      <Story args={rest} />
    </Root>
  )
}
