---
name: crear-componente-storybook
description: Receta para pasar una componente del Figma del Axolotl Design System a código React con React Aria y documentarla en Storybook, siguiendo su patrón de la APG (WAI-ARIA Authoring Practices). Escribe un contrato de teclado, ARIA y lector de pantalla, crea la componente, una historia por variante y estado, una historia que prueba cada tecla, las pruebas con lector de pantalla que salen de la APG, y una página de especificación con los cinco apartados de la Ficha de Figma. Úsala cuando pidan crear, pasar a código, implementar o documentar una componente en Storybook o en React.
---

# Crear una componente en Storybook

Esta skill hace lo contrario que `/crear-componente-figma`: lleva a código una componente que ya existe en Figma.

Archivo de Figma: [Axolotl Design System](https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System) · `fileKey` `4QaEIA6i3n4n0jaZVGMTNM`.

Una componente está terminada cuando tiene estos seis archivos en `src/componentes/<Nombre>/` y pasan todas las comprobaciones del paso 9:

| Archivo | Qué es |
|---|---|
| `<Nombre>.accesibilidad.ts` | El **contrato de accesibilidad**: patrón APG, teclado, ARIA, lector de pantalla, WCAG, desviaciones y pruebas manuales. |
| `<Nombre>.tsx` + `index.ts` | La componente, sobre React Aria Components. |
| `<Nombre>.css` | Sus estilos, solo con tokens. |
| `<Nombre>.stories.tsx` | Una historia por variante y estado, una por fila de teclado, las del lector de pantalla, la Matriz y el Modo oscuro. |
| `<Nombre>.ficha.ts` | La **Ficha** como datos: descripción, variantes, anatomía, Haz / No hagas y ejemplo. De aquí salen la página de Storybook y la documentación que viaja en el paquete de npm. |
| `<Nombre>.mdx` | La página «Especificación», con los cinco apartados de la Ficha de Figma. Pinta la Ficha y el contrato: no escribe textos propios. |

Ejemplo completo: [plantillas/Boton/](plantillas/Boton/). Copia su **forma**, nunca su diseño: los colores, medidas y textos salen siempre de Figma.

## Reglas que no se saltan

- **Sigue el patrón APG** de la componente: su teclado y sus roles, estados y propiedades ARIA. El contrato se escribe antes que el código.
- **Toda fila de teclado se prueba.** Cada tecla del contrato tiene una historia con `play` que la pulsa y comprueba el resultado.
- **Todo anuncio del lector se prueba.** Cada fila `lector` del contrato tiene una historia con `play` que arranca el lector virtual y comprueba ese anuncio exacto con `lector.expectAnuncio`.
- **axe bloquea.** El `meta` de cada componente lleva `parameters: { a11y: { test: 'error' } }`. Nunca se baja ese nivel para que un test pase.
- **Mismos nombres que Figma** en la componente, sus props y sus valores (`variante="principal"`), con el nombre en código del Índice (`Boton`, `CampoTexto`).
- **Imágenes reales.** Las fotos e ilustraciones de las historias y la documentación son las de Figma, descargadas al proyecto. Nunca dibujos, marcadores ni imágenes inventadas.
- **Estado vacío.** Si la componente puede quedarse sin contenido (una galería sin fotos, una lista sin elementos), lleva el estado vacío de Figma y su historia. Si Figma no lo tiene, para y pide que se diseñe en Figma: no lo inventes en código.
- **Solo tokens:** en CSS, nada de hex, `rgb()`, `px`, `rem` ni `opacity` escritos a mano. Si falta un token, se pide en Figma.
- **Si Figma, la APG y React Aria no coinciden, pregunta** antes de cambiar nada. Esta skill nunca edita Figma.
- **WCAG 2.2 AA:** objetivo mínimo de 44 px (`--objetivo-minimo`), foco visible (`--foco-ancho`, `--foco-separacion`, `--color-bordes-foco`), contraste 4,5:1 en texto y 3:1 en bordes, iconos y foco, en claro y en oscuro.

## Pasos

### 1. Storybook primero (AGENTS.md)

Antes de editar ningún archivo, invoca `/component-docs` y `/write-stories` y sigue lo que digan. `/component-docs` dice si ya hay algo que reutilizar (por ejemplo, un `Icono` o un `Boton` que la nueva componente use dentro). `/write-stories` imprime las reglas de historias de este proyecto (CSF Factories, `play`, imports).

