# Checklist final

## Componente

- [ ] Nombre en código, props y valores iguales que en el Índice y la Ficha de Figma.
- [ ] Base de React Aria del Índice, o el elemento HTML que diga.
- [ ] Deshabilitado con colores propios, sin opacidad.
- [ ] El CSS solo usa `var(--…)`.
- [ ] La componente está en `src/componentes/index.ts`.

## Historias

- [ ] Una historia por variante y por estado.
- [ ] `MatrizVariantes` y `ModoOscuro`.

## Documentación

- [ ] Cinco apartados en el orden de la Ficha, más Código.
- [ ] Los textos son los de la Ficha.
- [ ] La sección Accesibilidad tiene los textos de la Ficha.
- [ ] Se ve bien en claro y en oscuro, sin nada cortado.

## Comprobaciones

- [ ] `npx storybook tools test run src/componentes/<Nombre>` en verde.
- [ ] `npx tsc -b` y `npm run lint` sin errores.
- [ ] He comparado la Matriz con la captura de Figma.
- [ ] He recordado `/ui-review`.
