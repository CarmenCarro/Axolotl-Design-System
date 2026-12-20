// Ficha de las Migas de pan: la redacción de su página de especificación. La pinta Migas.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
// La Ficha de Navegación de Figma no tiene Anatomía ni Uso: salen de sus guías de nombre, teclado y código.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Migas de pan',
  componente: 'Migas',
  descripcion:
    'Ruta hasta la página actual, en Detalle y Formulario. Es una de las tres piezas de Navegación, con Paginación e Indicador de pasos.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1433',
  variantes: {
    resumen: 'Enlaces internos separados por chevrons decorativos. El último elemento es texto, no enlace.',
    lista: [
      { nombre: 'Detalle', historia: 'Detalle' },
      { nombre: 'Formulario', historia: 'Formulario' },
    ],
  },
  anatomia: [
    { nombre: 'Enlace', selector: '.enlace-ds', lado: 'arriba', explicacion: 'Enlace interno, tono por defecto.' },
    { nombre: 'Separador', selector: '.migas-ds__item .icono-ds', lado: 'abajo', explicacion: 'chevron-right decorativo.' },
    {
      nombre: 'Página actual',
      selector: '.migas-ds__actual',
      lado: 'derecha',
      explicacion: 'Texto en Cuerpo/Base con aria-current="page". No recibe foco.',
    },
  ],
  uso: {
    haz: [
      'Pon las migas dentro de nav aria-label="Migas de pan", con una lista ol.',
      'Termina en la página actual, como texto con aria-current="page".',
      'Usa el título de cada página como texto de su miga.',
    ],
    noHagas: [
      'No hagas un enlace de la página actual.',
      'No anuncies los separadores: son decorativos.',
      'No uses las migas como única navegación del sitio.',
    ],
  },
  ejemplo: `import { Migas } from '@axolotl-ds/react';

<Migas items={[{ href: '/', texto: 'Inicio' }, …]} actual="Cejitas" />`,
} satisfies FichaComponente;
