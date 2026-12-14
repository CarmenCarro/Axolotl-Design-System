import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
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

/* ---------- Revisión visual: los 16 iconos de la variante «Nombre», en claro y en oscuro ---------- */

function Matriz() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, max-content)', gap: 'var(--espacio-5)' }}>
      {NOMBRES_ICONO.map((nombre) => (
        <Icono key={nombre} nombre={nombre} />
      ))}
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
