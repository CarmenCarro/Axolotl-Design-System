import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad del Icono. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: null,
  sinPatron:
    'Es siempre decorativo: no recibe foco, no tiene nombre y no cambia de estado. El nombre accesible lo da el control o el texto que lo acompaña.',
  practicas: ['hiding-semantics', 'names-and-descriptions'],
  baseReactAria: null,
  interactiva: false,
  teclado: [],
  aria: [
    {
      elemento: 'svg',
      atributo: 'aria-hidden="true"',
      nota: 'Lo pone el componente siempre: los lectores de pantalla no lo anuncian.',
    },
    {
      elemento: 'svg',
      atributo: 'sin tabindex ni aria-label',
      nota: 'Nunca recibe foco ni nombre propio. Los únicos controles de solo icono son Anterior y Siguiente de la Paginación: el nombre va en el botón y dice la función, no el dibujo («Página anterior», no «chevron-left»).',
    },
    {
      elemento: 'el control que lo contiene',
      atributo: 'nombre accesible',
      nota: 'Sale de su texto visible (Botón, Enlace, Aviso…). El icono solo refuerza lo que el texto ya dice.',
    },
  ],
  lector: [
    { momento: 'Lee un icono junto a su texto con el cursor del lector: solo se oye el texto.', anuncio: 'Adoptado', historia: 'LectorDecorativo' },
  ],
  wcag: ['1.1.1', '1.4.11', '4.1.2'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari y NVDA + Firefox: dentro de un Botón o un Aviso, solo se anuncia el texto, nunca el icono.',
    'Zoom al 200 %: el icono crece con el texto y el trazo sigue siendo nítido.',
    'Contraste del icono (3:1, 1.4.11) en claro y en oscuro: toma el color del texto que acompaña.',
  ],
} satisfies ContratoAccesibilidad;
