# Pruebas con lector de pantalla

Las filas `lector` del contrato dicen **qué tiene que oír** una persona con lector de pantalla en cada momento de la interacción. Se planifican en el paso 3, junto al teclado y el ARIA, **antes de escribir la componente**, y salen de la APG: no de lo que la componente haga después.

Herramientas: el lector virtual de Guidepup (`src/componentes/_pruebas/lector.ts`) en las historias, y la pestaña «Lector de pantalla» de Storybook para leer la transcripción. Cómo se escriben las historias: [historias.md](historias.md#lector-de-pantalla).

## De dónde sale cada anuncio

La APG no da frases: da los roles, estados y propiedades que el navegador expone al lector, y las teclas que cambian el foco o el estado. Un lector anuncia lo que hay en el foco (o en su cursor de lectura) cada vez que cambia. Por eso cada fila `lector` se deduce así:

1. **Cada fila de teclado que mueve el foco o cambia un estado** lleva una fila `lector` con lo que se oye justo después. Tab siempre. Las que no cambian nada audible (Intro en un enlace que navega fuera de la historia) no.
2. **Cada rol, estado y propiedad de la tabla `aria`** se tiene que oír en algún momento: el rol y el nombre al llegar, y cada estado en el valor que tenga (`expanded`, `selected`, `checked`, `pressed`, `disabled`, `invalid`, `readonly`, `required`, `current`). Si un atributo del contrato no aparece en ningún anuncio, falta una fila o el atributo no está bien puesto.
3. **El nombre y la descripción** siguen la práctica [names-and-descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/): el nombre es la etiqueta visible (WCAG 2.5.3), sin el rol repetido («Enviar», no «Botón enviar»); la ayuda y el error van como descripción, después del nombre.
4. **Lo decorativo no se oye** ([hiding-semantics](https://www.w3.org/WAI/ARIA/apg/practices/hiding-semantics/)): iconos, flechas y marcas. Compruébalo con `lector.expectSinAnuncio('img')` y con `expectDecorativos(canvasElement)`: el lector virtual no anuncia un svg sin nombre, pero VoiceOver o NVDA pueden decir «imagen».
5. **Las colecciones dicen dónde estás**: en listbox, radio, tabs, menú y listas, la posición y el total («position 2, set size 4»).
6. **Lo que aparece sin mover el foco** (avisos, resultados de un filtro) solo se oye si es una región viva ([alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/), `role="status"`, `aria-live`; WCAG 4.1.3). El lector virtual lo anuncia como `assertive: …` o `polite: …`.
7. **Las no interactivas** se leen con el cursor del lector (`lector.leerSiguiente()`): estructura (lista con nombre, encabezado con nivel, región) y texto.

Escribe primero cada fila **en palabras**, en `momento`: «Llega con Tab: oye el nombre, que es un botón emergente y que está cerrado.». Después escribe la historia, ábrela en Storybook y copia la frase exacta de la pestaña en `anuncio`.

## Qué se oye en cada patrón

Lo mínimo que planificar por patrón de [apg.md](apg.md). Si el patrón no está, aplica los siete puntos de arriba a su página de la APG.

| Patrón | Momento | Tiene que oírse |
|---|---|---|
| [button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) | Tab · Deshabilitado (cursor) · Con icono | rol y nombre · `disabled` · el nombre sin el icono. Si conmuta: `pressed`/`not pressed` tras Intro o Espacio. |
| [link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) | Tab · Externo · Actual | rol y nombre · el aviso de otra pestaña en el nombre · `current page` si lleva `aria-current`. |
| Campo de texto (sin patrón) | Tab · Error · Solo lectura · Obligatorio u opcional | rol, nombre, valor y ayuda · descripción del error e `invalid` · `read only` · `required` o «(opcional)» en el nombre. |
| [combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) select-only + [listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) | Tab · Abrir · Flechas · Elegir · Esc · Error | valor, nombre, `has popup listbox` y `not expanded` · la opción activa con `selected` y su posición · la nueva opción y su posición · el botón con el nuevo valor · el botón con el valor de antes · el marcador y la descripción del error. |
| [radio](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) | Tab · Flechas | el grupo con su nombre y la opción marcada con `checked` y su posición · la nueva opción, ya `checked`. |
| [checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) | Tab · Espacio | rol, nombre y `not checked` · `checked` (o `mixed`). |
| [switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) | Tab · Espacio | rol, nombre y `off` · `on`. |
| [alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) / status | Al aparecer tras una acción | `assertive: …` (Error, Alerta) o `polite: …` (Éxito, Información), sin mover el foco. |
| [breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/) | Cursor · Tab hasta el último | la navegación con su nombre · el enlace actual con `current page`. |
| Paginación / Indicador de pasos | Tab o cursor | la navegación o la lista con su nombre · la página o el paso actual con `current`. |
| [landmarks](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/) | Cursor | cada región (`banner`, `navigation`, `contentinfo`) y su nombre si hay más de una del mismo tipo. |
| [toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) | Tab · Flechas · Intro | la barra con su nombre y el botón activo · el siguiente botón · `pressed` en el elegido. |
| [dialog-modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Abrir · Esc | el diálogo con su nombre y el primer control con foco · el control que lo abrió, otra vez con foco. |
| [disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) / [accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) | Tab · Intro | rol, nombre y `not expanded` · `expanded`. |
| [tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) | Tab · Flechas | la pestaña con `selected` y su posición · la nueva pestaña, ya `selected`. |
| No interactivas (Etiqueta, Estado, Icono) | Cursor | el texto, sin iconos; la lista con su nombre si van agrupadas. |

## Buenas prácticas

- **Planifica, no copies.** La frase esperada sale de la APG y del contrato. Si la pestaña muestra otra cosa, mira primero si falta algo (un nombre, un estado, una descripción) o sobra (un icono, un texto en inglés como el marcador por defecto de React Aria). Eso es un fallo de la componente: arréglalo o pregunta, no lo copies al contrato.
- **Solo cambia la forma, no el contenido.** Guidepup habla en inglés, con su orden y sus palabras («not expanded», «position 2, set size 4»). Copia esa forma tal cual: es lo que se compara. El contenido (qué rol, qué nombre, qué estado) tiene que ser el planificado.
- **Una comprobación por cambio, no la transcripción entera.** `expectAnuncio` comprueba una frase exacta tras un paso. No compares el registro completo: se rompe con cualquier cambio de orden sin importancia.
- **Llega como una persona.** Empieza sin foco y muévelo con el `userEvent` de Storybook dentro de `lector.paso`. No llames a `.focus()`: algunos lectores no anuncian el foco puesto por código igual.
- **Lo que no se oye también se prueba.** Iconos decorativos, textos ocultos visualmente que no deberían estar, regiones vivas que no deben hablar al cargar.
- **Los estados que cambian, en la misma historia.** Abrir, recorrer y elegir es un recorrido: una historia con varios pasos y varias comprobaciones, cada una en su fila del contrato.
- **Desviaciones de React Aria.** Si React Aria hace que se oiga algo distinto de la APG (por ejemplo, el valor antes que la etiqueta en el `Select`), apúntalo en `desviaciones` y pruébalo con VoiceOver antes de aprobarlo.

## Lo que el lector virtual no sustituye

El lector virtual calcula lo que se expone al lector, no cómo lo dice cada uno. No sabe de verbosidad, de modo exploración y modo foco, de pistas («pulsa Control + Opción + Espacio para activar») ni de cómo suena en español. Por eso `pruebasManuales` sigue siendo obligatorio, traduciendo cada fila `lector` a lo que se espera oír:

| Guidepup | VoiceOver (español) | NVDA (español) |
|---|---|---|
| `button` | botón | botón |
| `link` | enlace | enlace |
| `textbox` | campo de texto | edición |
| `has popup listbox` | botón emergente | submenú / desplegable |
| `not expanded` / `expanded` | contraído / expandido | contraído / expandido |
| `selected` | seleccionado | seleccionado |
| `position 2, set size 4` | 2 de 4 | 2 de 4 |
| `invalid` | no válido | no válido |
| `disabled` | atenuado | no disponible |
| `read only` | solo lectura | solo lectura |
| `assertive: …` / `polite: …` | lo lee al momento / en la siguiente pausa | igual |

Combinaciones mínimas: VoiceOver + Safari (macOS) y NVDA + Firefox o Chrome (Windows), las más usadas según la encuesta de WebAIM. En móvil, VoiceOver + Safari en iOS si la componente se usa en móvil. Apunta en `pruebasManuales` la frase esperada en español para cada momento del contrato.
