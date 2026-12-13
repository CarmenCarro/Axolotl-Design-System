---
name: crear-componente-figma
description: Receta para crear una componente nueva en el Figma del Axolotl Design System con el patrón de siempre. Crea la página «↳ Nombre», el componente maestro con sus variantes y tokens, la Ficha del componente (Cabecera, Variantes, Anatomía, Uso, Accesibilidad y código) y su fila en el Índice de componentes. Úsala cuando pidan crear, añadir, diseñar o documentar una componente (o un componente) en Figma o en el sistema de diseño.
---

# Crear una componente en Figma

Archivo: [Axolotl Design System](https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System) · `fileKey` `4QaEIA6i3n4n0jaZVGMTNM`.

Una componente está terminada cuando existen estas cuatro piezas, con la misma estructura que las de `↳ Botón`:

1. Una página `↳ Nombre`.
2. El componente maestro encima de la ficha.
3. La **Ficha del componente**, con sus cinco apartados.
4. Una fila en el **Índice de componentes** de la página `Componentes`.

Esta skill solo trabaja en Figma. El código y Storybook van después, con `/component-docs` y `/write-stories` (ver AGENTS.md).

## Reglas que no se saltan

- **Mismos nombres en todas partes:** Figma, ficha, índice y props. Las propiedades y variantes van en español, con mayúscula inicial. El nombre en código va en PascalCase y sin tildes (`CampoTexto`).
- **Solo tokens:** cada color, espacio, radio, alto mínimo y texto va ligado a una variable o a un estilo de texto. Nada de hex ni de medidas en crudo. Medidas de la ficha: [references/tokens-ficha.md](references/tokens-ficha.md).
- **Si falta un token, o el código y Figma no coinciden, pregunta antes de crear o cambiar nada.**
- **Accesibilidad WCAG 2.2 AA:** objetivo mínimo de 44 px (`objetivo/minimo`), foco visible, contraste 4,5:1 en texto y 3:1 en bordes y foco, en Light y en Dark.

## Pasos

### 1. Briefing

Reúne estos datos antes de abrir Figma:

| Dato | Ejemplo (Botón) |
|---|---|
| Nombre en Figma | Botón |
| Propósito, y cuándo usar otra componente | Lanza una acción… Si lleva a otra página, usa Enlace. |
| Variantes y estados | Variante: Principal · Secundario · Neutro. Estado: Normal · Sobre · Foco · Deshabilitado |
| Propiedades | Texto (texto), Con icono (booleana) |
| Partes de la anatomía | Icono, Texto, Contenedor |
| Nombre en código, base React Aria y props | `Boton` · `Button` · `variante`, `icono`, `isDisabled`, `onPress`, `children` |
| Teclado | Tab: lleva el foco. Intro o Espacio: lo activa. |

Saca lo que puedas de la petición y de componentes parecidas. Lo que falte, pregúntalo en **una sola** ronda de `AskUserQuestion`, con una propuesta como opción recomendada. No inventes nombres sin confirmarlos.

### 2. Preparación

- Carga las skills `figma-use` y `figma-generate-library`; la primera es obligatoria antes de cualquier `use_figma`.
- Llama a `create_session` con el `fileKey` y reutiliza el `sessionId` en todas las llamadas.
- Si el cambio es grande o la usuaria lo pide, trabaja en una rama de Figma (`create_branch`).

### 3. Inspeccionar

Ejecuta [scripts/inspeccionar.js](scripts/inspeccionar.js) con `use_figma`. Devuelve:

- Las páginas, y si `↳ Nombre` ya existe.
- La **Plantilla de ficha**, en la página `Plantillas`.
- Las colecciones de variables y los estilos de texto.

Si la componente ya existe, para y pregunta si hay que actualizarla.

Busca también si **otra componente ya resuelve lo mismo**. Mira el Índice y busca en las páginas `↳` capas y textos con las palabras del propósito: por ejemplo, la Cabecera ya cambiaba de modo con un Botón con `aria-pressed`. Si hay solapamiento, inclúyelo en la ronda de preguntas del briefing: ¿la sustituye, convive con ella o no hace falta crearla?

