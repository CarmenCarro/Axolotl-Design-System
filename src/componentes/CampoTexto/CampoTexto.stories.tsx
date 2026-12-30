import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectAnilloDeFoco, expectDecorativos, expectObjetivoMinimo } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { Boton } from '../Boton';
import { CampoTexto } from './CampoTexto';

const meta = preview.meta({
  component: CampoTexto,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: {
    etiqueta: 'Nombre',
    ayuda: 'Como aparece en tu identificación.',
    defaultValue: 'Francisco',
    onChange: fn(),
  },
});

/* ---------- Estados de Figma ---------- */

export const Normal = meta.story({});

export const ErrorCampo = meta.story({
  name: 'Error',
  args: { defaultValue: '', error: 'Escribe tu nombre.' },
  // El error se une al campo (aria-describedby, tras la ayuda) y lo marca como no válido.
  play: async ({ canvas }) => {
    const campo = canvas.getByRole('textbox', { name: 'Nombre' });
    await expect(campo).toHaveAttribute('aria-invalid', 'true');
    await expect(campo).toHaveAccessibleDescription('Como aparece en tu identificación. Escribe tu nombre.');
  },
});

export const Deshabilitado = meta.story({
  args: { isDisabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Nombre' })).toBeDisabled();
  },
});

export const SoloLectura = meta.story({
  name: 'Solo lectura',
  args: { isReadOnly: true },
  // Se puede enfocar y leer, pero no cambiar.
  play: async ({ canvas, userEvent, args }) => {
    const campo = canvas.getByRole('textbox', { name: 'Nombre' });
    await expect(campo).toHaveAttribute('readonly');
    await userEvent.tab();
    await expect(campo).toHaveFocus();
    await userEvent.keyboard('X');
    await expect(campo).toHaveValue('Francisco');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
});

/* ---------- Propiedades booleanas de Figma ---------- */

export const Opcional = meta.story({
  args: { etiqueta: 'Segundo apellido', ayuda: undefined, defaultValue: '', opcional: true },
  // «(opcional)» forma parte del nombre accesible.
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Segundo apellido (opcional)' })).toBeInTheDocument();
  },
});

export const ConIcono = meta.story({
  name: 'Con icono',
  args: { etiqueta: 'Buscar por nombre', ayuda: undefined, defaultValue: '', icono: true },
});

/* ---------- Teclado: una historia por fila del contrato ---------- */

export const Foco = meta.story({
  // Tab: lleva el foco al campo y, otra vez, lo saca. Anillo en la caja (WCAG 2.4.7).
  play: async ({ canvas, canvasElement, userEvent }) => {
    const campo = canvas.getByRole('textbox', { name: 'Nombre' });
    await userEvent.tab();
    await expect(campo).toHaveFocus();
    await expectAnilloDeFoco(canvasElement.querySelector('.campo-texto-ds__caja') as Element);
    await userEvent.tab();
    await expect(campo).not.toHaveFocus();
  },
});

export const TecladoMayusTab = meta.story({
  name: 'Teclado: Mayús+Tab',
  // Un botón detrás, para volver desde él hacia atrás.
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'end', gap: 'var(--espacio-4)' }}>
      <CampoTexto {...args} />
      <Boton variante="neutro">Siguiente</Boton>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Siguiente' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('textbox', { name: 'Nombre' })).toHaveFocus();
  },
});

export const TecladoEscribir = meta.story({
  name: 'Teclado: Escribir',
  args: { defaultValue: '' },
  // Escribir: edita el valor.
  play: async ({ canvas, userEvent, args }) => {
    const campo = canvas.getByRole('textbox', { name: 'Nombre' });
    await userEvent.tab();
    await userEvent.keyboard('Rosa');
    await expect(campo).toHaveValue('Rosa');
    await expect(args.onChange).toHaveBeenLastCalledWith('Rosa');
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorFoco = meta.story({
  name: 'Lector: foco',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('textbox, Nombre, Francisco, Como aparece en tu identificación.');
  },
});

export const LectorError = meta.story({
  name: 'Lector: error',
  args: { defaultValue: '', error: 'Escribe tu nombre.' },
  play: async ({ canvasElement, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('textbox, Nombre, Como aparece en tu identificación. Escribe tu nombre., invalid');
    // Lo decorativo no se oye: ni como imagen en el lector ni fuera de un aria-hidden.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

export const LectorSoloLectura = meta.story({
  name: 'Lector: solo lectura',
  args: { isReadOnly: true },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('textbox, Nombre, Francisco, Como aparece en tu identificación., read only');
  },
});

export const LectorOpcional = meta.story({
  name: 'Lector: opcional',
  args: { etiqueta: 'Segundo apellido', ayuda: undefined, defaultValue: '', opcional: true },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('textbox, Segundo apellido (opcional)');
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

function Matriz() {
  const comun = { etiqueta: 'Nombre', ayuda: 'Como aparece en tu identificación.', defaultValue: 'Francisco' };
  return (
    <div
      style={{
        display: 'grid',
        // Tres columnas como mucho; en pantallas estrechas, uno debajo de otro.
        gridTemplateColumns:
          'repeat(auto-fit, minmax(min(100%, max(calc(var(--espacio-8) * 3), calc((100% - var(--espacio-5) * 2) / 3))), 1fr))',
        gap: 'var(--espacio-5)',
      }}
    >
      <CampoTexto {...comun} />
      <CampoTexto {...comun} error="Escribe tu nombre." />
      <CampoTexto {...comun} etiqueta="Buscar por nombre" ayuda={undefined} defaultValue="" icono />
      <CampoTexto {...comun} isDisabled />
      <CampoTexto {...comun} isReadOnly />
      <CampoTexto {...comun} etiqueta="Segundo apellido" ayuda={undefined} defaultValue="" opcional />
    </div>
  );
}

export const MatrizVariantes = meta.story({
  name: 'Matriz',
  render: () => <Matriz />,
  // WCAG 2.5.8: todas las cajas miden al menos --objetivo-minimo.
  play: async ({ canvasElement }) => {
    await expectObjetivoMinimo([...canvasElement.querySelectorAll('.campo-texto-ds__caja')]);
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
