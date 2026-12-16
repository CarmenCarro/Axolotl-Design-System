# Checklist final

## Componente

- [ ] Nombre en código, props y valores iguales que en el Índice y la Ficha de Figma.
- [ ] Base de React Aria del Índice, o el elemento HTML que diga.
- [ ] Iconos con `aria-hidden="true"`. Nombre accesible del texto visible, o `aria-label` si solo hay icono.
- [ ] Todo lo interactivo mide al menos `--objetivo-minimo` de alto (y de ancho si es cuadrado).
- [ ] Foco con `--foco-ancho`, `--foco-separacion` y `--color-bordes-foco`.
- [ ] Deshabilitado con colores propios, sin opacidad.
- [ ] El CSS solo usa `var(--…)`.
- [ ] La componente está en `src/componentes/index.ts`.

## Historias

- [ ] Una historia por variante, por estado y por fila de teclado.
- [ ] `parameters.a11y.test: 'error'` en el meta.
- [ ] `MatrizVariantes` y `ModoOscuro`.
- [ ] Las historias de teclado empiezan sin foco y buscan por rol y nombre.
- [ ] `Foco` llama a `expectAnilloDeFoco` y `MatrizVariantes` a `expectObjetivoMinimo`.

## Documentación

- [ ] Cinco apartados en el orden de la Ficha, más Código.
- [ ] Los textos son los de la Ficha.
- [ ] La sección Accesibilidad tiene los textos de la Ficha.
- [ ] Se ve bien en claro y en oscuro, sin nada cortado.

## Comprobaciones

- [ ] `npx storybook tools test run src/componentes/<Nombre>` en verde, sin violaciones de accesibilidad.
- [ ] `npx tsc -b` y `npm run lint` sin errores.
- [ ] He navegado la Matriz solo con el teclado y la he comparado con la captura de Figma.
- [ ] He dicho qué pruebas manuales quedan pendientes y he recordado `/ui-review`.
