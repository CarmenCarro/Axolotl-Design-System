// Parte del addon «Lector de pantalla» que corre en el lienzo de cada historia.
// Antes de cada historia para el lector de la anterior; después del `play`, en la interfaz de
// Storybook, deja el lector escuchando lo que se haga a mano. En los tests (Vitest) solo lo para.
import { definePreviewAddon } from 'storybook/internal/csf';
import { prepararHistoria, terminarHistoria } from '../../src/componentes/_pruebas/lector';

// Vitest en modo navegador (addon-vitest) define __vitest_browser__; import.meta.env.VITEST no llega.
const enTests = '__vitest_browser__' in globalThis;

export default () =>
  definePreviewAddon({
    beforeEach: async (context) => prepararHistoria(context.id),
    afterEach: async (context) => {
      await terminarHistoria({ escuchar: !enTests && context.viewMode === 'story' });
    },
  });
