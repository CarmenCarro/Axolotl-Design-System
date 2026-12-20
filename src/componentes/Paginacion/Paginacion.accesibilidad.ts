import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad de la Paginación. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: null,
  sinPatron:
    'La APG no tiene patrón de paginación: es una navegación (nav) con botones, y la página actual lleva aria-current="page". Se siguen las prácticas de regiones y de nombres.',
  practicas: ['landmark-regions', 'names-and-descriptions'],
  baseReactAria: { componente: 'Button', url: 'https://react-aria.adobe.com/Button' },
  interactiva: true,
  teclado: [
    { teclas: 'Tab', accion: 'Recorre los botones de la paginación, uno a uno. Los deshabilitados no reciben foco.', historia: 'TecladoTab' },
    { teclas: 'Mayús+Tab', accion: 'Recorre los botones hacia atrás.', historia: 'TecladoMayusTab' },
    {
      teclas: 'Intro o Espacio',
      accion: 'Cambia a esa página. Quien usa la componente lleva entonces el foco al título de los resultados.',
      historia: 'TecladoIntro',
    },
  ],
  aria: [
    { elemento: 'la paginación', atributo: 'nav con aria-label="Paginación"', nota: 'Una región de navegación con nombre. La pinta el componente.' },
    { elemento: 'cada número', atributo: 'aria-label="Página 3"', nota: 'El número solo no dice qué es. Lo pone el componente.' },
    { elemento: 'la página actual', atributo: 'aria-current="page"', nota: 'Lo pone el componente en el botón de la página actual.' },
    {
      elemento: 'Anterior y Siguiente',
      atributo: 'aria-label',
      nota: '«Página anterior» y «Página siguiente»: solo llevan icono. Deshabilitados (disabled) en la primera y la última página.',
    },
    { elemento: 'los chevrons', atributo: 'aria-hidden="true"', nota: 'Decorativos: el nombre lo da el aria-label. Los pone el Icono.' },
  ],
  lector: [
    { momento: 'Llega con Tab a la página actual: oye el botón, su número y que es la actual.', anuncio: 'button, Página 1, current page', historia: 'LectorActual' },
    { momento: 'Llega con Tab a Página siguiente: oye su nombre, sin el chevron.', anuncio: 'button, Página siguiente', historia: 'LectorSiguiente' },
    { momento: 'Lee Página anterior en la primera página: oye que no está disponible.', anuncio: 'button, Página anterior, disabled', historia: 'LectorAnterior' },
  ],
  wcag: ['1.1.1', '1.3.1', '1.4.3', '1.4.11', '2.1.1', '2.4.3', '2.4.7', '2.5.8', '4.1.2'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari: «Página 1, actual, botón» y, en Siguiente, «Página siguiente, botón».',
    'NVDA + Firefox: «Paginación, navegación» al entrar y «botón, Página 1, actual».',
    'Al cambiar de página, el foco va al título de los resultados y el lector lo lee (lo hace la página, no la componente).',
  ],
} satisfies ContratoAccesibilidad;
