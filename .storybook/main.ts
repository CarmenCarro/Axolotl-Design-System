import { fileURLToPath } from 'node:url';
import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    "../src/fundamentos/**/*.mdx",
    "../src/fundamentos/**/*.stories.@(js|jsx|mjs|ts|tsx)",
    // Una carpeta por componente: salen en la barra lateral como «Componentes/Nombre».
    { directory: "../src/componentes", files: "**/*.@(mdx|stories.@(js|jsx|mjs|ts|tsx))", titlePrefix: "Componentes" }
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-themes"
  ],
  "framework": "@storybook/react-vite",
  // El lector virtual (src/componentes/_pruebas/lector.ts) trae su propio user-event, que choca con el
  // de Storybook. Se cambia por uno vacío: ver .storybook/lector/user-event-vacio.ts.
  async viteFinal(config) {
    const alias = { find: /^@testing-library\/user-event$/, replacement: fileURLToPath(new URL('./lector/user-event-vacio.ts', import.meta.url)) };
    const previos = config.resolve?.alias ?? [];
    return {
      ...config,
      resolve: {
        ...config.resolve,
        alias: Array.isArray(previos) ? [...previos, alias] : [...Object.entries(previos).map(([find, replacement]) => ({ find, replacement })), alias],
      },
    };
  },
});