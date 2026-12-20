// Contrato de accesibilidad del Botón. Lo pinta Boton.mdx y lo comprueba
// scripts/verificar-accesibilidad.mjs. Cada fila de `teclado` tiene una historia que la prueba.
import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

export const accesibilidad = {
  patron: {
    nombre: 'Button',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    consultado: '2026-12-12',
  },
  practicas: ['names-and-descriptions'],
  baseReactAria: { componente: 'Button', url: 'https://react-aria.adobe.com/Button' },
  interactiva: true,
  teclado: [
    { teclas: 'Tab', accion: 'Lleva el foco al botón y muestra el anillo de foco.', historia: 'Foco' },
    { teclas: 'Mayús+Tab', accion: 'Vuelve al botón desde el elemento siguiente: el orden inverso es el mismo.', historia: 'TecladoMayusTab' },
    { teclas: 'Intro', accion: 'Lanza la acción.', historia: 'TecladoIntro' },
    { teclas: 'Espacio', accion: 'Lanza la acción.', historia: 'TecladoEspacio' },
  ],
  aria: [
    {
      elemento: 'button',
      atributo: 'role="button"',
      nota: 'Implícito: React Aria pinta un <button type="button"> nativo.',
    },
    {
      elemento: 'button',
      atributo: 'nombre accesible',
      nota: 'Sale del texto visible (children). Si solo hay icono, aria-label es obligatorio.',
    },
    {
      elemento: 'button',
      atributo: 'aria-label',
      nota: 'Solo si el botón se repite en una lista: añade el objeto («Eliminar tarea 3») y contiene el texto visible (2.5.3). Lo pasa quien usa el componente.',
    },
    {
      elemento: 'button',
      atributo: 'disabled',
      nota: 'Con isDisabled. Sale del orden de tabulación, como recomienda la APG para botones nativos.',
    },
    { elemento: 'icono', atributo: 'aria-hidden="true"', nota: 'Los iconos, izquierdo y derecho, son decorativos: el nombre ya lo da el texto.' },
  ],
  lector: [
    { momento: 'Llega con Tab: oye que es un botón y su nombre.', anuncio: 'button, Enviar solicitud', historia: 'LectorFoco' },
    { momento: 'Llega con Tab a un botón con iconos: oye el nombre y no los iconos.', anuncio: 'button, Enviar solicitud', historia: 'LectorConIcono' },
    {
      momento: 'Lee un botón deshabilitado con el cursor del lector (no recibe foco): oye que no está disponible.',
      anuncio: 'button, Enviar solicitud, disabled',
      historia: 'LectorDeshabilitado',
    },
  ],
  wcag: ['1.4.3', '1.4.11', '2.1.1', '2.4.7', '2.5.3', '2.5.8', '4.1.2'],
  desviaciones: [],
  pruebasManuales: [
    'VoiceOver + Safari (macOS): anuncia «Enviar solicitud, botón» y Control+Opción+Espacio lo activa.',
    'NVDA + Firefox (Windows): anuncia «Enviar solicitud, botón»; deshabilitado anuncia «no disponible».',
    'Zoom al 200 % y texto grande del navegador: el texto no se corta y el botón crece.',
  ],
} satisfies ContratoAccesibilidad;
