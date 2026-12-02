/** Storybook for the client-side components. Reuses the app's Vite config (React, Tailwind v4). */
export default {
  stories: ['../src/stories/**/*.stories.@(js|jsx)'],
  addons: ['@storybook/addon-docs'],
  framework: { name: '@storybook/react-vite', options: {} },
  // Same public folder as the app (logo, local assets).
  staticDirs: ['../public'],
}
