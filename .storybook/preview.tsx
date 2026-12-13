import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonThemes, { withThemeByDataAttribute } from '@storybook/addon-themes';
import '../src/tokens/fuentes';
import '../src/tokens/tokens.css';
import '../src/index.css';

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonThemes()],
  decorators: [
    // Modos de la colección Primitivos de Figma: Light y Dark.
    withThemeByDataAttribute({
      themes: { claro: 'light', oscuro: 'dark' },
      defaultTheme: 'claro',
      attributeName: 'data-theme',
    }),
  ],
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
    backgrounds: {
      options: {
        'fondos-neutro-base': { name: 'Fondos/Neutro/Base', value: 'var(--color-fondos-neutro-base)' },
        'fondos-neutro-sutil': { name: 'Fondos/Neutro/Sutil', value: 'var(--color-fondos-neutro-sutil)' },
        'fondos-neutro-medio': { name: 'Fondos/Neutro/Medio', value: 'var(--color-fondos-neutro-medio)' },
        'fondos-marca-base': { name: 'Fondos/Marca/Base', value: 'var(--color-fondos-marca-base)' },
      },
    },
  },
  initialGlobals: { backgrounds: { value: 'fondos-neutro-base' } },
});
