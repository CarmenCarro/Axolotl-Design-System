import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad del Enlace. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: {
    nombre: 'Link',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/link/',
    consultado: '2026-12-13',
  },
  practicas: ['names-and-descriptions'],
  baseReactAria: { componente: 'Link', url: 'https://react-aria.adobe.com/Link' },
  interactiva: true,
  teclado: [
    { teclas: 'Tab', accion: 'Lleva el foco al enlace.', historia: 'Foco' },
    { teclas: 'Mayús+Tab', accion: 'Vuelve al enlace desde el elemento siguiente: el orden inverso es el mismo.', historia: 'TecladoMayusTab' },
    { teclas: 'Intro', accion: 'Lo sigue: va a su destino.', historia: 'TecladoIntro' },
    {
      teclas: 'Mayúsculas + F10',
      accion: 'Abre el menú contextual del enlace. Lo da el navegador porque es un <a href> nativo.',
      historia: 'MenuContextual',
    },
  ],
  aria: [
    { elemento: 'a', atributo: 'role="link" (implícito)', nota: 'Es un <a href> nativo. Lo pone el Link de React Aria.' },
    { elemento: 'a', atributo: 'nombre accesible', nota: 'El texto visible (children). Dice a dónde lleva, no «clic aquí».' },
    {
      elemento: 'texto oculto',
      atributo: '«(se abre en otra pestaña)»',
      nota: 'Solo en externo: se añade al nombre accesible con texto visualmente oculto. Lo pone el componente.',
    },
    {
      elemento: 'a',
      atributo: 'target="_blank" rel="noopener noreferrer"',
      nota: 'Solo en externo. Lo pone el componente.',
    },
    { elemento: 'el icono externo', atributo: 'aria-hidden="true"', nota: 'Icono external-link, decorativo. Lo pone el Icono.' },
  ],
  lector: [
    { momento: 'Llega con Tab.', anuncio: 'link, Lee qué debes tener listo antes de adoptar', historia: 'LectorFoco' },
    {
      momento: 'Llega con Tab a un enlace externo: avisa de que abre otra pestaña.',
      anuncio: 'link, Lee qué debes tener listo antes de adoptar (se abre en otra pestaña)',
      historia: 'LectorExterno',
    },
  ],
  wcag: ['1.4.1', '1.4.3', '1.4.11', '2.1.1', '2.4.4', '2.4.7', '2.5.3', '2.5.8', '4.1.2'],
  desviaciones: [
    {
      que: 'Mide 32 px de alto, menos que --objetivo-minimo (44 px).',
      motivo:
        'Va dentro del texto, en línea. WCAG 2.5.8 exime a los objetivos en línea; la regla de 44 px de Axolotl se aplica a los controles sueltos.',
      aprobada: 'Carmen, 2026-12-13',
      exime: 'objetivo-minimo',
    },
  ],
  pruebasManuales: [
    'VoiceOver + Safari y NVDA + Firefox: anuncian «enlace, Lee qué debes tener listo antes de adoptar» y, en externo, «(se abre en otra pestaña)».',
    'Mayúsculas + F10 (o el menú contextual) muestra las opciones del navegador para el enlace.',
    'Zoom al 200 %: el subrayado y el anillo de foco siguen viéndose; el icono externo no se separa del texto.',
  ],
} satisfies ContratoAccesibilidad;
