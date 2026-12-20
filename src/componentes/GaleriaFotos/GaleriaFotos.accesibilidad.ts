import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad de la Galería de fotos. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: { nombre: 'Toolbar', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/', consultado: '2026-12-19' },
  practicas: ['keyboard-interface', 'names-and-descriptions'],
  baseReactAria: { componente: 'Toolbar y ToggleButton', url: 'https://react-aria.adobe.com/Toolbar' },
  interactiva: true,
  teclado: [
    { teclas: 'Tab', accion: 'Lleva el foco a la miniatura seleccionada; otro Tab sale del grupo.', historia: 'TecladoTab' },
    { teclas: 'Mayús+Tab', accion: 'Vuelve al grupo, a la miniatura seleccionada.', historia: 'TecladoMayusTab' },
    {
      teclas: 'Flecha derecha o Flecha izquierda',
      accion: 'Mueven el foco a la miniatura siguiente o a la anterior, sin cambiar la foto grande.',
      historia: 'TecladoFlechas',
    },
    { teclas: 'Intro o Espacio', accion: 'Muestran en grande la miniatura con foco.', historia: 'TecladoIntro' },
  ],
  aria: [
    { elemento: 'las miniaturas', atributo: 'role="toolbar"', nota: 'Lo pone React Aria (Toolbar).' },
    { elemento: 'las miniaturas', atributo: 'aria-label="Fotos de Cejitas"', nota: 'El nombre del grupo. Lo pone el componente con el nombre del ejemplar.' },
    {
      elemento: 'cada miniatura',
      atributo: 'nombre accesible',
      nota: '«Foto 2 de 4 de Cejitas»: el texto alternativo de su foto, que da nombre al botón. Lo pone el componente.',
    },
    { elemento: 'cada miniatura', atributo: 'aria-pressed', nota: '"true" en la seleccionada. Lo pone React Aria (ToggleButton).' },
    {
      elemento: 'cada miniatura',
      atributo: 'tabindex itinerante',
      nota: 'Solo la seleccionada está en el orden de tabulación; las demás se alcanzan con las flechas. Lo pone el componente.',
    },
    { elemento: 'la foto principal', atributo: 'alt', nota: 'Describe al perro en esa foto. Lo da quien usa el componente (fotos[].alt).' },
    {
      elemento: 'el estado vacío',
      atributo: 'sin grupo ni botones',
      nota: '«Cejitas aún no tiene fotos» se lee como texto normal; la huella es decorativa (aria-hidden).',
    },
  ],
  lector: [
    { momento: 'Llega con Tab: oye la miniatura seleccionada, su posición y que está pulsada.', anuncio: 'button, Foto 1 de 4 de Cejitas, pressed', historia: 'LectorFoco' },
    {
      momento: 'Pulsa Flecha derecha: oye la miniatura siguiente, que no está pulsada.',
      anuncio: 'button, Foto 2 de 4 de Cejitas, not pressed',
      historia: 'LectorFlechas',
    },
    { momento: 'Lee el estado vacío con el cursor del lector: oye el texto, sin la huella.', anuncio: 'Cejitas aún no tiene fotos', historia: 'LectorVacio' },
  ],
  wcag: ['1.1.1', '1.3.1', '1.4.3', '1.4.11', '2.1.1', '2.4.3', '2.4.7', '2.5.8', '4.1.2'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari: «Fotos de Cejitas, barra de herramientas»; «Foto 1 de 4 de Cejitas, botón conmutador, seleccionado».',
    'NVDA + Firefox: «Fotos de Cejitas, barra de herramientas, Foto 1 de 4 de Cejitas, botón conmutador, pulsado».',
    'Al elegir otra miniatura con Intro, el lector dice «pulsado»; la foto grande cambia y su texto alternativo se lee al recorrerla.',
    'Zoom al 200 %: las miniaturas siguen midiendo 96 px de alto y no se solapan.',
  ],
} satisfies ContratoAccesibilidad;
