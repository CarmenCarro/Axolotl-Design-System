import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectDecorativos } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { EstadoAdopcion } from './EstadoAdopcion';

const meta = preview.meta({
  component: EstadoAdopcion,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: { estado: 'buscando' },
});

/* ---------- Variantes de Figma: una historia por valor de «Estado» ---------- */

export const BuscandoFamilia = meta.story({
  name: 'Buscando familia',
  args: { estado: 'buscando' },
  // Texto fijo, sin región viva: no lleva role="status".
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('Buscando familia')).toBeVisible();
    await expect(canvasElement.querySelector('[role="status"]')).toBeNull();
  },
});

export const EnProceso = meta.story({ name: 'En proceso de adopción', args: { estado: 'en-proceso' } });

export const Adoptado = meta.story({ args: { estado: 'adoptado' } });

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorLectura = meta.story({
  name: 'Lector: lectura',
  args: { estado: 'buscando' },
  play: async ({ canvasElement }) => {
    const lector = await iniciarLector();
    await lector.leerSiguiente();
    await lector.expectAnuncio('Buscando familia');
    // Lo decorativo no se oye: ni como imagen en el lector ni fuera de un aria-hidden.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

function Matriz() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--espacio-4)' }}>
      <EstadoAdopcion estado="buscando" />
      <EstadoAdopcion estado="en-proceso" />
      <EstadoAdopcion estado="adoptado" />
    </div>
  );
}

export const MatrizVariantes = meta.story({ name: 'Matriz', render: () => <Matriz /> });

export const ModoOscuro = meta.story({
  name: 'Modo oscuro',
  globals: { theme: 'oscuro' },
  // Fuera del menú lateral: el modo se cambia en la barra superior. Sigue en la página
  // de documentación y en los tests, que pasan axe en oscuro.
  tags: ['!dev'],
  render: () => <Matriz />,
});
