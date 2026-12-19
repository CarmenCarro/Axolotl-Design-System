import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad del Campo de texto. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: null,
  sinPatron:
    'La APG no tiene patrón para un campo de texto de una línea: es un <input> nativo con su <label>. Se sigue la práctica de nombres y descripciones.',
  practicas: ['names-and-descriptions'],
  baseReactAria: { componente: 'TextField', url: 'https://react-aria.adobe.com/TextField' },
  interactiva: true,
  teclado: [
    { teclas: 'Tab', accion: 'Lleva el foco al campo y, otra vez, lo saca.', historia: 'Foco' },
    { teclas: 'Mayús+Tab', accion: 'Vuelve al campo desde el elemento siguiente: el orden inverso es el mismo.', historia: 'TecladoMayusTab' },
    { teclas: 'Escribir', accion: 'Edita el valor.', historia: 'TecladoEscribir' },
  ],
  aria: [
    { elemento: 'input', atributo: 'nombre accesible', nota: 'La etiqueta visible, unida con <label for>. Con «(opcional)» si lo es. Lo pone React Aria.' },
    { elemento: 'input', atributo: 'aria-describedby', nota: 'La ayuda y, si lo hay, el mensaje de error, en ese orden. Lo pone React Aria.' },
    { elemento: 'input', atributo: 'aria-invalid="true"', nota: 'Solo en Error. Lo pone React Aria cuando el componente recibe error.' },
    { elemento: 'input', atributo: 'readonly / disabled', nota: 'Atributos nativos en Solo lectura y Deshabilitado. Solo lectura sigue recibiendo foco.' },
    { elemento: 'los iconos', atributo: 'aria-hidden="true"', nota: 'La lupa y el icono del error son decorativos. Los pone el Icono.' },
  ],
  lector: [
    {
      momento: 'Llega con Tab: oye la etiqueta, el valor y la ayuda.',
      anuncio: 'textbox, Nombre, Francisco, Como aparece en tu identificación.',
      historia: 'LectorFoco',
    },
    {
      momento: 'Llega con Tab a un campo con error: oye la ayuda, el error y que no es válido.',
      anuncio: 'textbox, Nombre, Como aparece en tu identificación. Escribe tu nombre., invalid',
      historia: 'LectorError',
    },
    {
      momento: 'Llega con Tab a un campo de solo lectura.',
      anuncio: 'textbox, Nombre, Francisco, Como aparece en tu identificación., read only',
      historia: 'LectorSoloLectura',
    },
    { momento: 'Llega con Tab a un campo opcional.', anuncio: 'textbox, Segundo apellido (opcional)', historia: 'LectorOpcional' },
  ],
  wcag: ['1.3.1', '1.4.3', '1.4.11', '2.1.1', '2.4.6', '2.4.7', '2.5.3', '2.5.8', '3.3.1', '3.3.2', '3.3.3', '4.1.2'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari y NVDA + Firefox: anuncian «Nombre, editar texto, Como aparece en tu identificación» y, en error, «no válido, Escribe tu nombre.».',
    'Al enviar con errores, el foco va al resumen de errores del formulario (lo hace el formulario, no el campo).',
    'Zoom al 200 %: la etiqueta, la ayuda y el error no se cortan ni se solapan con la caja.',
  ],
} satisfies ContratoAccesibilidad;
