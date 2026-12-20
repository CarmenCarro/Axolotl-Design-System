// Ficha de la Tarjeta de ejemplar: la redacción de su página de especificación. La pinta TarjetaEjemplar.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Tarjeta de ejemplar',
  componente: 'TarjetaEjemplar',
  descripcion:
    'Presenta a cada perro en la galería con lo que la persona necesita para decidir si quiere conocerlo: foto, estado, nombre, con quién convive y sus características. Las fotos de Detalle van en Galería de fotos.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1432',
  variantes: {
    resumen:
      'Tarjeta de ejemplar no tiene variantes; sus partes (estado, etiquetas, botón) son instancias que se cambian. Propiedades: Nombre, Convive con. La foto se reemplaza en la capa «foto».',
    lista: [
      { nombre: 'Blanca', historia: 'Blanca' },
      { nombre: 'Cejitas', historia: 'Cejitas' },
    ],
  },
  anatomia: [
    {
      nombre: 'Foto',
      selector: '.tarjeta-ejemplar-ds__foto',
      lado: 'izquierda',
      explicacion: '4:3, recorte centrado. Texto alternativo que describe al perro: «Blanca, perra blanca con orejas café».',
    },
    {
      nombre: 'Estado de adopción',
      selector: '.estado-adopcion-ds',
      lado: 'izquierda',
      explicacion: 'Primero en el orden de lectura para saber si sigue disponible.',
    },
    { nombre: 'Nombre', selector: '.tarjeta-ejemplar-ds__nombre', lado: 'izquierda', explicacion: 'Título/2 en un h3. En tipo oración, no en mayúsculas.' },
    {
      nombre: 'Convive con',
      selector: '.tarjeta-ejemplar-ds__convive',
      lado: 'derecha',
      explicacion: 'Cuerpo/Pequeño en Texto/Neutra/Secundaria (7:1).',
    },
    {
      nombre: 'Características',
      selector: '.tarjeta-ejemplar-ds__caracteristicas',
      lado: 'derecha',
      explicacion: 'Lista de hasta cuatro Etiquetas: sexo, tamaño, edad, energía.',
    },
    {
      nombre: 'Acción',
      selector: '.tarjeta-ejemplar-ds__accion',
      lado: 'izquierda',
      explicacion: 'Botón Neutro a todo lo ancho, con el nombre del ejemplar en el texto: «Conocer a Blanca». Vale para machos y hembras.',
    },
  ],
  uso: {
    haz: [
      'Pon las tarjetas en una lista (ul) para que se anuncie «lista, 9 elementos».',
      'Escribe un texto alternativo único para cada foto.',
      'Mantén el mismo orden de información en todas las tarjetas.',
    ],
    noHagas: [
      'No hagas clicable toda la tarjeta además del botón: duplica el foco.',
      'No escribas el nombre en mayúsculas.',
      'No uses fotos sin el perro visible o con texto encima.',
    ],
  },
  ejemplo: `import { TarjetaEjemplar } from '@axolotl-ds/react';

<TarjetaEjemplar
  nombre="Blanca"
  foto={{ src, alt }}
  estado="buscando"
  convive="niños, gatos y perros"
  caracteristicas={[…]}
  href="/ejemplares/blanca"
/>`,
} satisfies FichaComponente;
