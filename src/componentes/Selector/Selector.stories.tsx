import { expect, fn, screen, waitFor } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectAnilloDeFoco, expectAnilloInterior, expectDecorativos, expectObjetivoMinimo } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { ListBox, ListBoxItem } from 'react-aria-components';
import { Boton } from '../Boton';
import { Icono } from '../Icono';
import { Selector } from './Selector';

const TAMANOS = ['Todos', 'Chico', 'Mediano', 'Grande'];
const ALCALDIAS = [
  'Álvaro Obregón', 'Azcapotzalco', 'Benito Juárez', 'Coyoacán', 'Cuajimalpa', 'Cuauhtémoc', 'Gustavo A. Madero', 'Iztacalco',
  'Iztapalapa', 'Magdalena Contreras', 'Miguel Hidalgo', 'Milpa Alta', 'Tláhuac', 'Tlalpan', 'Venustiano Carranza', 'Xochimilco',
];

const meta = preview.meta({
  component: Selector,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: { etiqueta: 'Tamaño', opciones: TAMANOS, defaultValue: 'Todos', onChange: fn() },
});

/** La lista se abre en un popover fuera del lienzo: se busca en toda la página. */
const lista = () => screen.findByRole('listbox');
const opcion = (nombre: string) => screen.getByRole('option', { name: nombre });

/* ---------- Estados de Figma ---------- */

export const Normal = meta.story({});

export const ErrorSelector = meta.story({
  name: 'Error',
  args: { etiqueta: 'Alcaldía', opciones: ALCALDIAS, defaultValue: undefined, error: 'Elige una alcaldía.' },
  play: async ({ canvas }) => {
    const boton = canvas.getByRole('button', { name: /Alcaldía/ });
    await expect(boton).toHaveAccessibleDescription('Elige una alcaldía.');
  },
});

export const Deshabilitado = meta.story({
  args: { isDisabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /Tamaño/ })).toBeDisabled();
  },
});

export const Abierto = meta.story({
  args: { defaultOpen: true },
  parameters: { docs: { story: { height: 'calc(var(--objetivo-minimo) * 6)' } } },
  // Opciones de 44 px; la elegida lleva aria-selected.
  play: async () => {
    await lista();
    await expect(opcion('Todos')).toHaveAttribute('aria-selected', 'true');
    await expectObjetivoMinimo(screen.getAllByRole('option'));
  },
});

/* ---------- Teclado: una historia por fila del contrato ---------- */

export const Foco = meta.story({
  // Tab: lleva el foco al botón. Anillo de --foco-ancho separado --foco-separacion (WCAG 2.4.7).
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const boton = canvas.getByRole('button', { name: /Tamaño/ });
    await expect(boton).toHaveFocus();
    await expectAnilloDeFoco(boton);
  },
});

export const TecladoMayusTab = meta.story({
  name: 'Teclado: Mayús+Tab',
  // Un botón detrás, para volver desde él hacia atrás.
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'end', gap: 'var(--espacio-4)' }}>
      <Selector {...args} />
      <Boton variante="neutro">Siguiente</Boton>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Siguiente' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('button', { name: /Tamaño/ })).toHaveFocus();
  },
});

export const TecladoAbrir = meta.story({
  name: 'Teclado: abrir',
  // Intro, Espacio, Flecha abajo o Flecha arriba: abre la lista con el foco en la opción elegida.
  play: async ({ canvas, userEvent }) => {
    const boton = canvas.getByRole('button', { name: /Tamaño/ });
    for (const tecla of ['{Enter}', ' ', '{ArrowDown}', '{ArrowUp}']) {
      boton.focus();
      await userEvent.keyboard(tecla);
      await lista();
      await waitFor(() => expect(opcion('Todos')).toHaveFocus());
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(boton).toHaveFocus());
    }
  },
});

export const TecladoFlechas = meta.story({
  name: 'Teclado: flechas',
  // Flecha abajo o Flecha arriba: recorre las opciones. El foco se ve en todas, también en la elegida (WCAG 2.4.7).
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: /Tamaño/ }).focus();
    await userEvent.keyboard('{Enter}');
    await lista();
    await waitFor(() => expect(opcion('Todos')).toHaveFocus());
    await expectAnilloInterior(opcion('Todos'));
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(opcion('Chico')).toHaveFocus());
    await expectAnilloInterior(opcion('Chico'));
    await expect(getComputedStyle(opcion('Todos')).outlineStyle, 'La opción sin foco conserva el anillo').toBe('none');
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() => expect(opcion('Todos')).toHaveFocus());
    await expectAnilloInterior(opcion('Todos'));
  },
});

export const TecladoInicioFin = meta.story({
  name: 'Teclado: Inicio y Fin',
  // Inicio o Fin: primera o última opción.
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: /Tamaño/ }).focus();
    await userEvent.keyboard('{Enter}');
    await lista();
    await userEvent.keyboard('{End}');
    await waitFor(() => expect(opcion('Grande')).toHaveFocus());
    await userEvent.keyboard('{Home}');
    await waitFor(() => expect(opcion('Todos')).toHaveFocus());
  },
});

export const TecladoPaginas = meta.story({
  name: 'Teclado: RePág y AvPág',
  args: { etiqueta: 'Alcaldía', opciones: ALCALDIAS, defaultValue: 'Álvaro Obregón' },
  // RePág o AvPág: salta una página de opciones.
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: /Alcaldía/ }).focus();
    await userEvent.keyboard('{Enter}');
    await lista();
    await userEvent.keyboard('{PageDown}');
    await waitFor(() => expect(opcion('Álvaro Obregón')).not.toHaveFocus());
    await expect(screen.getAllByRole('option').indexOf(document.activeElement as HTMLElement)).toBeGreaterThan(1);
    await userEvent.keyboard('{PageUp}');
    await waitFor(() => expect(opcion('Álvaro Obregón')).toHaveFocus());
  },
});

