import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectDecorativos } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { Icono } from './Icono';
import { NOMBRES_ICONO } from './iconos';

const meta = preview.meta({
  component: Icono,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  argTypes: { nombre: { control: 'select', options: NOMBRES_ICONO } },
  args: { nombre: 'heart' },
});

/* ---------- Un icono, con selector de nombre (aprobado en el contrato en vez de 16 historias) ---------- */

export const Predeterminado = meta.story({
  name: 'Icono',
  play: async ({ canvasElement }) => {
    // Siempre decorativo: oculto a los lectores de pantalla y sin foco.
    const svg = canvasElement.querySelector('svg');
    await expect(svg).toHaveAttribute('aria-hidden', 'true');
    await expect(svg).not.toHaveAttribute('tabindex');
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorDecorativo = meta.story({
  name: 'Lector: decorativo',
  render: (args) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--espacio-2)' }}>
      <Icono {...args} />
      Adoptado
    </span>
  ),
  play: async ({ canvasElement }) => {
    const lector = await iniciarLector();
    await lector.leerSiguiente();
    await lector.expectAnuncio('Adoptado');
    await lector.expectSinAnuncio('heart');
    // El lector virtual no anuncia un svg sin nombre: se comprueba también que está oculto.
    await expectDecorativos(canvasElement);
  },
});

/* ---------- Revisión visual: los 26 iconos de la variante «Nombre», en claro y en oscuro ---------- */

// Ocho iconos por fila como mucho; en pantallas estrechas, los que quepan.
function Rejilla() {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--espacio-5)',
        maxInlineSize: 'calc(var(--icono-tamano-base) * 8 + var(--espacio-5) * 7)',
      }}
    >
      {NOMBRES_ICONO.map((nombre) => (
        <Icono key={nombre} nombre={nombre} />
      ))}
    </div>
  );
}

/** Las dos columnas de la Matriz de Figma: sobre fondo base y sobre marca. */
function Matriz() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--espacio-5)' }}>
      <div style={{ padding: 'var(--espacio-4)', borderRadius: 'var(--radio-tarjeta)', backgroundColor: 'var(--color-fondos-neutro-base)', color: 'var(--color-texto-neutra-primaria)' }}>
        <Rejilla />
      </div>
      <div style={{ padding: 'var(--espacio-4)', borderRadius: 'var(--radio-tarjeta)', backgroundColor: 'var(--color-fondos-marca-base)', color: 'var(--color-texto-sobre-marca)' }}>
        <Rejilla />
      </div>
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
