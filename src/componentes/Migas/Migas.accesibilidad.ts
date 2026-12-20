import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad de las Migas de pan. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: { nombre: 'Breadcrumb', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/', consultado: '2026-12-19' },
  practicas: ['landmark-regions'],
  baseReactAria: null,
  interactiva: true,
  teclado: [
    { teclas: 'Tab', accion: 'Recorre los enlaces de la ruta. La página actual no recibe foco.', historia: 'TecladoTab' },
    { teclas: 'Mayús+Tab', accion: 'Recorre los enlaces hacia atrás.', historia: 'TecladoMayusTab' },
  ],
  aria: [
    { elemento: 'las migas', atributo: 'nav con aria-label="Migas de pan"', nota: 'Una región de navegación con nombre. La pinta el componente.' },
    { elemento: 'la ruta', atributo: 'ol', nota: 'Una lista ordenada sin nombre propio: dice cuántos pasos tiene la ruta. La pinta el componente; Breadcrumbs de React Aria le ponía el nombre «Breadcrumbs», en inglés.' },
    { elemento: 'la página actual', atributo: 'aria-current="page"', nota: 'Es texto, no enlace. Lo pone el componente.' },
    { elemento: 'los chevrons', atributo: 'aria-hidden="true"', nota: 'Separadores decorativos. Los pone el Icono.' },
  ],
  lector: [
    { momento: 'Lee las migas con el cursor del lector: oye la navegación con su nombre.', anuncio: 'navigation, Migas de pan', historia: 'LectorLectura' },
    { momento: 'Llega con Tab al primer enlace: oye que es un enlace y a dónde lleva.', anuncio: 'link, Inicio', historia: 'LectorFoco' },
    { momento: 'Lee el final de la ruta: oye la página actual, marcada como tal.', anuncio: 'current page', historia: 'LectorActual' },
  ],
  wcag: ['1.3.1', '1.4.3', '2.1.1', '2.4.4', '2.4.7', '2.4.8', '4.1.2'],
  desviaciones: [
    {
      que: 'No usa Breadcrumbs de React Aria, como dice el Índice: pinta la nav y la ol directamente.',
      motivo: 'Breadcrumbs nombra la lista «Breadcrumbs», en inglés, y el lector lo anunciaba después de «Migas de pan». Con una ol sin nombre se oye una vez y en español.',
      aprobada: 'Carmen, 2026-12-19',
    },
    {
      que: 'Los enlaces miden 32 px de alto, menos que --objetivo-minimo (44 px).',
      motivo:
        'Son Enlaces, como en el maestro de Figma, que ya tienen aprobada esta medida. Pasan WCAG 2.5.8 (24 px) y están separados por los chevrons.',
      aprobada: 'Carmen, 2026-12-19 (como en el maestro de Figma)',
      exime: 'objetivo-minimo',
    },
  ],
  pruebasManuales: [
    'VoiceOver + Safari: «Migas de pan, navegación» y, en el último, «Cejitas, página actual».',
    'NVDA + Firefox: «Migas de pan, navegación, lista con 3 elementos».',
    'Zoom al 200 %: la ruta pasa a dos líneas sin que se separe un chevron de su enlace.',
  ],
} satisfies ContratoAccesibilidad;
