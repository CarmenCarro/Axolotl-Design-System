// Ficha de la Paginación: la redacción de su página de especificación. La pinta Paginacion.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
// La Ficha de Navegación de Figma no tiene Anatomía ni Uso: salen de sus guías de nombre, teclado y código.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Botón de página',
  componente: 'Paginacion',
  descripcion:
    'Paginación de la galería: botones de 44 px para ir a otra página de resultados. Es una de las tres piezas de Navegación, con Migas de pan e Indicador de pasos.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1433',
  variantes: {
    resumen: 'Botón de página: tres tipos (Número, Anterior, Siguiente) y cuatro estados (Normal, Actual, Foco, Deshabilitado).',
    lista: [
      { nombre: 'Primera página', historia: 'PrimeraPagina', explicacion: 'Anterior está deshabilitado.' },
      { nombre: 'Página intermedia', historia: 'PaginaIntermedia' },
      { nombre: 'Última página', historia: 'UltimaPagina', explicacion: 'Siguiente está deshabilitado.' },
      { nombre: 'Foco', historia: 'Foco' },
    ],
  },
  anatomia: [
    { nombre: 'Anterior', selector: '[aria-label="Página anterior"]', lado: 'arriba', explicacion: 'Chevron a la izquierda, con nombre «Página anterior».' },
    {
      nombre: 'Número',
      selector: '[aria-label="Página 2"]',
      lado: 'abajo',
      explicacion: '44 × 44 px, borde UI/Borde de 1 px. Actual: relleno morado y aria-current="page".',
    },
    { nombre: 'Siguiente', selector: '[aria-label="Página siguiente"]', lado: 'arriba', explicacion: 'Chevron a la derecha, con nombre «Página siguiente».' },
  ],
  uso: {
    haz: [
      'Debajo, escribe «Mostrando 1 a 9 de 519 perros» en Cuerpo/Pequeño.',
      'Al cambiar de página, lleva el foco al título de los resultados.',
      'Pon «Página 3» como nombre de cada número.',
    ],
    noHagas: [
      'No dejes los números sin nombre: «3» solo no dice qué es.',
      'No marques la página actual solo con el color: lleva aria-current="page".',
      'No hagas los botones más pequeños de 44 px.',
    ],
  },
  ejemplo: `import { Paginacion } from '@axolotl-ds/react';

<Paginacion total={58} actual={1} onChange={irAPagina} />`,
} satisfies FichaComponente;
