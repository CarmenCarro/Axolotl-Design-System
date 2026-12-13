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
  "framework": "@storybook/react-vite"
});