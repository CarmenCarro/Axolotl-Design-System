import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad del Interruptor. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: { nombre: 'Switch', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/', consultado: '2026-12-19' },
  practicas: ['names-and-descriptions'],
  baseReactAria: { componente: 'Switch', url: 'https://react-aria.adobe.com/Switch' },
  interactiva: true,
  teclado: [
    { teclas: 'Tab', accion: 'Lleva el foco al interruptor.', historia: 'Foco' },
    { teclas: 'Mayús+Tab', accion: 'Vuelve al interruptor desde el elemento siguiente.', historia: 'TecladoMayusTab' },
    { teclas: 'Espacio', accion: 'Lo enciende o lo apaga.', historia: 'TecladoEspacio' },
  ],
  aria: [
    { elemento: 'el interruptor', atributo: 'role="switch"', nota: 'En un input type="checkbox" nativo. Lo pone React Aria.' },
    { elemento: 'el interruptor', atributo: 'nombre accesible', nota: 'El texto visible, que no cambia con el estado (2.5.3). Lo une React Aria con <label>.' },
    { elemento: 'el interruptor', atributo: 'checked', nota: 'Encendido. Es lo que anuncia el lector como «on» o «activado». Lo pone React Aria.' },
    { elemento: 'el interruptor', atributo: 'disabled', nota: 'Con isDisabled, solo cuando el ajuste no está disponible.' },
    { elemento: 'el riel, el pomo y el icono', atributo: 'aria-hidden="true"', nota: 'Son decorativos: el estado lo da el interruptor nativo y el nombre, el texto.' },
  ],
  lector: [
    { momento: 'Llega con Tab a un interruptor apagado: oye el ajuste y que está apagado.', anuncio: 'switch, Modo oscuro, not checked', historia: 'LectorFoco' },
    {
      momento:
        'Llega con Tab a un interruptor encendido: oye que está encendido. Al cambiarlo con Espacio, el lector virtual no oye el cambio (lee el atributo, no el estado); que cambia lo prueba Teclado: Espacio, y lo que dicen VoiceOver y NVDA, las pruebas manuales.',
      anuncio: 'switch, Modo oscuro, checked',
      historia: 'LectorEncendido',
    },
    { momento: 'Lee un interruptor deshabilitado con el cursor del lector: oye que no está disponible.', anuncio: 'switch, Modo oscuro, not checked, disabled', historia: 'LectorDeshabilitado' },
  ],
  wcag: ['1.3.1', '1.4.1', '1.4.3', '1.4.11', '2.1.1', '2.4.7', '2.5.3', '2.5.8', '4.1.2'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari: «Modo oscuro, interruptor, desactivado» y, tras Espacio, «activado».',
    'NVDA + Firefox: «Modo oscuro, interruptor, no pulsado» y, tras Espacio, «pulsado».',
    'Modo de alto contraste de Windows: el riel y el pomo siguen viéndose y el estado se distingue por la posición del pomo.',
  ],
} satisfies ContratoAccesibilidad;
