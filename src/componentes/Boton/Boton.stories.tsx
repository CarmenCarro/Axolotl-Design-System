import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectAnilloDeFoco, expectObjetivoMinimo } from '../_pruebas/accesibilidad';
import { Boton } from './Boton';

const meta = preview.meta({
  component: Boton,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: { children: 'Enviar solicitud', onPress: fn() },
});

/* ---------- Variantes de Figma: una historia por valor de «Variante» ---------- */

export const Principal = meta.story({ args: { variante: 'principal' } });

export const Secundario = meta.story({ args: { variante: 'secundario' } });

export const Neutro = meta.story({ args: { variante: 'neutro', children: 'Cancelar' } });

export const ConIcono = meta.story({
  name: 'Con icono',
  // Mientras no exista la componente Icono en código, un SVG del glifo «send» de Material.
  args: {
    icono: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" />
      </svg>
    ),
  },
});

/* ---------- Estados de Figma ---------- */

export const Deshabilitado = meta.story({
  args: { isDisabled: true },
  play: async ({ canvas, args }) => {
    const boton = canvas.getByRole('button', { name: 'Enviar solicitud' });
    await expect(boton).toBeDisabled();
    await expect(args.onPress).not.toHaveBeenCalled();
  },
});

/* ---------- Teclado: una historia por fila del contrato (Boton.accesibilidad.ts) ---------- */

export const Foco = meta.story({
  play: async ({ canvas, userEvent }) => {
    const boton = canvas.getByRole('button', { name: 'Enviar solicitud' });
    await userEvent.tab();
    await expect(boton).toHaveFocus();
    await expect(boton).toHaveAttribute('data-focus-visible');
    // WCAG 2.4.7: el anillo se ve, con el ancho y la separación de los tokens.
    await expectAnilloDeFoco(boton);
  },
});

export const TecladoIntro = meta.story({
  name: 'Teclado: Intro',
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Enviar solicitud' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).toHaveBeenCalledTimes(1);
  },
});

export const TecladoEspacio = meta.story({
  name: 'Teclado: Espacio',
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Enviar solicitud' })).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(args.onPress).toHaveBeenCalledTimes(1);
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

const VARIANTES = ['principal', 'secundario', 'neutro'] as const;

function Matriz() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, max-content)', gap: 'var(--espacio-4)' }}>
      {VARIANTES.map((variante) => (
        <div key={variante} style={{ display: 'contents' }}>
          <Boton variante={variante}>Enviar solicitud</Boton>
          <Boton variante={variante} isDisabled>
            Enviar solicitud
          </Boton>
        </div>
      ))}
    </div>
  );
}

export const MatrizVariantes = meta.story({
  name: 'Matriz',
  render: () => <Matriz />,
  // WCAG 2.5.8: todas las variantes y estados miden al menos --objetivo-minimo.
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