export const TecladoEscribir = meta.story({
  name: 'Teclado: escribir',
  // Escribir: va a la opción por sus letras; con la lista cerrada, la elige sin abrirla.
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: /Tamaño/ });
    boton.focus();
    await userEvent.keyboard('g');
    await waitFor(() => expect(boton).toHaveTextContent('Grande'));
    await expect(args.onChange).toHaveBeenLastCalledWith('Grande');
    await userEvent.keyboard('{Enter}');
    await lista();
    await userEvent.keyboard('m');
    await waitFor(() => expect(opcion('Mediano')).toHaveFocus());
  },
});

export const TecladoElegir = meta.story({
  name: 'Teclado: elegir',
  // Intro o Espacio con la lista abierta: elige y cierra; el foco vuelve al botón.
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: /Tamaño/ });
    boton.focus();
    await userEvent.keyboard('{Enter}');
    await lista();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(boton).toHaveFocus());
    await expect(boton).toHaveTextContent('Chico');
    await userEvent.keyboard('{Enter}');
    await lista();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard(' ');
    await waitFor(() => expect(boton).toHaveTextContent('Mediano'));
    await expect(args.onChange).toHaveBeenLastCalledWith('Mediano');
  },
});

export const TecladoEscape = meta.story({
  name: 'Teclado: Esc',
  // Esc: cierra sin cambiar; el foco vuelve al botón.
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: /Tamaño/ });
    boton.focus();
    await userEvent.keyboard('{Enter}');
    await lista();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(boton).toHaveFocus());
    await expect(boton).toHaveTextContent('Todos');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorFoco = meta.story({
  name: 'Lector: foco',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('button, Todos Tamaño, not expanded, has popup listbox');
  },
});

export const LectorError = meta.story({
  name: 'Lector: error',
  args: { etiqueta: 'Alcaldía', opciones: ALCALDIAS, defaultValue: undefined, error: 'Elige una alcaldía.' },
  play: async ({ canvasElement, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('button, Selecciona una opción Alcaldía, Elige una alcaldía., not expanded, has popup listbox');
    // Lo decorativo no se oye: ni como imagen en el lector ni fuera de un aria-hidden.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

export const LectorElegir = meta.story({
  name: 'Lector: abrir, recorrer y elegir',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Intro', async () => {
      await userEvent.keyboard('{Enter}');
      await lista();
    });
    await lector.expectAnuncio('option, Todos, selected, position 1, set size 4');
    await lector.paso('Flecha abajo', () => userEvent.keyboard('{ArrowDown}'));
    await lector.expectAnuncio('option, Chico, not selected, position 2, set size 4');
    await lector.paso('Intro', () => userEvent.keyboard('{Enter}'));
    await lector.expectAnuncio('button, Chico Tamaño, not expanded, has popup listbox');
  },
});

export const LectorEscape = meta.story({
  name: 'Lector: Esc',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Intro', async () => {
      await userEvent.keyboard('{Enter}');
      await lista();
    });
    await lector.paso('Esc', () => userEvent.keyboard('{Escape}'));
    await lector.expectAnuncio('button, Todos Tamaño, not expanded, has popup listbox');
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

/** Abierto sin popover: la lista estática, con los mismos estilos, para que la Matriz no bloquee la página. */
function SelectorAbierto() {
  return (
    <div>
      <Selector etiqueta="Edad" opciones={TAMANOS} defaultValue="Todos" />
      <div className="selector-ds__lista" style={{ inlineSize: '100%' }}>
        <ListBox aria-label="Edad" className="selector-ds__opciones" selectionMode="single" defaultSelectedKeys={['Todos']}>
          {TAMANOS.map((opcion) => (
            <ListBoxItem key={opcion} id={opcion} className="selector-ds__opcion">
              {({ isSelected }) => (
                <>
                  <span className={isSelected ? 'cuerpo-fuerte' : 'cuerpo-base'}>{opcion}</span>
                  {isSelected && <Icono nombre="check" />}
                </>
              )}
            </ListBoxItem>
          ))}
        </ListBox>
      </div>
    </div>
  );
}

function Matriz() {
  return (
    <div
      style={{
        display: 'grid',
        // Cuatro columnas si caben; en pantallas estrechas, uno debajo de otro.
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, calc(var(--espacio-8) * 3)), 1fr))',
        alignItems: 'start',
        gap: 'var(--espacio-5)',
      }}
    >
      <Selector etiqueta="Tamaño" opciones={TAMANOS} defaultValue="Todos" />
      <Selector etiqueta="Alcaldía" opciones={ALCALDIAS} error="Elige una alcaldía." />
      <Selector etiqueta="Tamaño" opciones={TAMANOS} defaultValue="Todos" isDisabled />
      <SelectorAbierto />
    </div>
  );
}

export const MatrizVariantes = meta.story({
  name: 'Matriz',
  render: () => <Matriz />,
  // WCAG 2.5.8: todos los botones miden al menos --objetivo-minimo.
  play: async ({ canvas }) => {
    await expectObjetivoMinimo(canvas.getAllByRole('button'));
  },
});

export const FocoOpcionOscuro = meta.story({
  name: 'Foco en la opción elegida, en oscuro',
  globals: { theme: 'oscuro' },
  tags: ['!dev'],
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: /Tamaño/ }).focus();
    await userEvent.keyboard('{Enter}');
    await lista();
    await waitFor(() => expect(opcion('Todos')).toHaveFocus());
    await expectAnilloInterior(opcion('Todos'));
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