### 4. Tokens propios

Usa primero los roles semánticos (`Color/Texto/*`, `Color/Fondos/*`, `Color/Bordes/*`). Si la componente necesita un grupo propio como `Color/UI/Botón/*`, **propón los nombres y los alias y espera un sí** antes de crearlos.

Después de crear variables, recuerda a la usuaria que tiene que sincronizar `src/tokens/figma.json` y ejecutar `npm run tokens`.

### 5. Página

Crea la página `↳ Nombre`, con la flecha `↳` y un espacio, y colócala detrás de la última página `↳ …`, antes de `Plantillas` y `Pantallas`.

### 6. Componente maestro

Sigue [references/maestro.md](references/maestro.md):

- Variantes con auto-layout y tokens.
- `combineAsVariants`.
- Propiedades con los nombres de siempre.
- Foco con dos sombras ligadas a variables.
- `description` en el set.
- Colocado encima de la ficha, con `y` negativa.

Comprueba el contraste de cada variante en Light y Dark.

### 7. Ficha del componente

Sigue [references/ficha.md](references/ficha.md) y los textos de [references/redaccion.md](references/redaccion.md).

- **Duplica la Plantilla de ficha**: el frame «Plantilla de ficha» de la página `Plantillas` (`2020:3`; si ese id ya no existe, búscalo por nombre). Muévelo a la página nueva con `clone()` y `appendChild`, colócalo en (0, 0) y renómbralo «Ficha del componente». No edites nunca la plantilla original ni dibujes la ficha desde cero. La plantilla ya trae todos los estilos, variables y nombres de capa, y todas sus medidas están ligadas a tokens.
- Cambia **cada texto entre [corchetes]** por el contenido real, y renombra con el mismo texto las capas que tengan nombre entre corchetes (`[Estado 1]` → `Normal`, `[Variante 1] [Estado 1]` → `Principal Normal`).
- Cambia cada texto «[Instancia]» por una instancia del set nuevo, en la misma posición. La celda ya centra su contenido.
- ¿Necesitas más filas, columnas, partes, teclas o viñetas? Duplica una de las que ya hay: así hereda los tokens. Borra las que sobren. Con varios componentes, duplica la `Matriz` y pon delante un `Título/3` con el nombre de cada uno.
- Si añades una capa nueva desde cero, liga sus medidas según [references/tokens-ficha.md](references/tokens-ficha.md).
- Trabaja de arriba abajo: pon `placeholder = true` en cada apartado mientras lo rellenas y quítalo al terminarlo.
- Cada llamada devuelve los ids que crea o cambia. Antes de crear algo, búscalo por nombre: así un reintento no duplica nada.

### 8. Índice de componentes

En la página `Componentes`, frame «Índice de componentes» → `tabla`:

- Duplica una fila de componente y renómbrala con el nombre de Figma.
- Rellena las cinco celdas: Componente en Figma · Nombre en código · Props · Base en React Aria · Página.
- Insértala justo antes de la fila `Icono`, que va siempre la última.

Formato de cada celda: [references/ficha.md](references/ficha.md#índice-de-componentes).

### 9. Verificar

Repasa [references/checklist.md](references/checklist.md). Como mínimo:

- `get_metadata` de la página nueva comparado con `↳ Botón`: mismos apartados, mismo orden, mismos nombres de capa.
- [scripts/auditar-ficha.js](scripts/auditar-ficha.js) devuelve `sinToken: []` y `huecos: []` para la ficha y para el maestro.
- Una captura (`get_screenshot`) de la ficha: sin textos cortados ni solapes. Si arreglas algo, haz una captura más y para.

### 10. Informar

Di en pocas líneas:

- El enlace a la página nueva: `…?node-id=<id de la página con guion>`.
- Las variantes y propiedades creadas.
- Los tokens nuevos, si los hay, y que hay que sincronizar `figma.json`.
- Lo pendiente: pasar la componente a código con `/component-docs` y `/write-stories`.
