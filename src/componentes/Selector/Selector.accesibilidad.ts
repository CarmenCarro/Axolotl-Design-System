import type { ContratoAccesibilidad } from '../_docs/accesibilidad';

/** Contrato de accesibilidad del Selector. Lo pinta la página de especificación y lo comprueba a11y:contratos. */
export const accesibilidad = {
  patron: {
    nombre: 'Combobox (select-only) y Listbox',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/',
    consultado: '2026-12-15',
  },
  practicas: ['keyboard-interface', 'names-and-descriptions'],
  baseReactAria: { componente: 'Select', url: 'https://react-aria.adobe.com/Select' },
  interactiva: true,
  teclado: [
    { teclas: 'Tab', accion: 'Lleva el foco al botón del selector.', historia: 'Foco' },
    { teclas: 'Mayús+Tab', accion: 'Vuelve al botón del selector desde el elemento siguiente: el orden inverso es el mismo.', historia: 'TecladoMayusTab' },
    {
      teclas: 'Intro, Espacio, Flecha abajo o Flecha arriba',
      accion: 'Con la lista cerrada, la abre con el foco en la opción elegida.',
      historia: 'TecladoAbrir',
    },
    { teclas: 'Flecha abajo o Flecha arriba', accion: 'Con la lista abierta, recorre las opciones.', historia: 'TecladoFlechas' },
    { teclas: 'Inicio o Fin', accion: 'Con la lista abierta, va a la primera o a la última opción.', historia: 'TecladoInicioFin' },
    { teclas: 'RePág o AvPág', accion: 'Con la lista abierta, salta una página de opciones arriba o abajo.', historia: 'TecladoPaginas' },
    {
      teclas: 'Escribir',
      accion: 'Va a la opción que empieza por esas letras. Con la lista cerrada, la elige sin abrirla.',
      historia: 'TecladoEscribir',
    },
    { teclas: 'Intro o Espacio', accion: 'Con la lista abierta, elige la opción y cierra. El foco vuelve al botón.', historia: 'TecladoElegir' },
    { teclas: 'Esc', accion: 'Cierra la lista sin cambiar. El foco vuelve al botón.', historia: 'TecladoEscape' },
  ],
  aria: [
    { elemento: 'button', atributo: 'aria-haspopup="listbox"', nota: 'El disparador es un botón nativo. Lo pone React Aria.' },
    { elemento: 'button', atributo: 'aria-expanded', nota: 'true con la lista abierta. Lo pone React Aria.' },
    { elemento: 'button', atributo: 'nombre accesible', nota: 'La etiqueta visible y la opción elegida («Tamaño, Todos»). Lo pone React Aria.' },
    { elemento: 'lista', atributo: 'role="listbox"', nota: 'Con la etiqueta como nombre. Lo pone React Aria.' },
    { elemento: 'cada opción', atributo: 'role="option" aria-selected', nota: 'true en la elegida. El foco real va a la opción activa.' },
    { elemento: 'button', atributo: 'aria-describedby / aria-invalid', nota: 'El mensaje de error, si lo hay. Lo pone React Aria.' },
    { elemento: 'la flecha, la marca y el icono del error', atributo: 'aria-hidden="true"', nota: 'Decorativos. Los pone el Icono.' },
  ],
  lector: [
    {
      momento: 'Llega con Tab: oye la opción elegida, la etiqueta y que abre una lista.',
      anuncio: 'button, Todos Tamaño, not expanded, has popup listbox',
      historia: 'LectorFoco',
    },
    {
      momento: 'Abre la lista con Intro: oye la opción elegida y su posición.',
      anuncio: 'option, Todos, selected, position 1, set size 4',
      historia: 'LectorElegir',
    },
    {
      momento: 'Baja con Flecha abajo: oye la opción activa, sin elegir.',
      anuncio: 'option, Chico, not selected, position 2, set size 4',
      historia: 'LectorElegir',
    },
    {
      momento: 'Elige con Intro: la lista se cierra y oye el botón con el nuevo valor.',
      anuncio: 'button, Chico Tamaño, not expanded, has popup listbox',
      historia: 'LectorElegir',
    },
    {
      momento: 'Llega con Tab a un selector con error y sin opción elegida: oye el marcador, la etiqueta y el error.',
      anuncio: 'button, Selecciona una opción Alcaldía, Elige una alcaldía., not expanded, has popup listbox',
      historia: 'LectorError',
    },
    {
      momento: 'Cierra con Esc: vuelve al botón sin cambiar el valor.',
      anuncio: 'button, Todos Tamaño, not expanded, has popup listbox',
      historia: 'LectorEscape',
    },
  ],
  wcag: ['1.3.1', '1.4.1', '1.4.3', '1.4.11', '2.1.1', '2.4.3', '2.4.6', '2.4.7', '2.5.3', '2.5.8', '3.3.1', '3.3.2', '4.1.2'],
  desviaciones: [
    {
      que: 'El disparador es un button con aria-haspopup="listbox", no role="combobox", y el foco real pasa a las opciones (sin aria-activedescendant).',
      motivo: 'Es como lo hace el Select de React Aria, que se prueba con lectores de pantalla.',
      aprobada: 'Carmen, 2026-12-15',
    },
    {
      que: 'Con la lista cerrada, Inicio y Fin no la abren, y escribir elige la opción sin abrirla.',
      motivo: 'Comportamiento del Select de React Aria, igual que un <select> nativo.',
      aprobada: 'Carmen, 2026-12-15',
    },
    {
      que: 'Con la lista abierta, Alt + Flecha arriba solo sube una opción (no elige ni cierra) y Tab no hace nada: se sale con Intro, Espacio o Esc.',
      motivo: 'Comportamiento del Select de React Aria. Esc siempre cierra, así que no es una trampa de foco (2.1.2).',
      aprobada: 'Carmen, 2026-12-15',
    },
  ],
  pruebasManuales: [
    'VoiceOver + Safari y NVDA + Firefox: anuncian «Tamaño, Todos, botón emergente» y, al abrir, «lista, Todos, seleccionado, 1 de 4».',
    'Con lector de pantalla, la opción elegida se anuncia como seleccionada y al cerrar se vuelve a oír el botón con el nuevo valor.',
    'Zoom al 200 %: la lista abierta cabe en la pantalla y no tapa la etiqueta.',
  ],
} satisfies ContratoAccesibilidad;
