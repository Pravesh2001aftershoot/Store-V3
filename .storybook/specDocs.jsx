import { Title, Primary, Controls, Stories, Markdown } from '@storybook/addon-docs/blocks'

/**
 * Docs page for a component: the live stories first, then its spec from design-system/components/.
 * Use as `parameters: specDocs(spec)` with `import spec from '…/Name.md?raw'`.
 * The spec's own `# Name` heading is dropped, since the page already has a title.
 */
export const specDocs = (md) => ({
  docs: {
    page: () => (
      <>
        <Title />
        <Primary />
        <Controls />
        <Stories title="Variants and states" />
        <hr style={{ margin: '48px 0 32px' }} />
        <Markdown>{md.replace(/^# .*\n/, '# Spec\n')}</Markdown>
      </>
    ),
  },
})
