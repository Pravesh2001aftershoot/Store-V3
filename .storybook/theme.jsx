/**
 * The Theme control for components mapped to the dark theme (src/index.css, "L1 · Dark" and the dark mapping).
 * Wraps the story in `data-theme="light" | "dark"` on a `surface-0` panel, and keeps `theme` out of the component's
 * props. Add it to a component's stories with:
 *
 *   args: { ...THEME_ARGS }, argTypes: { ...THEME_ARG_TYPES }, decorators: [withTheme]
 */
export const THEMES = ['light', 'dark']

export const THEME_ARGS = { theme: 'light' }

export const THEME_ARG_TYPES = {
  theme: {
    name: 'Theme',
    control: 'inline-radio',
    options: THEMES,
    description: 'Not a component prop: sets `data-theme` on the wrapper, so the L1 tokens and the component\'s mapped tokens resolve to their dark values (src/index.css, L1 · Dark).',
    table: { category: 'Theme' },
  },
}

export function withTheme(Story, { args }) {
  const { theme = 'light', ...rest } = args
  return (
    <div data-theme={theme} className="rounded-xl bg-surface-0 p-6 text-type-0">
      <Story args={rest} />
    </div>
  )
}
