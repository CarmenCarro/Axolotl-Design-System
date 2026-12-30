import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectDecorativos } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { IndicadorPasos } from './IndicadorPasos';

const PASOS = ['Tus datos', 'Tu hogar', 'Compromiso'];

const meta = preview.meta({
  component: IndicadorPasos,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: { pasos: PASOS, actual: 2 },
});

/* ---------- Paso de Figma: Completado, Actual y Pendiente ---------- */

export const PrimerPaso = meta.story({ name: 'Primer paso', args: { actual: 1 } });

export const SegundoPaso = meta.story({
  name: 'Segundo paso',
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Paso 2 de 3: Tu hogar')).toBeInTheDocument();
    await expect(canvas.getByRole('list', { name: 'Pasos de la solicitud' })).toBeInTheDocument();
    await expect(canvas.getByText('Tu hogar').closest('li')).toHaveAttribute('aria-current', 'step');
  },
});

export const UltimoPaso = meta.story({ name: 'Último paso', args: { actual: 3 } });

/* ---------- Pantalla estrecha: 320 px, lo mismo que 1280 px con zoom al 400 % (WCAG 1.4.10) ---------- */

export const Movil = meta.story({
  name: 'Móvil',
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvas }) => {
    await expect(window.innerWidth, 'La historia no se está viendo a 320 px').toBe(320);
    await expect(document.documentElement.scrollWidth, 'La página se desplaza en horizontal').toBeLessThanOrEqual(window.innerWidth);
    // Uno debajo de otro, y ninguno se sale de la pantalla.
    const pasos = canvas.getAllByRole('listitem').map((paso) => paso.getBoundingClientRect());
    for (const [i, paso] of pasos.entries()) {
      await expect(paso.right).toBeLessThanOrEqual(window.innerWidth);
      if (i > 0) await expect(paso.top).toBeGreaterThanOrEqual(pasos[i - 1].bottom);
    }
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorLectura = meta.story({
  name: 'Lector: lectura',
  play: async ({ canvasElement }) => {
    const lector = await iniciarLector();
    // El párrafo y, dentro, el resumen.
    await lector.leerSiguiente();
    await lector.leerSiguiente();
    await lector.expectAnuncio('Paso 2 de 3: Tu hogar');
    // Sale del párrafo y entra en la lista.
    await lector.leerSiguiente();
    await lector.leerSiguiente();
    await lector.expectAnuncio('list, Pasos de la solicitud');
    // Primer paso: el elemento, su texto y «completado».
    await lector.leerSiguiente();
    await lector.leerSiguiente();
    await lector.leerSiguiente();
    await lector.expectAnuncio(', completado');
    // Sale del primero y entra en el actual.
    await lector.leerSiguiente();
    await lector.leerSiguiente();
    await lector.expectAnuncio('listitem, level 1, current step, position 2, set size 3');
    // El check y las líneas no se oyen.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

/* ---------- Revisión visual: los tres estados del Paso, en claro y en oscuro ---------- */

function Matriz() {
  return (
    <div style={{ display: 'grid', gap: 'var(--espacio-6)' }}>
      <IndicadorPasos pasos={PASOS} actual={1} />
      <IndicadorPasos pasos={PASOS} actual={2} />
      <IndicadorPasos pasos={PASOS} actual={3} />
    </div>
  );
}

export const MatrizVariantes = meta.story({
  name: 'Matriz',
  render: () => <Matriz />,
});

export const ModoOscuro = meta.story({
  name: 'Modo oscuro',
  globals: { theme: 'oscuro' },
  // Fuera del menú lateral: el modo se cambia en la barra superior. Sigue en la página
  // de documentación y en los tests, que pasan axe en oscuro.
  tags: ['!dev'],
  render: () => <Matriz />,
});