### 2. Briefing desde Figma

- Carga la skill `figma-design-to-code` (si no hay plugin de Figma, el recurso `skill://figma/figma-design-to-code/SKILL.md`). Es obligatoria antes de `get_design_context`.
- `create_session` con el `fileKey` y reutiliza el `sessionId` en todas las llamadas.
- `get_metadata` sin `nodeId` para encontrar la página `↳ Nombre`. Luego, de esa página: `get_screenshot` de la Ficha y del maestro, y `get_design_context` del set de variantes.
- De la página `Componentes`, lee la fila del **Índice**: nombre en código, props y base en React Aria.
- Saca de la Ficha: variantes y estados (Matriz), partes (Anatomía), Haz / No hagas (Uso), nombre accesible, teclado y estados (Accesibilidad y código).

Si falta un dato o algo no cuadra (por ejemplo, el Índice nombra una prop que la Ficha no tiene), pregúntalo todo en **una sola** ronda de `AskUserQuestion`, con una propuesta como opción recomendada.

### 3. El contrato de accesibilidad

1. Elige el patrón con la tabla de [references/apg.md](references/apg.md). Si la componente no está en la tabla, o dudas, lee la página del patrón en la APG.
2. Mira qué hace sola la base de React Aria y qué tiene que hacer el componente (nombre accesible, `aria-describedby`, iconos…).
3. Compara la APG, React Aria y el apartado Teclado y Accesibilidad de la Ficha de Figma.
4. **Planifica las pruebas con lector de pantalla** con [references/lector.md](references/lector.md): de cada tecla que mueve el foco o cambia un estado, y de cada rol, estado y propiedad del patrón, sale un momento con lo que se tiene que oír (rol, nombre, estado, descripción, posición). Usa su tabla por patrón como mínimo. Escríbelos en palabras en el `momento` de cada fila `lector`; la frase exacta (`anuncio`) se copia en el paso 6, cuando ya existe la historia. Traduce cada momento a lo que diría VoiceOver o NVDA en español y apúntalo en `pruebasManuales`.
5. Escribe `<Nombre>.accesibilidad.ts` con el formato de [references/contrato.md](references/contrato.md).

Si las tres fuentes no coinciden (también en lo que se tiene que oír), pregunta en **una sola** ronda de `AskUserQuestion`, con tu propuesta como opción recomendada. Si se aprueba una desviación, apúntala en `desviaciones` con el nombre de quien la aprueba y la fecha. Si coinciden, sigue sin parar.

### 4. Dependencias y tokens

- `react-aria-components` ya está instalado. No añadas otras dependencias sin preguntar.
- Busca cada color, medida y estilo de texto de `get_design_context` en `src/tokens/tokens.css` (los comentarios llevan el nombre de Figma). Si falta alguno, para y pide que se cree en Figma y se sincronice `src/tokens/figma.json` con `npm run tokens`.

### 5. La componente

En `src/componentes/<Nombre>/`, siguiendo [plantillas/Boton/Boton.tsx](plantillas/Boton/Boton.tsx) y [Boton.css](plantillas/Boton/Boton.css):

- Envuelve el componente de React Aria del Índice. Si el Índice dice «— (span)», usa el elemento HTML que dice, sin React Aria.
- Props con los nombres del Índice. Las de React Aria (`isDisabled`, `onPress`, `isSelected`…) se pasan tal cual.
- Estados con los atributos de React Aria: `[data-hovered]` = Sobre, `[data-focus-visible]` = Foco, `[data-disabled]` = Deshabilitado, `[data-selected]`, `[data-invalid]`…
- Clase BEM con el sufijo `-ds` (`boton-ds`, `boton-ds--principal`) y la clase del estilo de texto de Figma (`.boton`, `.cuerpo-base`).
- Deshabilitado con sus colores propios, nunca con opacidad. Iconos con `aria-hidden="true"`.
- Las imágenes de ejemplo de Figma van en `src/componentes/<Nombre>/ejemplos/`, en tamaño para web (unos cientos de KB como mucho, no los originales). Los enlaces de imagen de Figma caducan a los 7 días: descárgalas, no las enlaces.
- Un comentario JSDoc en la componente y en cada prop: lo usa la tabla de Controls.
- Exporta desde `index.ts` y añade la línea al barril `src/componentes/index.ts` (créalo si no existe).

### 6. Historias

