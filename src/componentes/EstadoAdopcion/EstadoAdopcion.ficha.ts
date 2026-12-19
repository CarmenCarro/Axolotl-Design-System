// Ficha del Estado de adopción: la redacción de su página de especificación. La pinta EstadoAdopcion.mdx
// y la lee scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Estado de adopción',
  componente: 'EstadoAdopcion',
  descripcion:
    'Estado de adopción dice si busca familia, si ya está en proceso o si fue adoptado. Para los atributos del ejemplar, usa Etiqueta.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1430',
  variantes: {
    resumen:
      'Estado de adopción tiene tres variantes. Texto, icono y color dicen lo mismo, así que no depende solo del color (1.4.1).',
    lista: [
      { nombre: 'Buscando familia', historia: 'BuscandoFamilia' },
      { nombre: 'En proceso de adopción', historia: 'EnProceso' },
      { nombre: 'Adoptado', historia: 'Adoptado' },
    ],
  },
  anatomia: [
    {
      nombre: 'Icono',
      selector: '.icono-ds',
      lado: 'arriba',
      explicacion:
        'Icono de Lucide de 16 px (icono/tamano/pequeño) con trazo de 1 px (icono/peso/regular): venus o mars, ruler, cake y battery en la Etiqueta; search, hourglass y heart en el Estado. Decorativo.',
    },
    { nombre: 'Texto', selector: '.etiqueta', lado: 'abajo', explicacion: 'Estilo Etiqueta, 14 px. Es lo que da el significado.' },
    {
      nombre: 'Contenedor',
      selector: '.estado-adopcion-ds',
      lado: 'derecha',
      explicacion: 'Etiqueta: fondo Neutro/Intenso y radio completo. Estado: fondo y texto del rol semántico, sin borde.',
    },
  ],
  uso: {
    haz: [
      'Escribe el valor completo: «Energía media», no solo «Media».',
      'Muestra el estado al inicio de la tarjeta para que se lea antes del botón.',
      'Agrupa las etiquetas en una lista (ul) con nombre: «Características».',
    ],
    noHagas: [
      'No uses etiquetas como botones o filtros: no son interactivas.',
      'No dependas solo del color o del icono para el estado.',
      'No pongas más de cuatro etiquetas por tarjeta.',
    ],
  },
  ejemplo: `import { EstadoAdopcion } from '@axolotl-ds/react';

<EstadoAdopcion estado="buscando" />`,
} satisfies FichaComponente;
