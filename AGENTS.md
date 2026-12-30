# Instrucciones para agentes

## Reglas del sistema de diseño

- El diseño es la fuente de verdad y está en Figma: [Axolotl Design System](https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System).
- Usa siempre los mismos nombres que en Figma, tanto en los tokens como en los componentes y en sus propiedades.
- Solo se usan tokens: nada de valores en crudo ni medidas escritas a mano.
- Si el código y Figma no coinciden, pregunta antes de cambiar nada.

## Componentes en Figma

Para crear una componente nueva en Figma, invoca `/crear-componente-figma` antes de tocar el archivo. La skill crea la página `↳ Nombre`, el componente maestro, la Ficha del componente con sus cinco apartados y la fila en el Índice de componentes, siempre con el mismo patrón. Pasarla a código es un paso posterior y sigue las reglas de Storybook de abajo.

## Skills

Las skills viven en `.claude/skills`. `.agents/skills`, donde las buscan otros agentes, es un enlace a esa carpeta: edita solo la primera.

## Componentes en código

Para pasar una componente de Figma a código y a Storybook, invoca `/crear-componente-storybook` antes de tocar ningún archivo. La skill escribe el contrato de accesibilidad (`Nombre.accesibilidad.ts`) a partir del patrón de la APG (WAI-ARIA Authoring Practices) antes de escribir código. Después crea la componente sobre React Aria, sus historias y su página de especificación.

- Ninguna componente está terminada sin su contrato APG y sin una historia con `play` por cada tecla del contrato.
- Las historias de componentes llevan `parameters: { a11y: { test: 'error' } }`: una violación de axe hace fallar el test.
- Lo que axe no mira se prueba en los `play` con `expectAnilloDeFoco`, `expectObjetivoMinimo` y, si hay iconos, `expectDecorativos` (`src/componentes/_pruebas/accesibilidad.ts`). En los elementos pegados dentro de una lista, como las opciones del Selector, el anillo va por dentro y se prueba con `expectAnilloInterior`.
- Lo que oye un lector de pantalla se prueba con el lector virtual: cada fila `lector` del contrato tiene una historia que la comprueba con `iniciarLector` y `lector.expectAnuncio` (`src/componentes/_pruebas/lector.ts`). La transcripción se ve en la pestaña «Lector de pantalla» de Storybook (`.storybook/lector/`).
- `npm run a11y:contratos` comprueba todo esto en `src/componentes/`.
- Si cambias el verificador o la plantilla de la skill, pasa `npm run test:reglas` y `npm run test:puerta`.

## Documentación del paquete para agentes

La librería se publica en npm como `@axolotl-ds/react` y lleva su documentación dentro (`docs/` y `skills/`), para los agentes de los proyectos que la instalan. No se escribe a mano: `npm run docs:agentes` (`scripts/generar-docs-agentes.mjs`) la genera a partir de `Nombre.ficha.ts`, `Nombre.accesibilidad.ts`, las props de `Nombre.tsx`, `src/tokens/figma.json`, las páginas de Fundamentos y la sección «Usar la librería en otro proyecto» del README.

- Los textos de la página de especificación van en `Nombre.ficha.ts`; el MDX solo los pinta. Así Storybook y los agentes leen lo mismo.
- Si añades un bloque JSX a una página de Fundamentos, dale su traducción a Markdown en `BLOQUES` del generador: sin ella, falla.
- Las Agent Skills del paquete se escriben en `agentes/skills/`.

## Auditoría de accesibilidad

Cuando la usuaria pida auditar o revisar la accesibilidad de una componente, lanza el subagente `auditor-accesibilidad` (`.claude/agents/auditor-accesibilidad.md`). Revisa la componente de forma independiente y con el contexto limpio, en código, en Figma o en ambos.

- Pásale **solo** el nombre de la componente y el alcance (código, Figma o ambos). Nada de qué se hizo, por qué ni qué está ya comprobado: eso es justo el sesgo que se quiere evitar.
- Es de solo lectura: no tiene terminal ni herramientas de escritura, y `scripts/hooks/auditor-solo-lectura.mjs` bloquea todo lo demás. No le des más herramientas.
- No arregla nada. Quien construye lee el informe y arregla. Para volver a auditar, lanza un auditor nuevo, no le escribas al anterior.
- Para que pueda mirar Storybook, arranca antes `storybook-worktree` con `preview_start`.
- Enseña el informe a la usuaria tal cual, con su veredicto y lo que no pudo comprobar.
- Si cambias el hook, pasa `npm run test:auditor`.

## Auditoría de fidelidad con Figma

Cuando la usuaria pida comparar una componente con Figma o revisar su fidelidad al diseño, lanza el subagente `auditor-fidelidad` (`.claude/agents/auditor-fidelidad.md`). Compara la página `↳ Nombre` de Figma (Ficha, maestro y fila del Índice) con el código y Storybook: nombres, props, variantes, estados, tokens, medidas, textos e imágenes.

- Las mismas reglas que el auditor de accesibilidad: pásale **solo** el nombre de la componente, es de solo lectura (comparte el hook `auditor-solo-lectura.mjs`), no arregla nada y, para volver a auditar, se lanza uno nuevo.
- No decide qué lado tiene razón: dice de qué lado parece estar el error. Antes de cambiar nada por su informe, pregunta a la usuaria (regla «si el código y Figma no coinciden, pregunta»).
- Para que pueda mirar Storybook, arranca antes `storybook-worktree` con `preview_start`.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->

## Enseñar el resultado

Después de cada cambio que se vea (componente, historia, estilo, tema o token), enseña a la usuaria cómo quedó en el panel del navegador de la app. No basta con comprobarlo tú, describirlo ni dar capturas en el texto.

1. Arranca el Storybook de la copia en la que trabajas con `preview_start` y la configuración `storybook-worktree` de `.claude/launch.json` (puerto 6008). La configuración `storybook` (puerto 6006) se conecta a un Storybook ya arrancado, que puede ser de otra copia y no tener tus cambios.
2. Abre la página o la historia que has cambiado, con el tema o el estado que importe (por ejemplo `&globals=theme:oscuro`), y muestra el panel del navegador.
3. No pares ese servidor al terminar: la usuaria tiene que poder mirarlo.
4. Di qué página está abierta, qué debería ver y si el cambio ya está en Vercel o solo en local.
