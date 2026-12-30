import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectAnilloDeFoco, expectDecorativos, expectObjetivoMinimo } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { Boton } from '../Boton';
import { GaleriaFotos, type FotoEjemplar } from './GaleriaFotos';
import foto1 from './ejemplos/cejitas-1.jpg';
import foto2 from './ejemplos/cejitas-2.jpg';
import foto3 from './ejemplos/cejitas-3.jpg';
import foto4 from './ejemplos/cejitas-4.jpg';

const FOTOS: FotoEjemplar[] = [
  { src: foto1, alt: 'Cejitas, perro chico de pelo largo gris y café' },
  { src: foto2, alt: 'Cejitas sentado, con un pañuelo verde, mirando a la cámara' },
  { src: foto3, alt: 'Cejitas tumbado, con un pañuelo verde' },
  { src: foto4, alt: 'Cejitas en el jardín, mirando a un lado' },
];

const meta = preview.meta({
  component: GaleriaFotos,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: { nombre: 'Cejitas', fotos: FOTOS, onSelectionChange: fn() },
  // Del ancho del maestro, menos en las matrices, que ponen varias galerías (parámetro `anchoCompleto`).
  decorators: [
    (Story, { parameters }) => (
      <div style={{ maxInlineSize: parameters.anchoCompleto ? 'none' : 'calc(var(--ancho-tarjeta) * 1.5)' }}>{Story()}</div>
    ),
  ],
});

const miniatura = (canvas: { getByRole: (r: string, o: object) => HTMLElement }, n: number) =>
  canvas.getByRole('button', { name: `Foto ${n} de 4 de Cejitas` });

/* ---------- Variantes de Figma: Contenido Con fotos y Sin fotos ---------- */

export const ConFotos = meta.story({
  name: 'Con fotos',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('toolbar', { name: 'Fotos de Cejitas' })).toBeInTheDocument();
    await expect(miniatura(canvas, 1)).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('img', { name: FOTOS[0].alt })).toBeInTheDocument();
  },
});

export const Vacio = meta.story({
  name: 'Vacío',
  args: { fotos: [] },
  // Sin fotos no hay grupo ni botones: se lee como texto normal.
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Cejitas aún no tiene fotos')).toBeInTheDocument();
    await expect(canvas.queryByRole('toolbar')).toBeNull();
    await expect(canvas.queryByRole('button')).toBeNull();
  },
});

/* ---------- Teclado: una historia por fila del contrato ---------- */

export const Foco = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(miniatura(canvas, 1)).toHaveFocus();
    await expectAnilloDeFoco(miniatura(canvas, 1));
  },
});

export const TecladoTab = meta.story({
  name: 'Teclado: Tab',
  args: { seleccionada: 2 },
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'start', gap: 'var(--espacio-4)' }}>
      <GaleriaFotos {...args} />
      <Boton>Conocerle</Boton>
    </div>
  ),
  // Tab entra por la miniatura seleccionada; otro Tab sale del grupo.
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(miniatura(canvas, 3)).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Conocerle' })).toHaveFocus();
  },
});

export const TecladoMayusTab = meta.story({
  name: 'Teclado: Mayús+Tab',
  args: { seleccionada: 2 },
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'start', gap: 'var(--espacio-4)' }}>
      <GaleriaFotos {...args} />
      <Boton>Conocerle</Boton>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    await expect(miniatura(canvas, 3)).toHaveFocus();
  },
});

export const TecladoFlechas = meta.story({
  name: 'Teclado: Flechas',
  // Las flechas mueven el foco entre miniaturas, sin cambiar la foto grande.
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect(miniatura(canvas, 2)).toHaveFocus();
    await expect(miniatura(canvas, 1)).toHaveAttribute('aria-pressed', 'true');
    await expect(args.onSelectionChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(miniatura(canvas, 1)).toHaveFocus();
  },
});

export const TecladoIntro = meta.story({
  name: 'Teclado: Intro o Espacio',
  // Intro o Espacio enseñan en grande la miniatura con foco.
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Enter}');
    await expect(miniatura(canvas, 2)).toHaveAttribute('aria-pressed', 'true');
    await expect(miniatura(canvas, 1)).toHaveAttribute('aria-pressed', 'false');
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(1);
    await expect(canvas.getByRole('img', { name: FOTOS[1].alt })).toBeInTheDocument();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard(' ');
    await expect(miniatura(canvas, 3)).toHaveAttribute('aria-pressed', 'true');
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorFoco = meta.story({
  name: 'Lector: foco',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('button, Foto 1 de 4 de Cejitas, pressed');
  },
});

export const LectorFlechas = meta.story({
  name: 'Lector: flechas',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Flecha derecha', () => userEvent.keyboard('{ArrowRight}'));
    await lector.expectAnuncio('button, Foto 2 de 4 de Cejitas, not pressed');
  },
});

export const LectorVacio = meta.story({
  name: 'Lector: vacío',
  args: { fotos: [] },
  play: async ({ canvasElement }) => {
    const lector = await iniciarLector();
    await lector.leerSiguiente();
    await lector.leerSiguiente();
    await lector.expectAnuncio('Cejitas aún no tiene fotos');
    // La huella no se oye: ni como imagen en el lector ni fuera de un aria-hidden.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

function Matriz() {
  return (
    <div
      style={{
        display: 'grid',
        // Dos columnas del ancho del maestro si caben; en pantallas estrechas, una debajo de otra.
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, var(--ancho-tarjeta)), calc(var(--ancho-tarjeta) * 1.5)))',
        alignItems: 'start',
        gap: 'var(--espacio-6)',
      }}
    >
      <GaleriaFotos nombre="Cejitas" fotos={FOTOS} />
      <GaleriaFotos nombre="Cejitas" fotos={[]} />
    </div>
  );
}

export const MatrizVariantes = meta.story({
  name: 'Matriz',
  parameters: { anchoCompleto: true },
  render: () => <Matriz />,
  // WCAG 2.5.8: las miniaturas miden al menos --objetivo-minimo.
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
  parameters: { anchoCompleto: true },
  render: () => <Matriz />,
});
