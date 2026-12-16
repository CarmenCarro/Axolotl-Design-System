import { definePreview, type Decorator } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonLector from './lector/preview';
import { ContenedorDocs } from './ContenedorDocs';
import { TEMAS, type Tema } from './temas';
import '../src/tokens/fuentes';
import '../src/tokens/tokens.css';
import '../src/index.css';

/**
 * Envuelve cada historia en su propio data-theme, con el fondo y el texto del modo.
 * Usa los globals de la historia (ModoOscuro) y, si no tiene, el tema de la barra.
 * Así el modo se ve también en las páginas de documentación, donde Storybook
 * no aplica los globals de cada historia y el lienzo no toma el fondo del tema.
 */
const conTema: Decorator = (Story, context) => {
  const tema = (context.storyGlobals?.theme ?? context.globals.theme ?? 'claro') as Tema;
  // En la vista de historia, el documento entero sigue al tema. En docs lo pone ContenedorDocs.
  if (context.viewMode === 'story') {
    document.documentElement.setAttribute('data-theme', TEMAS[tema] ?? TEMAS.claro);
  }
  return (
    <div
      data-theme={TEMAS[tema] ?? TEMAS.claro}
      style={{
        backgroundColor: 'var(--color-fondos-neutro-base)',
        color: 'var(--color-texto-neutra-primaria)',
        padding: 'var(--espacio-4)',
      }}
    >
      <Story />
    </div>
  );
};

export default definePreview({
  // addonLector: pestaña «Lector de pantalla» y lector virtual de src/componentes/_pruebas/lector.ts.
  addons: [addonA11y(), addonDocs(), addonLector()],
  decorators: [conTema],
  // Modos de la colección Primitivos de Figma: Light y Dark.
  globalTypes: {
    theme: {
      description: 'Modo de color',
      toolbar: {
        title: 'Tema',
        icon: 'contrast',
        items: [
          { value: 'claro', title: 'Claro' },
          { value: 'oscuro', title: 'Oscuro' },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    docs: { container: ContenedorDocs },
    // Menú lateral: en cada componente, la Especificación va primero y después sus historias,
    // aunque Storybook la haya indexado más tarde (por ejemplo, al crearla con el servidor en marcha).
    options: {
      storySort: {
        order: [
          'Portada',
          'Fundamentos',
          ['Introducción', 'Color', 'Tipografía', 'Espacio y forma'],
          'Componentes',
          ['*', ['Especificación', '*']],
        ],
      },
    },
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
  initialGlobals: { theme: 'claro', backgrounds: { value: 'fondos-neutro-base' } },
});
