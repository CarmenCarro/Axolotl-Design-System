# La puerta APG

La APG (WAI-ARIA Authoring Practices Guide) dice cómo se tiene que comportar cada tipo de componente con el teclado y qué roles, estados y propiedades ARIA lleva. No es una norma, pero sus patrones traducen los requisitos de WCAG y de ARIA. En Axolotl es obligatoria.

- Patrones: `https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/`
- Prácticas: `https://www.w3.org/WAI/ARIA/apg/practices/<slug>/`

## Qué patrón lleva cada componente

Empieza por esta tabla. Si la componente no está o dudas, lee la página del patrón.

| Figma | Código | Patrón APG | Prácticas | Base en React Aria |
|---|---|---|---|---|
| Botón | `Boton` | [button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) | names-and-descriptions | `Button` |
| Enlace | `Enlace` | [link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) | names-and-descriptions | `Link` |
| Campo de texto | `CampoTexto` | ninguno | names-and-descriptions (etiqueta, ayuda y error con `aria-describedby`) | `TextField` |
| Selector | `Selector` | [combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) (ejemplo «select-only») y [listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) | keyboard-interface | `Select` + `ListBox` |
| Opción (radio) | `GrupoRadio` / `Radio` | [radio](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) | keyboard-interface | `RadioGroup`, `Radio` |
| Opción (casilla) | `Casilla` | [checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) | — | `Checkbox` |
| Interruptor | `Interruptor` | [switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) | — | `Switch` |
| Aviso | `Aviso` | [alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/): `role="alert"` en Error y Alerta, `role="status"` en Éxito e Información (WCAG 4.1.3). Solo si el aviso aparece tras una acción: uno que ya está al cargar la página no lleva rol. La región tiene que existir antes de que cambie su texto, o el lector puede no anunciarla. | — | ninguna |
| Migas de pan | `Migas` | [breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/) | landmark-regions | `Breadcrumbs` |
| Botón de página | `Paginacion` | ninguno (`nav` + botones, `aria-current="page"`) | landmark-regions, names-and-descriptions | `Button` |
| Indicador de pasos | `IndicadorPasos` | ninguno (`ol`, `aria-current="step"`) | structural-roles | ninguna |
| Cabecera, Pie de página, Marca | `Cabecera`, `Pie`, `Marca` | [landmarks](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/); Marca es un [link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) | landmark-regions | `Link` en Marca |
| Galería de fotos / Miniatura | `GaleriaFotos` / `Miniatura` | [toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) con miniaturas `ToggleButton` (`aria-pressed`): Tab entra una vez, las flechas mueven el foco, Intro o Espacio eligen. `ToggleButtonGroup` con selección única pinta radios, no `aria-pressed`. | keyboard-interface | `Toolbar`, `ToggleButton` |
| Etiqueta, Estado de adopción | `Etiqueta`, `EstadoAdopcion` | ninguno: no son interactivas | structural-roles | ninguna |
| Tarjeta de ejemplar | `TarjetaEjemplar` | ninguno (`article` con un único enlace principal) | structural-roles, names-and-descriptions | ninguna |
| Icono | `Icono` | ninguno: siempre decorativo | hiding-semantics | ninguna |

Los 30 patrones de la APG: accordion, alert, alertdialog, breadcrumb, button, carousel, checkbox, combobox, dialog-modal, disclosure, feed, grid, landmarks, link, listbox, menubar, menu-button, meter, radio, slider, slider-multithumb, spinbutton, switch, table, tabs, toolbar, tooltip, treeview, treegrid, windowsplitter.

Las 7 prácticas: landmark-regions, names-and-descriptions, keyboard-interface, grid-and-table-properties, range-related-properties, structural-roles, hiding-semantics.

Si una componente nueva no está en la tabla, busca su patrón en el índice [https://www.w3.org/WAI/ARIA/apg/patterns/](https://www.w3.org/WAI/ARIA/apg/patterns/) y añade la fila aquí.

## Al escribir el contrato

- **Teclado.** Cada tecla obligatoria del patrón es una fila. Las opcionales también, salvo que decidas no implementarlas: entonces van a `desviaciones`. Tab y Mayús+Tab se ponen siempre para todo lo que recibe foco.
- **Roles, estados y propiedades.** Cada uno es una fila de `aria`. Di en la nota si lo pone React Aria o el componente.
- **Lector de pantalla.** De cada tecla que mueve el foco o cambia un estado, y de cada fila de `aria`, sale lo que se tiene que oír. Cómo planificarlo y qué se oye en cada patrón: [lector.md](lector.md).
- **Nombre accesible.** De dónde sale, y qué pasa si la componente se repite o solo tiene icono ([names-and-descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/)).
- **Sin patrón.** `patron: null`, el motivo en `sinPatron` y las prácticas que sí aplican. Si no es interactiva, `interactiva: false` y `teclado: []`.

## APG frente a React Aria

React Aria implementa casi todos los patrones, pero no siempre igual que la APG. Ejemplos conocidos:

- `Select` pinta un botón que abre un `listbox` en un popover, no el «select-only combobox» de la APG. Las teclas son casi las mismas. Anota las diferencias que veas.
- `Button` deshabilitado usa el atributo `disabled` y sale del orden de tabulación. La APG lo permite.
- `RadioGroup` mueve el foco y la selección con las flechas, como pide la APG.

Comprueba cada tecla en la documentación de React Aria (sección «Accessibility» o «Keyboard interactions»). Lo que React Aria no haga y la APG pida, lo hace el componente o se apunta como desviación.

## APG frente a Figma

La Ficha de Figma tiene un apartado Teclado. Si le falta una tecla de la APG o dice algo distinto:

- No cambies Figma: esta skill no edita Figma.
- Inclúyelo en la pregunta del contrato: «La Ficha no dice nada de Inicio y Fin; la APG las pide en radio. ¿Las implemento y aviso para actualizar la Ficha?».
- En el informe final, lista lo que hay que actualizar en la Ficha con `/crear-componente-figma`.
