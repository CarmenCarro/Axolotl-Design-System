---
name: crear-componente-storybook
description: Receta para pasar una componente del Figma del Axolotl Design System a código React con React Aria y documentarla en Storybook, con la accesibilidad garantizada. Antes de escribir código lee en vivo su patrón de la APG (WAI-ARIA Authoring Practices), escribe un contrato de teclado y ARIA, y lo enseña para su aprobación; después crea la componente, una historia por variante y estado, una historia que prueba cada tecla, y una página de especificación con los cinco apartados de la Ficha de Figma. Úsala cuando pidan crear, pasar a código, implementar o documentar una componente en Storybook o en React.
---

# Crear una componente en Storybook

Esta skill hace lo contrario que `/crear-componente-figma`: lleva a código una componente que ya existe en Figma.

Archivo de Figma: [Axolotl Design System](https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System) · `fileKey` `4QaEIA6i3n4n0jaZVGMTNM`.

Una componente está terminada cuando tiene estos cinco archivos en `src/componentes/<Nombre>/` y pasan todas las comprobaciones del paso 9:

| Archivo | Qué es |
|---|---|
| `<Nombre>.accesibilidad.ts` | El **contrato de accesibilidad**: patrón APG, teclado, ARIA, WCAG, desviaciones y pruebas manuales. |
| `<Nombre>.tsx` + `index.ts` | La componente, sobre React Aria Components. |
| `<Nombre>.css` | Sus estilos, solo con tokens. |
| `<Nombre>.stories.tsx` | Una historia por variante y estado, una por fila de teclado, la Matriz y el Modo oscuro. |
| `<Nombre>.mdx` | La página «Especificación», con los cinco apartados de la Ficha de Figma. |

Ejemplo completo: [plantillas/Boton/](plantillas/Boton/). Copia su **forma**, nunca su diseño: los colores, medidas y textos salen siempre de Figma.

## Reglas que no se saltan

- **La APG va antes que el código.** No se escribe ni una línea de `.tsx` hasta que el contrato esté escrito a partir de la página de la APG **leída en esta sesión** y la usuaria lo haya aprobado. La memoria no vale: la APG cambia.
- **Toda fila de teclado se prueba.** Cada tecla del contrato tiene una historia con `play` que la pulsa y comprueba el resultado.
- **axe bloquea.** El `meta` de cada componente lleva `parameters: { a11y: { test: 'error' } }`. Nunca se baja ese nivel para que un test pase.
- **Mismos nombres que Figma** en la componente, sus props y sus valores (`variante="principal"`), con el nombre en código del Índice (`Boton`, `CampoTexto`).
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

### 3. Puerta APG: el contrato de accesibilidad

Sigue [references/apg.md](references/apg.md). En resumen:

1. Elige el patrón con la tabla de `apg.md`. Si dudas entre dos, lee los dos.
2. **Lee en vivo** la página del patrón y de las prácticas que apliquen (con `WebFetch` o con el agente `web-fetch`). Saca entero «Keyboard Interaction» y «WAI-ARIA Roles, States, and Properties», incluidas las teclas opcionales.
3. Lee la documentación de la base de React Aria y anota qué hace ella sola y qué tiene que hacer el componente (nombre accesible, `aria-describedby`, iconos…).
4. Compara las tres fuentes: APG, React Aria y el apartado Teclado de la Ficha de Figma.
5. Escribe `<Nombre>.accesibilidad.ts` con el formato de [references/contrato.md](references/contrato.md).

**Para y enseña el contrato** con `AskUserQuestion`, siempre, aunque no haya dudas. Incluye en la pregunta:

- El patrón, con su enlace.
- La tabla de teclado y la de ARIA.
- Los criterios WCAG.
- Las diferencias entre APG, React Aria y Figma, y qué propones para cada una.

Opciones: «Aprobado» (recomendada si no hay desviaciones) · «Cambiar algo». Sin un «Aprobado» no pasas al paso 4. Si se aprueba una desviación, apúntala en `desviaciones` con el nombre de quien la aprueba y la fecha.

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
- Un comentario JSDoc en la componente y en cada prop: lo usa la tabla de Controls.
- Exporta desde `index.ts` y añade la línea al barril `src/componentes/index.ts` (créalo si no existe).

### 6. Historias

Sigue [references/historias.md](references/historias.md) y la plantilla [Boton.stories.tsx](plantillas/Boton/Boton.stories.tsx). Tiene que haber:

- Una historia por valor de cada propiedad `VARIANT` de Figma, con el mismo nombre (`Principal`, `Secundario`).
- Una por estado alcanzable con props (`Deshabilitado`, `Error`, `Seleccionado`…) y por propiedad booleana (`ConIcono`, con `name: 'Con icono'`).
- Una por fila del contrato de teclado, con `play`, `userEvent.tab()` o `userEvent.keyboard()` y `expect`.
- `MatrizVariantes` (todas las variantes por todos los estados que se pueden pintar) y `ModoOscuro` (`globals: { theme: 'oscuro' }`, con `tags: ['!dev']` para que no salga en el menú lateral).
- Lo que axe no mira: `Foco` llama a `expectAnilloDeFoco` y `MatrizVariantes` a `expectObjetivoMinimo` (`src/componentes/_pruebas/accesibilidad.ts`).

### 7. Página de especificación

Sigue [references/documentacion.md](references/documentacion.md) y [Boton.mdx](plantillas/Boton/Boton.mdx). Cinco apartados en el orden de la Ficha (Cabecera, Variantes, Anatomía, Uso, Accesibilidad) y Código al final. Los textos se escriben como en Figma: copia los de la Ficha y sigue `../crear-componente-figma/references/redaccion.md`.

### 8. Ver la componente

Abre Storybook con `preview_start` (configuración `storybook` de `.claude/launch.json`; si no está arrancado, pide a la usuaria `npm run storybook`). En la historia `Matriz` y en `Modo oscuro`:

- Compárala con la captura de Figma: tamaños, colores, espacios y textos.
- Navega solo con el teclado: el orden del foco y el anillo se ven bien.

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
- Las **pruebas manuales** del contrato que siguen pendientes (lector de pantalla, zoom): los tests no las cubren.
- Cualquier diferencia con Figma que hayas encontrado y no se haya resuelto.
- Y siempre: «Usa la skill /ui-review para ver las componentes cambiadas en Storybook».
