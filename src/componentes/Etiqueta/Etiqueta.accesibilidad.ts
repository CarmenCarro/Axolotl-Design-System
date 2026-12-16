import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad de la Etiqueta. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: null,
  sinPatron: 'Es una etiqueta de texto con un atributo del ejemplar: no recibe foco, no cambia y no hace nada al pulsarla.',
  practicas: ['structural-roles', 'hiding-semantics'],
  baseReactAria: null,
  interactiva: false,
  teclado: [],
  aria: [
    { elemento: 'span', atributo: 'sin rol (generic)', nota: 'HTML nativo: lo que se lee es su texto visible.' },
    { elemento: 'span', atributo: 'nombre', nota: 'El texto visible con el valor completo: «Energía media», no «Media».' },
    { elemento: 'el icono', atributo: 'aria-hidden="true"', nota: 'Decorativo: lo pone el Icono.' },
    {
      elemento: 'ul que las agrupa',
      atributo: 'aria-label="Características"',
      nota: 'Lo pone quien agrupa las etiquetas (la Tarjeta de ejemplar), con cada Etiqueta en un li.',
    },
  ],
  lector: [
    { momento: 'Llega a la lista con el cursor del lector: oye su nombre.', anuncio: 'list, Características', historia: 'LectorLista' },
    { momento: 'Lee cada etiqueta: solo el texto, el icono no se oye.', anuncio: 'Hembra', historia: 'LectorLista' },
  ],
  wcag: ['1.1.1', '1.3.1', '1.4.1', '1.4.3', '4.1.2'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari y NVDA + Firefox: en la Tarjeta anuncian «Características, lista, 4 elementos» y el texto de cada etiqueta, sin el icono.',
    'Zoom al 200 %: el texto no se corta y las etiquetas saltan de línea sin solaparse.',
  ],
} satisfies ContratoAccesibilidad;
