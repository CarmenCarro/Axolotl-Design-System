import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad de la Casilla. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: { nombre: 'Checkbox', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/', consultado: '2026-12-19' },
  practicas: ['names-and-descriptions'],
  baseReactAria: { componente: 'Checkbox', url: 'https://react-aria.adobe.com/Checkbox' },
  interactiva: true,
  teclado: [
    { teclas: 'Tab', accion: 'Lleva el foco a la casilla; cada casilla es una parada.', historia: 'Foco' },
    { teclas: 'Mayús+Tab', accion: 'Vuelve a la casilla desde el elemento siguiente.', historia: 'TecladoMayusTab' },
    { teclas: 'Espacio', accion: 'Marca la casilla o la desmarca.', historia: 'TecladoEspacio' },
  ],
  aria: [
    { elemento: 'la casilla', atributo: 'input type="checkbox"', nota: 'Una casilla nativa, con el texto de la opción como <label>. La pinta React Aria.' },
    { elemento: 'la casilla', atributo: 'checked', nota: 'Cuando está marcada. Lo pone React Aria.' },
    { elemento: 'la casilla', atributo: 'disabled', nota: 'Con isDisabled.' },
    { elemento: 'el control y la marca', atributo: 'aria-hidden="true"', nota: 'Son decorativos: el estado lo da la casilla nativa.' },
  ],
  lector: [
    { momento: 'Llega con Tab: oye la opción y que no está marcada.', anuncio: 'checkbox, He leído el aviso de privacidad., not checked', historia: 'LectorFoco' },
    {
      momento:
        'Llega con Tab a una casilla marcada: oye que está marcada. Al marcarla con Espacio, el lector virtual no oye el cambio (lee el atributo, no el estado); que cambia lo prueba Teclado: Espacio y lo que dicen VoiceOver y NVDA, las pruebas manuales.',
      anuncio: 'checkbox, He leído el aviso de privacidad., checked',
      historia: 'LectorMarcado',
    },
    { momento: 'Lee una casilla deshabilitada con el cursor del lector: oye que no está disponible.', anuncio: 'checkbox, He leído el aviso de privacidad., not checked, disabled', historia: 'LectorDeshabilitado' },
  ],
  wcag: ['1.3.1', '1.4.3', '1.4.11', '2.1.1', '2.4.7', '2.5.3', '2.5.8', '4.1.2'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari: «He leído el aviso de privacidad., casilla, no marcada» y, tras Espacio, «marcada».',
    'NVDA + Firefox: «He leído el aviso de privacidad., casilla de verificación, no marcado» y, tras Espacio, «marcado».',
    'Zoom al 200 %: el texto largo pasa a dos líneas sin separarse del control.',
  ],
} satisfies ContratoAccesibilidad;
