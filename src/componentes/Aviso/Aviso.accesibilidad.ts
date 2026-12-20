import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad del Aviso. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: { nombre: 'Alert', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/alert/', consultado: '2026-12-19' },
  practicas: ['hiding-semantics'],
  baseReactAria: null,
  interactiva: false,
  teclado: [],
  aria: [
    {
      elemento: 'el contenedor',
      atributo: 'role="alert"',
      nota: 'Error y Alerta con anunciar: el lector lo dice enseguida, sin mover el foco (4.1.3). Lo pone el componente.',
    },
    {
      elemento: 'el contenedor',
      atributo: 'role="status"',
      nota: 'Éxito e Información con anunciar: el lector lo dice sin interrumpir. Lo pone el componente.',
    },
    {
      elemento: 'el contenedor',
      atributo: 'sin rol',
      nota: 'Un aviso que ya está al cargar la página (sin anunciar) se lee como texto, en su sitio.',
    },
    {
      elemento: 'la región viva',
      atributo: 'existe antes que el texto',
      nota: 'Con anunciar, el componente pinta la región y mete el contenido justo después, para que el lector la anuncie.',
    },
    { elemento: 'el icono', atributo: 'aria-hidden="true"', nota: 'Refuerza el tipo; el texto ya lo dice. Lo pone el Icono.' },
  ],
  lector: [
    { momento: 'Lee un aviso estático con el cursor del lector: oye el título, sin el icono.', anuncio: 'Antes de empezar', historia: 'LectorEstatico' },
    {
      momento: 'Envía un formulario con errores: oye el aviso de Error enseguida, sin que el foco se mueva.',
      anuncio: 'assertive: Revisa 2 respuestas Falta tu código postal y el motivo de adoptar.',
      historia: 'LectorError',
    },
    { momento: 'Envía la solicitud: oye el aviso de Éxito en la siguiente pausa.', anuncio: 'polite: Solicitud enviada El refugio te escribirá en 3 días hábiles.', historia: 'LectorExito' },
  ],
  wcag: ['1.1.1', '1.3.1', '1.4.1', '1.4.3', '1.4.11', '4.1.2', '4.1.3'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari y NVDA + Firefox: el aviso de Error se lee al momento al pulsar Enviar, sin mover el foco; el de Éxito, al terminar lo que se estaba leyendo.',
    'Un aviso que ya está al cargar la página no se anuncia solo: se lee en su sitio, con el cursor del lector.',
    'Zoom al 200 %: el texto largo pasa a varias líneas y el icono sigue arriba, junto al título.',
  ],
} satisfies ContratoAccesibilidad;
