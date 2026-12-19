# Checklist final

## Contrato

- [ ] El patrón APG sale de la tabla de `apg.md` o de su página.
- [ ] El contrato tiene todas las teclas y todos los roles, estados y propiedades de esa página, o están en `desviaciones`.
- [ ] Si la APG, React Aria y Figma no coincidían, lo he preguntado antes de escribir código.
- [ ] Cada desviación tiene motivo y quién la aprobó.
- [ ] He planificado las filas `lector` con `lector.md` antes de escribir código: una por cada tecla que mueve el foco o cambia un estado, y todo rol, estado y propiedad de `aria` se oye en alguna.
- [ ] Cubren al menos lo de la tabla de su patrón en `lector.md` (foco, error, deshabilitado, seleccionado, abrir, elegir, regiones vivas).
- [ ] Lo decorativo no se oye (`lector.expectSinAnuncio` y `expectDecorativos`) y las colecciones dicen la posición.
- [ ] Si es interactiva, el contrato tiene la fila «Mayús+Tab».
- [ ] `pruebasManuales` tiene la frase esperada en español con VoiceOver y NVDA para cada momento.

## Componente

- [ ] Nombre en código, props y valores iguales que en el Índice y la Ficha de Figma.
- [ ] Base de React Aria del Índice, o el elemento HTML que diga.
- [ ] Iconos con `aria-hidden="true"`. Nombre accesible del texto visible, o `aria-label` si solo hay icono.
- [ ] Todo lo interactivo mide al menos `--objetivo-minimo` de alto (y de ancho si es cuadrado).
- [ ] Foco con `--foco-ancho`, `--foco-separacion` y `--color-bordes-foco`.
- [ ] Deshabilitado con colores propios, sin opacidad.
- [ ] Las imágenes son las de Figma, descargadas en `ejemplos/` y en tamaño para web.
- [ ] Si puede quedarse sin contenido, tiene el estado vacío de Figma y la historia `Vacio`.
- [ ] El CSS solo usa `var(--…)`.
- [ ] La componente está en `src/componentes/index.ts`.

## Historias

- [ ] Una historia por variante, por estado y por fila de teclado.
- [ ] `parameters.a11y.test: 'error'` en el meta.
- [ ] `MatrizVariantes` y `ModoOscuro`.
- [ ] Las historias de teclado empiezan sin foco y buscan por rol y nombre.
- [ ] `Foco` llama a `expectAnilloDeFoco` y `MatrizVariantes` a `expectObjetivoMinimo`.
- [ ] `TecladoMayusTab` vuelve a la componente con `userEvent.tab({ shift: true })`.
- [ ] Si tiene iconos, una historia de lector llama a `lector.expectSinAnuncio('img')` y a `expectDecorativos`.
- [ ] Cada fila `lector` tiene su historia con `iniciarLector` y `lector.expectAnuncio` con la frase exacta.
- [ ] He leído la pestaña «Lector de pantalla» y su contenido coincide con lo planificado. Lo que no coincidía lo he arreglado o apuntado como desviación, no copiado.

## Documentación

- [ ] `<Nombre>.ficha.ts` con los textos de la Ficha, y el MDX la pinta sin textos propios.
- [ ] `npm run docs:agentes` genera `docs/componentes/<Nombre>.md` completo (props, variantes, uso, contrato).
- [ ] Cinco apartados en el orden de la Ficha, más Código.
- [ ] Los textos son los de la Ficha.
- [ ] La sección Accesibilidad sale del contrato.
- [ ] Se ve bien en claro y en oscuro, sin nada cortado.

## Comprobaciones

- [ ] `node scripts/verificar-accesibilidad.mjs src/componentes/<Nombre>` en verde.
- [ ] `npx storybook tools test run src/componentes/<Nombre>` en verde, sin violaciones de accesibilidad.
- [ ] `npx tsc -b` y `npm run lint` sin errores.
- [ ] He navegado la Matriz solo con el teclado y la he comparado con la captura de Figma.
- [ ] He dicho qué pruebas manuales quedan pendientes y he recordado `/ui-review`.
