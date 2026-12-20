import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad de la Tarjeta de ejemplar. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: null,
  sinPatron:
    'La APG no tiene patrón para una tarjeta: es un article con un único enlace principal. Se siguen las prácticas de roles estructurales y de nombres y descripciones.',
  practicas: ['structural-roles', 'names-and-descriptions'],
  baseReactAria: null,
  interactiva: true,
  teclado: [
    { teclas: 'Tab', accion: 'Llega solo a «Conocer a [nombre]» de cada tarjeta: un paso por tarjeta.', historia: 'TecladoTab' },
    { teclas: 'Mayús+Tab', accion: 'Vuelve a «Conocer a [nombre]» de la tarjeta anterior.', historia: 'TecladoMayusTab' },
  ],
  aria: [
    { elemento: 'la tarjeta', atributo: 'article', nota: 'Una región con nombre, para recorrer la galería por tarjetas. La pinta el componente.' },
    { elemento: 'la tarjeta', atributo: 'aria-labelledby', nota: 'Apunta al nombre del ejemplar (h3). Lo pone el componente.' },
    { elemento: 'el nombre', atributo: 'h3', nota: 'Encabezado de nivel 3, bajo el título de la galería. Con el estilo Título/2 del maestro.' },
    { elemento: 'la foto', atributo: 'alt', nota: 'Describe al perro, distinto en cada tarjeta. Lo da quien usa el componente (foto.alt).' },
    { elemento: 'las características', atributo: 'ul con aria-label', nota: 'Lista «Características» con una Etiqueta por elemento.' },
    {
      elemento: '«Conocer a [nombre]»',
      atributo: 'nombre accesible',
      nota: 'El texto visible, que ya lleva el nombre del ejemplar: dice a quién se refiere aunque se oiga fuera de la tarjeta y se oye igual que se ve (2.5.3). Vale para machos y hembras.',
    },
    { elemento: 'los iconos', atributo: 'aria-hidden="true"', nota: 'Los del estado y las etiquetas son decorativos. Los pone el Icono.' },
  ],
  lector: [
    { momento: 'Llega con Tab a «Conocer a Blanca»: oye que es un enlace y a quién lleva.', anuncio: 'link, Conocer a Blanca', historia: 'LectorFoco' },
    { momento: 'Lee la tarjeta con el cursor del lector: oye la región con el nombre del ejemplar.', anuncio: 'article, Blanca', historia: 'LectorLectura' },
    { momento: 'Sigue leyendo: oye la foto con su texto alternativo.', anuncio: 'image, Blanca, perra blanca con orejas café', historia: 'LectorLectura' },
    { momento: 'Lee la galería: oye la lista.', anuncio: 'list', historia: 'LectorGaleria' },
    { momento: 'Entra en la primera tarjeta: oye su posición y cuántas tarjetas hay.', anuncio: 'listitem, level 1, position 1, set size 2', historia: 'LectorGaleria' },
  ],
  wcag: ['1.1.1', '1.3.1', '1.4.3', '1.4.11', '2.1.1', '2.4.4', '2.4.6', '2.4.7', '2.5.3', '2.5.8', '4.1.2'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari: con el rotor de puntos de referencia o de encabezados se recorre la galería tarjeta a tarjeta («Blanca, encabezado de nivel 3»).',
    'NVDA + Firefox: «Conocer a Blanca, enlace» al llegar con Tab; con la tecla 3 salta de nombre en nombre.',
    'Control por voz: decir «Conocer a Blanca» activa el enlace de esa tarjeta.',
    'Zoom al 200 %: la galería pasa a menos columnas y la tarjeta no corta el texto.',
  ],
} satisfies ContratoAccesibilidad;
