import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectAnilloDeFoco, expectDecorativos } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { Migas } from './Migas';

const meta = preview.meta({
  component: Migas,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: {
    items: [
      { href: '#inicio', texto: 'Inicio' },
      { href: '#perros', texto: 'Perros en adopción' },
    ],
    actual: 'Cejitas',
  },
});

/* ---------- El ejemplo de la Ficha ---------- */

export const Detalle = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Migas de pan' })).toBeInTheDocument();
    await expect(canvas.getByText('Cejitas')).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
  },
});

export const Formulario = meta.story({
  args: {
    items: [
      { href: '#inicio', texto: 'Inicio' },
      { href: '#perros', texto: 'Perros en adopción' },
      { href: '#cejitas', texto: 'Cejitas' },
    ],
    actual: 'Solicitud de adopción',
  },
});

/* ---------- Teclado: una historia por fila del contrato ---------- */

export const Foco = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const inicio = canvas.getByRole('link', { name: 'Inicio' });
    await expect(inicio).toHaveFocus();
    await expectAnilloDeFoco(inicio);
  },
});

export const TecladoTab = meta.story({
  name: 'Teclado: Tab',
  // La página actual no recibe foco: tras el último enlace, Tab sale de las migas.
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Inicio' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Perros en adopción' })).toHaveFocus();
    await userEvent.tab();
    await expect(document.body).toHaveFocus();
  },
});

export const TecladoMayusTab = meta.story({
  name: 'Teclado: Mayús+Tab',
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('link', { name: 'Inicio' })).toHaveFocus();
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorLectura = meta.story({
  name: 'Lector: lectura',
  play: async () => {
    const lector = await iniciarLector();
    await lector.leerSiguiente();
    await lector.expectAnuncio('navigation, Migas de pan');
  },
});

export const LectorFoco = meta.story({
  name: 'Lector: foco',
  play: async ({ canvasElement, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('link, Inicio');
    // Los chevrons no se oyen: ni como imagen en el lector ni fuera de un aria-hidden.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

export const LectorActual = meta.story({
  name: 'Lector: actual',
  play: async () => {
    const lector = await iniciarLector();
    // Recorre la ruta hasta el tercer elemento: primero oye que es la página actual y después su texto.
    for (let i = 0; i < 14; i++) await lector.leerSiguiente();
    await lector.expectAnuncio('current page');
    await lector.leerSiguiente();
    await lector.expectAnuncio('Cejitas');
  },
});

/* ---------- Revisión visual, en claro y en oscuro ---------- */

function Matriz() {
  return (
    <div style={{ display: 'grid', gap: 'var(--espacio-4)' }}>
      <Migas items={[{ href: '#inicio', texto: 'Inicio' }, { href: '#perros', texto: 'Perros en adopción' }]} actual="Cejitas" />
    </div>
  );
}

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
