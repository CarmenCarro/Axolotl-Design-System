// Ficha del Selector: la redacción de su página de especificación. La pinta Selector.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Selector',
  componente: 'Selector',
  descripcion: 'Elige una opción de una lista. Se usa en los filtros de la galería y en la alcaldía del formulario.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1428',
  variantes: {
    resumen: 'Seis estados, incluidos Abierto, con la lista de opciones, y Abierto con foco. Propiedades: Etiqueta, Valor, Mensaje de error.',
    lista: [
      { nombre: 'Normal', historia: 'Normal' },
      { nombre: 'Foco', historia: 'Foco' },
      { nombre: 'Error', historia: 'ErrorSelector' },
      { nombre: 'Deshabilitado', historia: 'Deshabilitado' },
      {
        nombre: 'Abierto',
        explicacion:
          'La opción activa lleva fondo Neutro/Medio; la elegida, fondo de acento, negrita y una marca.',
      },
      {
        nombre: 'Abierto con foco',
        explicacion:
          'Con teclado, la opción con foco lleva además un anillo de 3 px (Bordes/Foco) por dentro, también la elegida.',
      },
    ],
  },
  anatomia: [
    { nombre: 'Etiqueta', selector: '.selector-ds__etiqueta', lado: 'izquierda', explicacion: 'Siempre visible, estilo Etiqueta.' },
    {
      nombre: 'Botón del selector',
      selector: '.selector-ds__caja',
      lado: 'derecha',
      explicacion: '44 px de alto. Muestra la opción elegida y una flecha.',
    },
    {
      nombre: 'Lista',
      selector: '.selector-ds__lista',
      lado: 'izquierda',
      explicacion:
        'Opciones de 44 px. La elegida lleva fondo de acento, texto en negritas y una marca: no depende solo del color.',
    },
  ],
  uso: {
    haz: [
      'Empieza con una opción neutra como «Todos» en los filtros.',
      'Ordena las opciones de forma lógica (chico, mediano, grande).',
      'Anuncia cuántos resultados quedan al cambiar un filtro.',
    ],
    noHagas: [
      'No uses selector para tres opciones o menos; usa radios visibles.',
      'No cambies de página al elegir una opción.',
      'No uses el marcador como etiqueta.',
    ],
  },
  ejemplo: `import { Selector } from '@axolotl-ds/react';

<Selector
  etiqueta="Tamaño"
  opciones={['Todos', 'Chico', 'Mediano', 'Grande']}
  defaultValue="Todos"
/>`,
} satisfies FichaComponente;