Sigue [references/historias.md](references/historias.md) y la plantilla [Boton.stories.tsx](plantillas/Boton/Boton.stories.tsx). Tiene que haber:

- Una historia por valor de cada propiedad `VARIANT` de Figma, con el mismo nombre (`Principal`, `Secundario`).
- Una por estado alcanzable con props (`Deshabilitado`, `Error`, `Seleccionado`…) y por propiedad booleana (`ConIcono`, con `name: 'Con icono'`).
- `Vacio` (`name: 'Vacío'`) si la componente tiene estado vacío.
- Una por fila del contrato de teclado, con `play`, `userEvent.tab()` o `userEvent.keyboard()` y `expect`.
- `MatrizVariantes` (todas las variantes por todos los estados que se pueden pintar) y `ModoOscuro` (`globals: { theme: 'oscuro' }`, con `tags: ['!dev']` para que no salga en el menú lateral).
- Lo que axe no mira: `Foco` llama a `expectAnilloDeFoco`, `MatrizVariantes` a `expectObjetivoMinimo` y, si hay iconos, una historia de lector a `expectDecorativos` (`src/componentes/_pruebas/accesibilidad.ts`).
- `TecladoMayusTab` en toda componente interactiva: Mayús+Tab va siempre en el contrato.
- Lo que oye un lector de pantalla: una historia `Lector…` por cada momento planificado en el paso 3, con `iniciarLector` y `lector.expectAnuncio` (`src/componentes/_pruebas/lector.ts`; ver [references/historias.md](references/historias.md#lector-de-pantalla)). Escribe primero la historia, ábrela en Storybook y compara la pestaña «Lector de pantalla» con lo planificado: si el contenido coincide, copia la frase exacta en `anuncio`; si falta o sobra algo, es un fallo de la componente (ver «Buenas prácticas» en [references/lector.md](references/lector.md)).

### 7. Página de especificación

Sigue [references/documentacion.md](references/documentacion.md), [Boton.ficha.ts](plantillas/Boton/Boton.ficha.ts) y [Boton.mdx](plantillas/Boton/Boton.mdx). Primero escribe `<Nombre>.ficha.ts` con los textos de la Ficha; el MDX solo la pinta. Comprueba con `npm run docs:agentes` que `docs/componentes/<Nombre>.md` sale completo: es lo que leerán los agentes de los proyectos que instalen la librería. Cinco apartados en el orden de la Ficha (Cabecera, Variantes, Anatomía, Uso, Accesibilidad) y Código al final. Los textos se escriben como en Figma: copia los de la Ficha y sigue `../crear-componente-figma/references/redaccion.md`.

### 8. Ver la componente

Abre Storybook con `preview_start` (configuración `storybook` de `.claude/launch.json`; si no está arrancado, pide a la usuaria `npm run storybook`). En la historia `Matriz` y en `Modo oscuro`:

- Compárala con la captura de Figma: tamaños, colores, espacios y textos.
- Navega solo con el teclado: el orden del foco y el anillo se ven bien.
- Abre la pestaña «Lector de pantalla»: muestra lo que anuncia cada paso del `play` y, después, lo que se anuncia mientras navegas a mano. Que cada anuncio tenga rol, nombre y estado, sin iconos ni textos sueltos.

### 9. Verificar

Repasa [references/checklist.md](references/checklist.md). Como mínimo, todo esto en verde:

```sh
node scripts/verificar-accesibilidad.mjs src/componentes/<Nombre>
npx storybook tools test run src/componentes/<Nombre>
npx tsc -b
npm run lint
```

Si axe da una violación de contraste, no cambies colores: pregunta, porque el diseño está en Figma.

Si has cambiado el verificador, las ayudas de `_pruebas` o esta plantilla, pasa también `npm run test:reglas` y `npm run test:puerta`: demuestran que cada regla sigue parando lo que tiene que parar.

### 10. Informar

Di en pocas líneas:

- Los archivos creados y el patrón APG que sigue, con su enlace.
- Las desviaciones aprobadas, si las hay.
- Qué comprueban las pruebas de lector (los momentos del contrato) y lo que el lector virtual encontró y se arregló o quedó como desviación.
- Las **pruebas manuales** del contrato que siguen pendientes (VoiceOver, NVDA, zoom): el lector virtual no los sustituye.
- Cualquier diferencia con Figma que hayas encontrado y no se haya resuelto.
- Y siempre: «Usa la skill /ui-review para ver las componentes cambiadas en Storybook».
