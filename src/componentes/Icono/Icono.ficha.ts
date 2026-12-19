// Ficha del Icono: la redacción de su página de especificación. La pinta Icono.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Icono',
  componente: 'Icono',
  descripcion:
    'Refuerza un texto con un dibujo de línea de Lucide: el icono de un Botón, de un Aviso o de un Estado de adopción. Si el dibujo tuviera que decir algo por sí solo, escríbelo: el icono es siempre decorativo.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=2044-2',
  variantes: {
    resumen:
      'Una variante, Nombre, con veintiséis iconos de [Lucide](https://lucide.dev) y sin estados: no es interactivo. Toma el color del texto que acompaña.',
    lista: [{ nombre: 'Nombre', historia: 'Predeterminado', sinTitulo: true }],
  },
  anatomia: [
    {
      nombre: 'Trazo',
      selector: '.icono-ds path',
      lado: 'arriba',
      explicacion: 'Línea redondeada de icono/peso/medio (1,5 px) con el color del texto que acompaña. En Etiqueta y Estado de adopción, icono/peso/regular (1 px).',
    },
    {
      nombre: 'Caja',
      selector: '.icono-ds',
      lado: 'derecha',
      explicacion: 'icono/tamano/base (24 px), la altura de la línea de Cuerpo/Base, para alinearse con el texto. En Etiqueta y Estado de adopción, icono/tamano/pequeño (16 px).',
    },
  ],
  uso: {
    haz: [
      'Acompaña siempre un texto que ya dice lo mismo: el icono heart junto a «Adoptado».',
      'Elige el icono por su nombre en la variante Nombre: «circle-check» para éxito, «search» para buscar.',
      'Deja que tome el color del texto: en el Aviso de éxito, Texto/Semántica/Éxito.',
    ],
    noHagas: [
      'No pongas un icono solo, sin texto, salvo Anterior y Siguiente de la Paginación.',
      'No uses iconos rellenos ni de otra familia: si falta uno, añádelo de Lucide al set.',
      'No cambies el tamaño ni el grosor del trazo a mano: usa los tokens icono/tamano e icono/peso.',
    ],
  },
  ejemplo: `import { Boton, Icono } from '@axolotl-ds/react';

<Boton iconoIzquierdo={<Icono nombre="heart" />}>Conocerle</Boton>`,
} satisfies FichaComponente;
