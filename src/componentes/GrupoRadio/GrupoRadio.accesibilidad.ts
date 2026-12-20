import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad del Grupo de radios. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: { nombre: 'Radio Group', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/', consultado: '2026-12-19' },
  practicas: ['keyboard-interface', 'names-and-descriptions'],
  baseReactAria: { componente: 'RadioGroup y Radio', url: 'https://react-aria.adobe.com/RadioGroup' },
  interactiva: true,
  teclado: [
    {
      teclas: 'Tab',
      accion: 'Entra al grupo por el radio marcado o, si no hay ninguno, por el primero. Otra vez Tab sale del grupo.',
      historia: 'TecladoTab',
    },
    { teclas: 'Mayús+Tab', accion: 'Vuelve al grupo desde el elemento siguiente, al radio marcado.', historia: 'TecladoMayusTab' },
    {
      teclas: 'Flecha abajo o Flecha derecha',
      accion: 'Marca el radio siguiente y le pasa el foco. Desde el último, vuelve al primero.',
      historia: 'TecladoFlechaAbajo',
    },
    {
      teclas: 'Flecha arriba o Flecha izquierda',
      accion: 'Marca el radio anterior y le pasa el foco. Desde el primero, va al último.',
      historia: 'TecladoFlechaArriba',
    },
    { teclas: 'Espacio', accion: 'Marca el radio con foco. Un radio marcado no se desmarca.', historia: 'TecladoEspacio' },
  ],
  aria: [
    { elemento: 'el grupo', atributo: 'role="radiogroup"', nota: 'Lo pone React Aria.' },
    { elemento: 'el grupo', atributo: 'aria-labelledby', nota: 'Apunta a la pregunta visible (etiqueta). Lo pone React Aria.' },
    { elemento: 'el grupo', atributo: 'aria-describedby', nota: 'Apunta a la ayuda y, si lo hay, al mensaje de error. Lo pone React Aria.' },
    { elemento: 'el grupo', atributo: 'aria-invalid="true"', nota: 'Solo en Error. Lo pone React Aria cuando el componente recibe error.' },
    { elemento: 'cada radio', atributo: 'input type="radio"', nota: 'Un radio nativo, con el texto de la opción como <label>. Lo pinta React Aria.' },
    { elemento: 'cada radio', atributo: 'checked', nota: 'En el radio marcado. Lo pone React Aria.' },
    { elemento: 'cada radio', atributo: 'disabled', nota: 'Con isDisabled, en el grupo o en un radio.' },
    { elemento: 'el control y el icono del error', atributo: 'aria-hidden="true"', nota: 'Son decorativos: el estado lo da el radio nativo y el error, su texto.' },
  ],
  lector: [
    {
      momento:
        'Llega con Tab a un grupo con un radio marcado: oye la opción, que está marcada, y su posición. La pregunta del grupo la dice el lector real al entrar (pruebas manuales).',
      anuncio: 'radio, Compañía y afecto: busco un compañero de vida., Elige solo una opción., checked, position 1, set size 5',
      historia: 'LectorFoco',
    },
    {
      momento:
        'Pulsa Flecha abajo: oye la opción siguiente y su posición. El navegador mueve el foco antes de marcarla, por eso el lector virtual aún dice «not checked»; que queda marcada lo prueba Teclado: Flecha abajo.',
      anuncio: 'radio, Protección y seguridad para el hogar o el negocio., Elige solo una opción., not checked, position 2, set size 5',
      historia: 'LectorFlechas',
    },
    { momento: 'Llega con Tab a un grupo con error: oye la opción, el error, la ayuda y su posición.', anuncio: 'radio, Compañía y afecto: busco un compañero de vida., Elige el motivo principal para adoptar. Elige solo una opción., not checked, position 1, set size 5', historia: 'LectorError' },
  ],
  wcag: ['1.3.1', '1.4.3', '1.4.11', '2.1.1', '2.4.6', '2.4.7', '2.5.3', '2.5.8', '3.3.1', '3.3.2', '4.1.2'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari: «Compañía y afecto: busco un compañero de vida., botón de radio, marcado, 1 de 5, 1. ¿Cuál es el motivo principal para adoptar?, grupo de radio».',
    'NVDA + Firefox: «1. ¿Cuál es el motivo principal para adoptar?, agrupación, Elige solo una opción., Compañía y afecto…, botón de opción, marcado, 1 de 5».',
    'Con error, VoiceOver y NVDA leen también «Elige el motivo principal para adoptar.» al entrar al grupo.',
    'Zoom al 200 %: las opciones largas pasan a dos líneas sin separarse del control.',
  ],
} satisfies ContratoAccesibilidad;
