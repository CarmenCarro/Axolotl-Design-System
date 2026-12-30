import { RouterProvider } from 'react-aria-components';
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectAnilloDeFoco, expectDecorativos } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { Boton } from '../Boton';
import { Enlace } from './Enlace';

const meta = preview.meta({
  component: Enlace,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  // Un destino dentro de la propia historia: así ninguna prueba sale de Storybook.
  args: { href: '#portal-de-transparencia', children: 'Lee qué debes tener listo antes de adoptar', onPress: fn() },
});

/* ---------- Variantes de Figma: Tono y Tipo ---------- */

export const PorDefecto = meta.story({ name: 'Por defecto', args: { tono: 'por-defecto' } });

export const SobreMarca = meta.story({ name: 'Sobre marca', args: { tono: 'sobre-marca' } });

export const Externo = meta.story({
  args: { externo: true, href: 'https://www.transparencia.gob.es' },
  // Externo: otra pestaña, sin acceso a esta ventana, y avisado en el nombre accesible.
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: 'Lee qué debes tener listo antes de adoptar (se abre en otra pestaña)' });
    await expect(enlace).toHaveAttribute('target', '_blank');
    await expect(enlace).toHaveAttribute('rel', 'noopener noreferrer');
  },
});

/* ---------- Teclado: una historia por fila del contrato ---------- */

export const Foco = meta.story({
  // Tab: lleva el foco al enlace. Anillo de --foco-ancho separado --foco-separacion (WCAG 2.4.7).
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const enlace = canvas.getByRole('link', { name: 'Lee qué debes tener listo antes de adoptar' });
    await expect(enlace).toHaveFocus();
    await expectAnilloDeFoco(enlace);
  },
});

export const TecladoMayusTab = meta.story({
  name: 'Teclado: Mayús+Tab',
  // Un botón detrás, para volver desde él hacia atrás.
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'end', gap: 'var(--espacio-4)' }}>
      <Enlace {...args} />
      <Boton variante="neutro">Siguiente</Boton>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Siguiente' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('link', { name: 'Lee qué debes tener listo antes de adoptar' })).toHaveFocus();
  },
});

// Navegación espía: Intro sigue el enlace sin sacar la prueba de Storybook.
const navegar = fn();

export const TecladoIntro = meta.story({
  name: 'Teclado: Intro',
  decorators: [
    (Story) => (
      <RouterProvider navigate={navegar}>
        <Story />
      </RouterProvider>
    ),
  ],
  beforeEach: () => navegar.mockClear(),
  // Intro: sigue el enlace hasta su destino.
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Lee qué debes tener listo antes de adoptar' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await expect(navegar).toHaveBeenCalledWith('#portal-de-transparencia', undefined);
  },
});

export const MenuContextual = meta.story({
  name: 'Teclado: Mayúsculas + F10',
  // Mayúsculas + F10: el menú contextual lo da el navegador porque es un <a href> nativo.
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const enlace = canvas.getByRole('link', { name: 'Lee qué debes tener listo antes de adoptar' });
    await userEvent.keyboard('{Shift>}{F10}{/Shift}');
    await expect(enlace.tagName).toBe('A');
    await expect(enlace).toHaveAttribute('href', '#portal-de-transparencia');
    await expect(enlace).toHaveFocus();
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorFoco = meta.story({
  name: 'Lector: foco',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('link, Lee qué debes tener listo antes de adoptar');
  },
});

export const LectorExterno = meta.story({
  name: 'Lector: externo',
  args: { externo: true, href: 'https://www.transparencia.gob.es' },
  play: async ({ canvasElement, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('link, Lee qué debes tener listo antes de adoptar (se abre en otra pestaña)');
    // Lo decorativo no se oye: ni como imagen en el lector ni fuera de un aria-hidden.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

const TONOS = ['por-defecto', 'sobre-marca'] as const;

// Cada fila se parte por su cuenta: en pantallas estrechas, sus estados siguen juntos, uno debajo de otro.
function Matriz() {
  return (
    <div style={{ display: 'grid', gap: 'var(--espacio-4)' }}>
      {TONOS.map((tono) => (
        <div key={tono} style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--espacio-4)' }}>
          <Enlace tono={tono} href="#portal-de-transparencia">
            Lee qué debes tener listo antes de adoptar
          </Enlace>
          <Enlace tono={tono} href="https://www.transparencia.gob.es" externo>
            Lee qué debes tener listo antes de adoptar
          </Enlace>
        </div>
      ))}
    </div>
  );
}

// Sin expectObjetivoMinimo: desviación aprobada en el contrato (enlace en línea, WCAG 2.5.8).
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
