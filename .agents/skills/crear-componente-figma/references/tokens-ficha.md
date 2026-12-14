# Medidas de la ficha → tokens

La **Plantilla de ficha** ya tiene todas estas medidas ligadas a tokens (247 enlaces), y lo que se duplica de ella hereda los enlaces. Usa esta tabla solo si creas una capa nueva desde cero. Se liga con `setBoundVariable` en `paddingTop`, `paddingRight`, `paddingBottom`, `paddingLeft`, `itemSpacing`, `counterAxisSpacing`, los cuatro `…Radius` y los cuatro `stroke…Weight`.

Desde el 13 de diciembre de 2026 todos los maestros, todas las fichas y el Índice tienen sus medidas ligadas. Si algo nuevo llega con medidas escritas a mano, pásale [scripts/ligar-medidas.js](../scripts/ligar-medidas.js), página por página y de una en una. Liga cada medida al token de la tabla de equivalencias de abajo y devuelve en `sinEquivalencia` lo que no encaja. Eso se decide con la usuaria antes de tocarlo.

## Equivalencias para medidas sin token exacto

Decididas con la usuaria el 13 de diciembre de 2026: cada medida va al token más cercano y, si hay empate, al de arriba.

| Propiedad | Valor en px → token |
|---|---|
| padding y gap | 2, 4 → `espacio/1` · 6, 8 → `espacio/2` · 10, 12 → `espacio/3` · 16 → `espacio/4` · 20, 24 → `espacio/5` · 32 → `espacio/6` · 40, 48, 56 → `espacio/7` · 64, 80 → `espacio/8` |
| radio | 4, 6, 8 → `radio/control` · 12 → `radio/tarjeta` · 999 → `radio/completo`. Las piezas redondas (el círculo del radio) van a `radio/completo`. |
| ancho de borde | 1 → `borde/ancho` · 2, 3 → `borde/ancho-fuerte` · 4 → `borde/ancho-acento`, solo para barras de acento |
| alto mínimo | 44 → `objetivo/minimo` |

Valores de los tokens: `espacio/1` 4 · `espacio/2` 8 · `espacio/3` 12 · `espacio/4` 16 · `espacio/5` 24 · `espacio/6` 32 · `espacio/7` 48 · `espacio/8` 64 · `radio/control` 8 · `radio/tarjeta` 12 · `radio/completo` 999 · `borde/ancho` 1 · `borde/ancho-fuerte` 2 · `borde/ancho-acento` 4.

| Capa | Propiedad | Valor actual | Token |
|---|---|---|---|
| Ficha del componente | padding | 64 | `espacio/8` |
| Ficha del componente | gap entre apartados | 56 | `espacio/7` (48)* |
| Apartado (Variantes, Uso…) | gap del título al contenido | 16 | `espacio/4` |
| Cabecera | gap | 12 | `espacio/3` |
| Título (nombre + chip) | gap | 16 | `espacio/4` |
| Estado (chip) | padding | 4 / 10 | `espacio/1` / `espacio/3` (12)* |
| Estado (chip), número | radio | 999 | `radio/completo` |
| Nota | padding | 8 / 16 | `espacio/2` / `espacio/4` |
| Nota, celda de la Matriz, código | radio | 8 | `radio/control` |
| Matriz | gap entre filas y columnas | 8 / 16 | `espacio/2` / `espacio/4` |
| Celda de la Matriz | padding | 24 / 16 | `espacio/5` / `espacio/4` |
| Anatomía | gap | 48 | `espacio/7` |
| señal · línea | ancho × largo | 1 × 24 | `borde/ancho` × `espacio/5` (y `espacio/4` para cruzar el margen de una tarjeta) |
| Lienzo | padding | 64 | `espacio/8` (aire para las señales) |
| Lienzo, Haz, No hagas, tarjetas de la guía | radio | 12 | `radio/tarjeta` |
| Leyenda | gap | 16 | `espacio/4` |
| Haz, No hagas, tarjetas de la guía | padding / gap | 24 / 12 | `espacio/5` / `espacio/3` |
| cabecera de Haz y No hagas | gap | 8 | `espacio/2` |
| Uso, guía | gap | 24 | `espacio/5` |
| tecla (chip) | padding | 2 / 8 | `espacio/1` (4)* / `espacio/2` |
| tecla (chip) | radio | 6 | `radio/control` (8)* |
| código | padding | 12 / 16 | `espacio/3` / `espacio/4` |
| Tarjetas de la guía | ancho del borde | 1 | `borde/ancho` |

Los anchos fijos de la retícula (1600, 1472, 176, 640, 724, 150) son de maquetación de la ficha, no del componente, y no tienen token.

\* Valores sin token exacto, decididos con la usuaria el 12 de diciembre de 2026 al crear la plantilla:

- gap entre apartados: 56 → `espacio/7` (48)
- padding horizontal del chip Estado: 10 → `espacio/3` (12)
- radio del chip tecla: 6 → `radio/control` (8)
- padding vertical del chip tecla: 2 → `espacio/1` (4)
