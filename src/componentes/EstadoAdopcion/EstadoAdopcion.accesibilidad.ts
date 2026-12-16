import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad del Estado de adopción. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: null,
  sinPatron:
    'Es un texto fijo que dice la disponibilidad del ejemplar: no recibe foco ni cambia mientras se mira la página, así que no es una región viva.',
  practicas: ['structural-roles', 'hiding-semantics'],
  baseReactAria: null,
  interactiva: false,
  teclado: [],
  aria: [
    { elemento: 'span', atributo: 'sin rol (generic)', nota: 'HTML nativo: lo que se lee es su texto visible.' },
    {
      elemento: 'span',
      atributo: 'sin role="status"',
      nota: 'El estado no cambia tras cargar la página. Una región viva anunciaría cambios que no ocurren.',
    },
    { elemento: 'el icono', atributo: 'aria-hidden="true"', nota: 'Decorativo: search, hourglass o heart. Lo pone el Icono.' },
  ],
  lector: [
    { momento: 'Lee el estado con el cursor del lector: solo el texto, el icono no se oye.', anuncio: 'Buscando familia', historia: 'LectorLectura' },
  ],
  wcag: ['1.1.1', '1.3.1', '1.4.1', '1.4.3', '1.4.11', '4.1.2'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari y NVDA + Firefox: en la Tarjeta, el estado se lee antes del nombre y del botón: «Buscando familia».',
    'Modo de alto contraste o sin color: el texto y el icono siguen diciendo el estado (1.4.1).',
    'Zoom al 200 %: «En proceso de adopción» no se corta.',
  ],
} satisfies ContratoAccesibilidad;
