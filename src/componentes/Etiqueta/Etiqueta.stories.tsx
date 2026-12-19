import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectDecorativos } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { Etiqueta } from './Etiqueta';

const meta = preview.meta({
  component: Etiqueta,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: { icono: 'venus', children: 'Hembra' },
});

/* ---------- Los cuatro ejemplos de la Ficha: Sexo, Tamaño, Edad y Energía ---------- */

export const Sexo = meta.story({ args: { icono: 'venus', children: 'Hembra' } });

export const Tamano = meta.story({ name: 'Tamaño', args: { icono: 'ruler', children: 'Mediano' } });

export const Edad = meta.story({ args: { icono: 'cake', children: 'Adulto' } });

export const Energia = meta.story({ name: 'Energía', args: { icono: 'battery', children: 'Energía media' } });

/* ---------- Agrupadas: una lista con nombre, como en la Tarjeta ---------- */

function ListaCaracteristicas() {
  return (
    <ul aria-label="Características" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--espacio-2)', padding: 0, margin: 0, listStyle: 'none' }}>
      <li><Etiqueta icono="venus">Hembra</Etiqueta></li>
      <li><Etiqueta icono="ruler">Mediano</Etiqueta></li>
      <li><Etiqueta icono="cake">Adulto</Etiqueta></li>
      <li><Etiqueta icono="battery">Energía media</Etiqueta></li>
    </ul>
  );
}

export const Caracteristicas = meta.story({
  name: 'Características',
  render: () => <ListaCaracteristicas />,
  // La lista se anuncia con su nombre y el número de elementos; los iconos no se leen.
  play: async ({ canvas }) => {
    const lista = canvas.getByRole('list', { name: 'Características' });
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
    for (const icono of lista.querySelectorAll('svg')) await expect(icono).toHaveAttribute('aria-hidden', 'true');
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorLista = meta.story({
  name: 'Lector: lista',
  render: () => <ListaCaracteristicas />,
  play: async ({ canvasElement }) => {
    const lector = await iniciarLector();
    await lector.leerSiguiente();
    await lector.expectAnuncio('list, Características');
    await lector.leerSiguiente();
    await lector.leerSiguiente();
    await lector.expectAnuncio('Hembra');
    // Lo decorativo no se oye: ni como imagen en el lector ni fuera de un aria-hidden.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

function Matriz() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--espacio-4)' }}>
      <Etiqueta icono="venus">Hembra</Etiqueta>
      <Etiqueta icono="ruler">Mediano</Etiqueta>
      <Etiqueta icono="cake">Adulto</Etiqueta>
      <Etiqueta icono="battery">Energía media</Etiqueta>
    </div>
  );
}

export const MatrizVariantes = meta.story({ name: 'Matriz', render: () => <Matriz /> });

export const ModoOscuro = meta.story({
  name: 'Modo oscuro',
  globals: { theme: 'oscuro' },
  // Fuera del menú lateral: el modo se cambia en la barra superior. Sigue en la página
  // de documentación y en los tests, que pasan axe en oscuro.
  tags: ['!dev'],
  render: () => <Matriz />,
});
