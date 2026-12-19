// Ficha de la Etiqueta: la redacción de su página de especificación. La pinta Etiqueta.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Etiqueta',
  componente: 'Etiqueta',
  descripcion:
    'Etiqueta muestra los atributos del ejemplar (sexo, tamaño, edad, energía). Para la disponibilidad, usa Estado de adopción.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1430',
  variantes: {
    resumen: 'Etiqueta tiene propiedades Texto e Icono (intercambia entre los iconos de Lucide).',
    lista: [
      { nombre: 'Sexo', historia: 'Sexo' },
      { nombre: 'Tamaño', historia: 'Tamano' },
      { nombre: 'Edad', historia: 'Edad' },
      { nombre: 'Energía', historia: 'Energia' },
      { nombre: 'En una lista', historia: 'Caracteristicas' },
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
      selector: '.etiqueta-ds',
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
  ejemplo: `import { Etiqueta } from '@axolotl-ds/react';

<ul aria-label="Características">
  <li><Etiqueta icono="venus">Hembra</Etiqueta></li>
</ul>`,
} satisfies FichaComponente;
