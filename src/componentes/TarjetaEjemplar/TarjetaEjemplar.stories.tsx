import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectAnilloDeFoco, expectDecorativos, expectObjetivoMinimo } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { TarjetaEjemplar, type TarjetaEjemplarProps } from './TarjetaEjemplar';
import blanca from './ejemplos/blanca.jpg';
import cejitas from './ejemplos/cejitas.jpg';

const CARACTERISTICAS: TarjetaEjemplarProps['caracteristicas'] = [
  { icono: 'venus', texto: 'Hembra' },
  { icono: 'ruler', texto: 'Grande' },
  { icono: 'cake', texto: 'Adulta' },
  { icono: 'battery', texto: 'Energía media' },
];

const BLANCA: TarjetaEjemplarProps = {
  nombre: 'Blanca',
  foto: { src: blanca, alt: 'Blanca, perra blanca con orejas café' },
  estado: 'buscando',
  convive: 'niños, gatos y perros',
  caracteristicas: CARACTERISTICAS,
  href: '#blanca',
};

const CEJITAS: TarjetaEjemplarProps = {
  nombre: 'Cejitas',
  foto: { src: cejitas, alt: 'Cejitas, perra de pelo largo gris y café, con la lengua fuera' },
  estado: 'en-proceso',
  convive: 'niños, gatos y perros',
  caracteristicas: CARACTERISTICAS,
  href: '#cejitas',
};

const meta = preview.meta({
  component: TarjetaEjemplar,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: BLANCA,
  // Del ancho de una tarjeta en la galería.
  decorators: [(Story) => <div style={{ maxInlineSize: 'var(--ancho-tarjeta)' }}>{Story()}</div>],
});

/* ---------- Los ejemplos de la Ficha (la tarjeta no tiene variantes) ---------- */

export const Blanca = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('article', { name: 'Blanca' })).toBeInTheDocument();
    await expect(canvas.getByRole('heading', { level: 3, name: 'Blanca' })).toBeInTheDocument();
    await expect(canvas.getByRole('img', { name: 'Blanca, perra blanca con orejas café' })).toBeInTheDocument();
    await expect(canvas.getByRole('list', { name: 'Características' })).toBeInTheDocument();
  },
});

export const Cejitas = meta.story({ args: CEJITAS });

/** La galería: las tarjetas van en una lista. */
function Galeria() {
  return (
    <ul
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(var(--ancho-tarjeta), 1fr))',
        gap: 'var(--espacio-5)',
        margin: 0,
        padding: 0,
        listStyle: 'none',
      }}
    >
      <li>
        <TarjetaEjemplar {...BLANCA} />
      </li>
      <li>
        <TarjetaEjemplar {...CEJITAS} />
      </li>
    </ul>
  );
}

/* ---------- Teclado: una historia por fila del contrato ---------- */

export const Foco = meta.story({
  // Tab llega a «Conocer a…». Anillo del Botón Neutro (WCAG 2.4.7).
  play: async ({ canvas, userEvent }) => {
    const accion = canvas.getByRole('link', { name: 'Conocer a Blanca' });
    await userEvent.tab();
    await expect(accion).toHaveFocus();
    await expectAnilloDeFoco(accion);
  },
});

export const TecladoTab = meta.story({
  name: 'Teclado: Tab',
  decorators: [(Story) => <div style={{ maxInlineSize: 'none' }}>{Story()}</div>],
  render: () => <Galeria />,
  // Un paso por tarjeta: Tab va de un «Conocer a…» al siguiente, sin pararse en la foto ni en las etiquetas.
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Conocer a Blanca' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Conocer a Cejitas' })).toHaveFocus();
  },
});

export const TecladoMayusTab = meta.story({
  name: 'Teclado: Mayús+Tab',
  render: () => <Galeria />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Conocer a Cejitas' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('link', { name: 'Conocer a Blanca' })).toHaveFocus();
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorFoco = meta.story({
  name: 'Lector: foco',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('link, Conocer a Blanca');
  },
});

export const LectorLectura = meta.story({
  name: 'Lector: lectura',
  play: async ({ canvasElement }) => {
    const lector = await iniciarLector();
    await lector.leerSiguiente();
    await lector.expectAnuncio('article, Blanca');
    await lector.leerSiguiente();
    await lector.expectAnuncio('image, Blanca, perra blanca con orejas café');
    // Los iconos del estado y de las etiquetas no se oyen.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

export const LectorGaleria = meta.story({
  name: 'Lector: galería',
  render: () => <Galeria />,
  play: async () => {
    const lector = await iniciarLector();
    await lector.leerSiguiente();
    await lector.expectAnuncio('list');
    await lector.leerSiguiente();
    await lector.expectAnuncio('listitem, level 1, position 1, set size 2');
  },
});

/* ---------- Revisión visual: los ejemplos de la Ficha, en claro y en oscuro ---------- */

export const MatrizVariantes = meta.story({
  name: 'Matriz',
  decorators: [(Story) => <div style={{ maxInlineSize: 'none' }}>{Story()}</div>],
  render: () => <Galeria />,
  // WCAG 2.5.8: «Conocer a…» mide al menos --objetivo-minimo.
  play: async ({ canvas }) => {
    await expectObjetivoMinimo(canvas.getAllByRole('link'));
  },
});

export const ModoOscuro = meta.story({
  name: 'Modo oscuro',
  globals: { theme: 'oscuro' },
  // Fuera del menú lateral: el modo se cambia en la barra superior. Sigue en la página
  // de documentación y en los tests, que pasan axe en oscuro.
  tags: ['!dev'],
  decorators: [(Story) => <div style={{ maxInlineSize: 'none' }}>{Story()}</div>],
  render: () => <Galeria />,
});
