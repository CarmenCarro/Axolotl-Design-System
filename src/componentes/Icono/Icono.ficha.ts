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
      'Una variante, Nombre, con veintiún iconos de [Lucide](https://lucide.dev) y sin estados: no es interactivo. Toma el color del texto que acompaña. El nombre es el mismo en Figma, en Lucide y en la prop `nombre`.',
    lista: [{ nombre: 'Nombre', historia: 'Predeterminado', sinTitulo: true }],
  },
  anatomia: [
    {
      nombre: 'Trazo',
      selector: '.icono-ds path',
      lado: 'arriba',
      explicacion: 'Línea redondeada de borde/ancho-fuerte (2 px) con el color del texto que acompaña.',
    },
    {
      nombre: 'Caja',
      selector: '.icono-ds',
      lado: 'derecha',
      explicacion: '24 px fijos, la altura de la línea de Cuerpo/Base, para alinearse con el texto.',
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
      'No cambies el tamaño ni el grosor del trazo: siempre 24 px y borde/ancho-fuerte.',
    ],
  },
  ejemplo: `import { Boton, Icono } from '@axolotl-ds/react';

<Boton icono={<Icono nombre="heart" />}>Conocerle</Boton>`,
} satisfies FichaComponente;
