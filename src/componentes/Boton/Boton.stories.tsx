import { expect, fn } from 'storybook/test';
import { useLayoutEffect, useRef } from 'react';
import preview from '../../../.storybook/preview';
import { expectAnilloDeFoco, expectDecorativos, expectObjetivoMinimo } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { Icono } from '../Icono';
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

export const ConIconoIzquierdo = meta.story({
  name: 'Icono izquierdo',
  // Como en Figma: el Icono «heart» antes del texto.
  args: { iconoIzquierdo: <Icono nombre="heart" /> },
});

export const ConIconoDerecho = meta.story({
  name: 'Icono derecho',
  // Propiedad «Icono derecho» de Figma: el Icono después del texto.
  args: { children: 'Continuar', iconoDerecho: <Icono nombre="chevron-right" /> },
  play: async ({ canvas, canvasElement }) => {
    const boton = canvas.getByRole('button', { name: 'Continuar' });
    // El icono va después del texto y no cambia el nombre accesible.
    await expect(boton.lastElementChild).toHaveClass('boton-ds__icono--derecho');
    await expectDecorativos(canvasElement);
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

export const TecladoMayusTab = meta.story({
  name: 'Teclado: Mayús+Tab',
  // Un segundo botón detrás, para volver desde él hacia atrás.
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--espacio-4)' }}>
      <Boton {...args} />
      <Boton variante="neutro">Cancelar</Boton>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Cancelar' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('button', { name: 'Enviar solicitud' })).toHaveFocus();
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

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorFoco = meta.story({
  name: 'Lector: foco',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('button, Enviar solicitud');
  },
});

export const LectorConIcono = meta.story({
  name: 'Lector: con icono',
  args: { children: 'Conocerle', iconoIzquierdo: <Icono nombre="heart" />, iconoDerecho: <Icono nombre="chevron-right" /> },
  play: async ({ canvasElement, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('button, Conocerle');
    // Lo decorativo no se oye: ni como imagen en el lector ni fuera de un aria-hidden.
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
    await lector.expectAnuncio('button, Enviar solicitud, disabled');
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

const VARIANTES = ['principal', 'secundario', 'neutro'] as const;
const ESTADOS = ['normal', 'sobre', 'foco', 'deshabilitado'] as const;
type Estado = (typeof ESTADOS)[number];

/** Atributos que React Aria pone al pasar el ratón (Sobre) o al tener el foco de teclado (Foco). */
const ATRIBUTO_DEL_ESTADO = { sobre: 'data-hovered', foco: 'data-focus-visible' } as const;

/**
 * Pinta un Botón en un estado que no se puede forzar con props. Pone el mismo atributo que React Aria
 * pone con el ratón o el teclado, así que el CSS del Botón pinta el estado real y la API no cambia.
 * El play de la Matriz compara cada estado forzado con el estado real.
 */
function EstadoBoton({ variante, estado }: { variante: (typeof VARIANTES)[number]; estado: Estado }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const boton = ref.current?.querySelector('button');
    if (boton && (estado === 'sobre' || estado === 'foco')) {
      boton.setAttribute(ATRIBUTO_DEL_ESTADO[estado], 'true');
    }
  }, [estado]);
  return (
    <div ref={ref} style={{ display: 'contents' }}>
      <Boton variante={variante} isDisabled={estado === 'deshabilitado'}>
        Enviar solicitud
      </Boton>
    </div>
  );
}

// Cada fila se parte por su cuenta: en pantallas estrechas, sus estados siguen juntos, uno debajo de otro.
function Matriz() {
  return (
    <div style={{ display: 'grid', gap: 'var(--espacio-4)' }}>
      {VARIANTES.map((variante) => (
        <div key={variante} style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--espacio-4)' }}>
          {ESTADOS.map((estado) => (
            <EstadoBoton key={estado} variante={variante} estado={estado} />
          ))}
        </div>
      ))}
    </div>
  );
}

export const MatrizVariantes = meta.story({
  name: 'Matriz',
  render: () => <Matriz />,
  play: async ({ canvas, userEvent }) => {
    const botones = canvas.getAllByRole('button');
    // WCAG 2.5.8: todas las variantes y estados miden al menos --objetivo-minimo.
    await expectObjetivoMinimo(botones);
    for (const fila of VARIANTES.keys()) {
      const [normal, sobre, foco, deshabilitado] = botones.slice(fila * ESTADOS.length, (fila + 1) * ESTADOS.length);
      await expect(deshabilitado).toBeDisabled();
      await expect(sobre).toHaveAttribute('data-hovered');
      await expect(foco).toHaveAttribute('data-focus-visible');
      await expect(getComputedStyle(foco).outlineStyle).not.toBe('none');
      // El Sobre forzado tiene que pintarse igual que el Sobre real, con el ratón encima de lo normal.
      const reposo = getComputedStyle(normal).backgroundColor;
      await userEvent.hover(normal);
      const real = getComputedStyle(normal).backgroundColor;
      await expect(real, 'El Sobre real no cambia el fondo').not.toBe(reposo);
      await expect(getComputedStyle(sobre).backgroundColor, 'El Sobre forzado no se pinta como el real').toBe(real);
      await userEvent.unhover(normal);
    }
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
