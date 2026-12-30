import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectAnilloDeFoco, expectDecorativos, expectObjetivoMinimo } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { Boton } from '../Boton';
import { Casilla } from './Casilla';

const TEXTO = 'He leído el aviso de privacidad.';

const meta = preview.meta({
  component: Casilla,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: { children: TEXTO, onChange: fn() },
});

/* ---------- Variantes de Figma: Marcado No y Sí, y Deshabilitado ---------- */

export const Normal = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: TEXTO })).not.toBeChecked();
  },
});

export const Marcado = meta.story({
  args: { defaultSelected: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: TEXTO })).toBeChecked();
  },
});

export const Deshabilitado = meta.story({
  args: { isDisabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: TEXTO })).toBeDisabled();
  },
});

/* ---------- Teclado: una historia por fila del contrato ---------- */

export const Foco = meta.story({
  // Tab: lleva el foco a la casilla. Anillo en el control (WCAG 2.4.7).
  play: async ({ canvas, canvasElement, userEvent }) => {
    const casilla = canvas.getByRole('checkbox', { name: TEXTO });
    await userEvent.tab();
    await expect(casilla).toHaveFocus();
    await expectAnilloDeFoco(canvasElement.querySelector('.casilla-ds__control') as Element, casilla);
  },
});

export const TecladoMayusTab = meta.story({
  name: 'Teclado: Mayús+Tab',
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'start', gap: 'var(--espacio-4)' }}>
      <Casilla {...args} />
      <Boton>Enviar solicitud</Boton>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Enviar solicitud' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('checkbox', { name: TEXTO })).toHaveFocus();
  },
});

export const TecladoEspacio = meta.story({
  name: 'Teclado: Espacio',
  play: async ({ canvas, userEvent, args }) => {
    const casilla = canvas.getByRole('checkbox', { name: TEXTO });
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await expect(casilla).toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard(' ');
    await expect(casilla).not.toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(false);
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorFoco = meta.story({
  name: 'Lector: foco',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('checkbox, He leído el aviso de privacidad., not checked');
  },
});

export const LectorMarcado = meta.story({
  name: 'Lector: marcada',
  args: { defaultSelected: true },
  play: async ({ canvasElement, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('checkbox, He leído el aviso de privacidad., checked');
    // La marca no se oye: ni como imagen en el lector ni fuera de un aria-hidden.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

export const LectorDeshabilitado = meta.story({
  name: 'Lector: deshabilitado',
  args: { isDisabled: true },
  play: async () => {
    const lector = await iniciarLector();
    await lector.leerSiguiente();
    await lector.expectAnuncio('checkbox, He leído el aviso de privacidad., not checked, disabled');
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

// Cada fila se parte por su cuenta: en pantallas estrechas, sus estados siguen juntos, uno debajo de otro.
function Matriz() {
  return (
    <div style={{ display: 'grid' }}>
      {[false, true].map((marcada) => (
        <div key={String(marcada)} style={{ display: 'flex', flexWrap: 'wrap', columnGap: 'var(--espacio-7)' }}>
          <Casilla defaultSelected={marcada}>{TEXTO}</Casilla>
          <Casilla defaultSelected={marcada} isDisabled>
            {TEXTO}
          </Casilla>
        </div>
      ))}
    </div>
  );
}

export const MatrizVariantes = meta.story({
  name: 'Matriz',
  render: () => <Matriz />,
  // WCAG 2.5.8: cada fila (control y texto) mide al menos --objetivo-minimo.
  play: async ({ canvasElement }) => {
    await expectObjetivoMinimo([...canvasElement.querySelectorAll('.casilla-ds')]);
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
