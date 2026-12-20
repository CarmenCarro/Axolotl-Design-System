import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectAnilloDeFoco, expectDecorativos, expectObjetivoMinimo } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { Paginacion } from './Paginacion';

const meta = preview.meta({
  component: Paginacion,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: { total: 58, actual: 1, onChange: fn() },
});

/* ---------- Botón de página de Figma: Número, Actual, Anterior y Siguiente, y Deshabilitado ---------- */

export const PrimeraPagina = meta.story({
  name: 'Primera página',
  // Anterior está deshabilitado en la primera página.
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Paginación' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Página 1' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('button', { name: 'Página anterior' })).toBeDisabled();
  },
});

export const PaginaIntermedia = meta.story({
  name: 'Página intermedia',
  args: { actual: 5 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Página 5' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('button', { name: 'Página anterior' })).toBeEnabled();
  },
});

export const UltimaPagina = meta.story({
  name: 'Última página',
  args: { actual: 58 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Página siguiente' })).toBeDisabled();
  },
});

/* ---------- Teclado: una historia por fila del contrato ---------- */

export const Foco = meta.story({
  args: { actual: 5 },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const anterior = canvas.getByRole('button', { name: 'Página anterior' });
    await expect(anterior).toHaveFocus();
    await expectAnilloDeFoco(anterior);
  },
});

export const TecladoTab = meta.story({
  name: 'Teclado: Tab',
  // En la primera página, Anterior está deshabilitado: Tab empieza en «Página 1».
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Página 1' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Página 2' })).toHaveFocus();
  },
});

export const TecladoMayusTab = meta.story({
  name: 'Teclado: Mayús+Tab',
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Página 2' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('button', { name: 'Página 1' })).toHaveFocus();
  },
});

/** La galería con su estado: al cambiar de página, la paginación se actualiza. */
function ConEstado({ onChange }: { onChange: (pagina: number) => void }) {
  const [actual, setActual] = useState(1);
  return (
    <Paginacion
      total={58}
      actual={actual}
      onChange={(pagina) => {
        setActual(pagina);
        onChange(pagina);
      }}
    />
  );
}

export const TecladoIntro = meta.story({
  name: 'Teclado: Intro',
  render: (args) => <ConEstado onChange={args.onChange} />,
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(2);
    await expect(canvas.getByRole('button', { name: 'Página 2' })).toHaveAttribute('aria-current', 'page');
    // Espacio hace lo mismo.
    await userEvent.tab({ shift: true });
    await userEvent.keyboard(' ');
    await expect(args.onChange).toHaveBeenLastCalledWith(1);
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorActual = meta.story({
  name: 'Lector: actual',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('button, Página 1, current page');
  },
});

export const LectorSiguiente = meta.story({
  name: 'Lector: siguiente',
  args: { total: 2 },
  play: async ({ canvasElement, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('button, Página siguiente');
    // El chevron no se oye: ni como imagen en el lector ni fuera de un aria-hidden.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

export const LectorAnterior = meta.story({
  name: 'Lector: anterior deshabilitado',
  play: async () => {
    const lector = await iniciarLector();
    // La navegación, la lista, el primer elemento y, dentro, el botón.
    await lector.leerSiguiente();
    await lector.leerSiguiente();
    await lector.leerSiguiente();
    await lector.leerSiguiente();
    await lector.expectAnuncio('button, Página anterior, disabled');
  },
});

/* ---------- Revisión visual: los botones de página de la Ficha, en claro y en oscuro ---------- */

function Matriz() {
  return (
    <div style={{ display: 'grid', gap: 'var(--espacio-5)' }}>
      <Paginacion total={58} actual={1} onChange={() => {}} aria-label="Paginación, primera página" />
      <Paginacion total={58} actual={5} onChange={() => {}} aria-label="Paginación, página intermedia" />
      <Paginacion total={58} actual={58} onChange={() => {}} aria-label="Paginación, última página" />
    </div>
  );
}

export const MatrizVariantes = meta.story({
  name: 'Matriz',
  render: () => <Matriz />,
  // WCAG 2.5.8: cada botón mide al menos --objetivo-minimo.
  play: async ({ canvas }) => {
    await expectObjetivoMinimo(canvas.getAllByRole('button'));
  },
});

export const ModoOscuro = meta.story({
  name: 'Modo oscuro',
  globals: { theme: 'oscuro' },
  // Fuera del menú lateral: el modo se cambia en la barra superior. Sigue en la página
  // de documentación y en los tests, que pasan axe en oscuro.
  tags: ['!dev'],
  render: () => <Matriz />,
});
