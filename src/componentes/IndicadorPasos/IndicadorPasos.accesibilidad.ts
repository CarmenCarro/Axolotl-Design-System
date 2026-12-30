import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad del Indicador de pasos. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: null,
  sinPatron:
    'La APG no tiene patrón para un indicador de pasos: es una lista ordenada (ol) y el paso actual lleva aria-current="step". No es interactivo.',
  practicas: ['structural-roles', 'hiding-semantics'],
  baseReactAria: null,
  interactiva: false,
  teclado: [],
  aria: [
    { elemento: 'el resumen', atributo: 'texto visible', nota: '«Paso 2 de 3: Tu hogar». Va también en el título de la página.' },
    { elemento: 'los pasos', atributo: 'ol con aria-label="Pasos de la solicitud"', nota: 'Una lista ordenada con nombre: dice cuántos pasos hay. La pinta el componente.' },
    { elemento: 'el paso actual', atributo: 'aria-current="step"', nota: 'Lo pone el componente.' },
    { elemento: 'los pasos completados', atributo: 'texto oculto «, completado»', nota: 'El check no se oye: el estado lo dice este texto. Lo pone el componente.' },
    { elemento: 'las marcas y las líneas', atributo: 'aria-hidden="true"', nota: 'Decorativas: el número ya lo da la posición en la lista.' },
  ],
  lector: [
    { momento: 'Lee el indicador con el cursor del lector: oye el resumen.', anuncio: 'Paso 2 de 3: Tu hogar', historia: 'LectorLectura' },
    { momento: 'Sigue leyendo: oye la lista de pasos con su nombre.', anuncio: 'list, Pasos de la solicitud', historia: 'LectorLectura' },
    { momento: 'Lee el primer paso: oye que está completado.', anuncio: ', completado', historia: 'LectorLectura' },
    { momento: 'Lee el paso actual: oye que es el paso en curso.', anuncio: 'listitem, level 1, current step, position 2, set size 3', historia: 'LectorLectura' },
  ],
  wcag: ['1.1.1', '1.3.1', '1.4.1', '1.4.3', '1.4.10', '1.4.11', '4.1.2'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari: «Pasos de la solicitud, lista, 3 elementos»; «Tus datos, completado»; «Tu hogar, paso actual».',
    'NVDA + Firefox: «Pasos de la solicitud, lista con 3 elementos»; en el actual, «paso actual».',
    'Zoom al 400 %: los pasos no se cortan; van uno debajo de otro y la página no se desplaza en horizontal.',
  ],
} satisfies ContratoAccesibilidad;
