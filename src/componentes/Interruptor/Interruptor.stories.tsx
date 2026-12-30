import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectAnilloDeFoco, expectDecorativos, expectObjetivoMinimo } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { Boton } from '../Boton';
import { Interruptor } from './Interruptor';

const meta = preview.meta({
  component: Interruptor,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: { children: 'Modo oscuro', onChange: fn() },
});

/* ---------- Variantes de Figma: Valor Apagado y Encendido, Con icono y Deshabilitado ---------- */

export const Apagado = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('switch', { name: 'Modo oscuro' })).not.toBeChecked();
  },
});

export const Encendido = meta.story({
  args: { defaultSelected: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('switch', { name: 'Modo oscuro' })).toBeChecked();
  },
});

export const ConIcono = meta.story({
  name: 'Con icono',
  args: { icono: 'moon' },
});

export const Deshabilitado = meta.story({
  args: { isDisabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('switch', { name: 'Modo oscuro' })).toBeDisabled();
  },
});

/* ---------- Teclado: una historia por fila del contrato ---------- */

export const Foco = meta.story({
  // Tab: lleva el foco al interruptor. Anillo alrededor del riel (WCAG 2.4.7).
  play: async ({ canvas, canvasElement, userEvent }) => {
    const interruptor = canvas.getByRole('switch', { name: 'Modo oscuro' });
    await userEvent.tab();
    await expect(interruptor).toHaveFocus();
    await expectAnilloDeFoco(canvasElement.querySelector('.interruptor-ds__riel') as Element, interruptor);
  },
});

export const TecladoMayusTab = meta.story({
  name: 'Teclado: Mayús+Tab',
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'start', gap: 'var(--espacio-4)' }}>
      <Interruptor {...args} />
      <Boton variante="neutro">Cerrar</Boton>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Cerrar' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('switch', { name: 'Modo oscuro' })).toHaveFocus();
  },
});

export const TecladoEspacio = meta.story({
  name: 'Teclado: Espacio',
  play: async ({ canvas, userEvent, args }) => {
    const interruptor = canvas.getByRole('switch', { name: 'Modo oscuro' });
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await expect(interruptor).toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard(' ');
    await expect(interruptor).not.toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(false);
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorFoco = meta.story({
  name: 'Lector: foco',
  args: { icono: 'moon' },
  play: async ({ canvasElement, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('switch, Modo oscuro, not checked');
    // El icono, el riel y el pomo no se oyen.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

export const LectorEncendido = meta.story({
  name: 'Lector: encendido',
  args: { defaultSelected: true },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('switch, Modo oscuro, checked');
  },
});

export const LectorDeshabilitado = meta.story({
  name: 'Lector: deshabilitado',
  args: { isDisabled: true },
  play: async () => {
    const lector = await iniciarLector();
    await lector.leerSiguiente();
    await lector.expectAnuncio('switch, Modo oscuro, not checked, disabled');
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

// Cada fila se parte por su cuenta: en pantallas estrechas, sus estados siguen juntos, uno debajo de otro.
function Matriz() {
  return (
    <div style={{ display: 'grid', gap: 'var(--espacio-4)' }}>
      {[false, true].map((encendido) => (
        <div key={String(encendido)} style={{ display: 'flex', flexWrap: 'wrap', columnGap: 'var(--espacio-7)', rowGap: 'var(--espacio-4)' }}>
          <Interruptor defaultSelected={encendido}>Modo oscuro</Interruptor>
          <Interruptor defaultSelected={encendido} icono="moon">
            Modo oscuro
          </Interruptor>
          <Interruptor defaultSelected={encendido} isDisabled>
            Modo oscuro
          </Interruptor>
        </div>
      ))}
    </div>
  );
}

export const MatrizVariantes = meta.story({
  name: 'Matriz',
  render: () => <Matriz />,
  // WCAG 2.5.8: cada fila mide al menos --objetivo-minimo.
  play: async ({ canvasElement }) => {
    await expectObjetivoMinimo([...canvasElement.querySelectorAll('.interruptor-ds')]);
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
