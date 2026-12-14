# Checklist final

## Estructura

- [ ] La página `↳ Nombre` existe y está entre la última `↳ …` y `Plantillas`.
- [ ] El maestro está encima de la ficha (`y` negativa) y tiene `description`.
- [ ] La ficha está en (0, 0), mide 1600 de ancho y tiene los cinco apartados en orden: Cabecera, Variantes, Anatomía, Uso, Accesibilidad y código.
- [ ] Los nombres de capa coinciden con los de `↳ Botón` (compara con `get_metadata`).
- [ ] Cada parte de la Leyenda de Anatomía tiene su señal en el Lienzo (número y línea guía), sin tapar el componente.
- [ ] No queda ningún hueco de la plantilla: ni textos ni nombres de capa entre [corchetes], ni ningún «[Instancia]».
- [ ] La Plantilla de ficha de la página `Plantillas` sigue intacta.

## Maestro

- [ ] Las propiedades se llaman `Variante`, `Estado`, `Texto`, `Con icono`… y las variantes, `Propiedad=Valor, Propiedad=Valor`.
- [ ] La Matriz tiene una celda por cada combinación de variante y estado que existe en el set.
- [ ] Todo lo interactivo tiene `minHeight` ligado a `objetivo/minimo`.
- [ ] El foco son dos sombras con el color ligado (`Fondos/Neutro/Base` y `Bordes/Foco`).
- [ ] El contraste es de 4,5:1 en texto y 3:1 en bordes, iconos y foco, en Light y en Dark.

## Tokens

- [ ] `scripts/auditar-ficha.js` devuelve `sinToken: []` para el set y para la ficha. La única excepción es el texto en Roboto Mono del bloque `código`.
- [ ] Si se han creado variables nuevas, la usuaria las ha aprobado y sabe que tiene que sincronizar `src/tokens/figma.json`.

## Índice y textos

- [ ] La fila del Índice está antes de `Icono`, con las cinco celdas rellenas.
- [ ] Las props del Índice coinciden con las de «En código».
- [ ] Los textos siguen [redaccion.md](redaccion.md) y citan los criterios WCAG con su número.
- [ ] La captura de la ficha no tiene textos cortados ni capas que se solapen.
- [ ] No queda ningún `placeholder = true`.
