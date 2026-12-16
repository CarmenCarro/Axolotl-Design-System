// Forma del contrato de accesibilidad de cada componente (Nombre.accesibilidad.ts).
// Lo pinta la documentación (<Accesibilidad />) y lo comprueba scripts/verificar-accesibilidad.mjs.

/** Prácticas de la APG: https://www.w3.org/WAI/ARIA/apg/practices/<slug>/ */
export type PracticaApg =
  | 'landmark-regions'
  | 'names-and-descriptions'
  | 'keyboard-interface'
  | 'grid-and-table-properties'
  | 'range-related-properties'
  | 'structural-roles'
  | 'hiding-semantics';

export type FilaTeclado = {
  /** Tecla o combinación, como en la Ficha de Figma: «Tab», «Intro o Espacio», «Flecha abajo». */
  teclas: string;
  /** Qué pasa, en presente y en segunda persona: «Lleva el foco al botón.» */
  accion: string;
  /** Nombre exportado de la historia cuyo `play` prueba esta fila. */
  historia: string;
};

export type FilaAria = {
  /** Elemento que lleva el rol o el atributo: «button», «el contenedor», «el icono». */
  elemento: string;
  /** Rol, estado o propiedad: «role="switch"», «aria-checked», «aria-hidden="true"». */
  atributo: string;
  /** De dónde sale o cuándo cambia. Indica si lo pone React Aria o el componente. */
  nota: string;
};

export type FilaLector = {
  /** Qué hace la persona, en presente: «Llega con Tab.», «Abre la lista con Intro.», «Lee la lista con el cursor.» */
  momento: string;
  /**
   * Frase exacta que anuncia el lector virtual de Guidepup (en inglés, con su orden), copiada de la
   * pestaña «Lector de pantalla» de Storybook: «button, Enviar solicitud».
   */
  anuncio: string;
  /** Nombre exportado de la historia cuyo `play` la comprueba con `lector.expectAnuncio`. */
  historia: string;
};

export type Desviacion = {
  /** Qué no sigue la APG. */
  que: string;
  /** Por qué. */
  motivo: string;
  /** Quién y cuándo la aprobó: «Carmen, 2026-12-12». */
  aprobada: string;
  /**
   * Regla de Axolotl de la que exime, si alguna. Con 'objetivo-minimo', el verificador deja de exigir
   * expectObjetivoMinimo (p. ej., un enlace en línea, que WCAG 2.5.8 exime). Solo vale con motivo y aprobación.
   */
  exime?: 'objetivo-minimo';
};

export type ContratoAccesibilidad = {
  /** Patrón de la APG. `null` solo si ningún patrón aplica: entonces `sinPatron` lo justifica. */
  patron: {
    nombre: string;
    url: `https://www.w3.org/WAI/ARIA/apg/patterns/${string}/`;
    /** Fecha (AAAA-MM-DD) en que el agente leyó la página en vivo. */
    consultado: string;
  } | null;
  sinPatron?: string;
  /** Prácticas de la APG que también aplican. */
  practicas: PracticaApg[];
  /** Componente de React Aria en que se basa, o `null` si es HTML nativo. */
  baseReactAria: { componente: string; url: `https://${string}` } | null;
  /** `false` si la componente no recibe foco ni responde al teclado (Etiqueta, Tarjeta…). */
  interactiva: boolean;
  teclado: FilaTeclado[];
  aria: FilaAria[];
  /** Lo que anuncia el lector virtual en cada momento de la interacción. Lo prueban las historias. */
  lector: FilaLector[];
  /** Criterios WCAG 2.2 que se cumplen y se citan en la documentación: «2.1.1». */
  wcag: string[];
  desviaciones: Desviacion[];
  /** Lo que solo se comprueba a mano, con lector de pantalla o zoom. */
  pruebasManuales: string[];
};

/** Nombres en español de los criterios WCAG 2.2 que suelen citar las componentes. */
export const CRITERIOS_WCAG: Record<string, string> = {
  '1.1.1': 'Contenido no textual',
  '1.3.1': 'Información y relaciones',
  '1.3.5': 'Identificar el propósito de la entrada',
  '1.4.1': 'Uso del color',
  '1.4.3': 'Contraste (mínimo)',
  '1.4.4': 'Cambio de tamaño del texto',
  '1.4.10': 'Reajuste del contenido',
  '1.4.11': 'Contraste no textual',
  '1.4.12': 'Espaciado del texto',
  '1.4.13': 'Contenido al pasar el puntero o al recibir el foco',
  '2.1.1': 'Teclado',
  '2.1.2': 'Sin trampas para el foco del teclado',
  '2.4.3': 'Orden del foco',
  '2.4.4': 'Propósito de los enlaces (en contexto)',
  '2.4.6': 'Encabezados y etiquetas',
  '2.4.7': 'Foco visible',
  '2.4.11': 'Foco no oculto (mínimo)',
  '2.5.3': 'Etiqueta en el nombre',
  '2.5.7': 'Movimientos de arrastre',
  '2.5.8': 'Tamaño del objetivo (mínimo)',
  '3.2.1': 'Al recibir el foco',
  '3.2.2': 'Al introducir datos',
  '3.3.1': 'Identificación de errores',
  '3.3.2': 'Etiquetas o instrucciones',
  '3.3.3': 'Sugerencias ante errores',
  '4.1.2': 'Nombre, función y valor',
  '4.1.3': 'Mensajes de estado',
};
