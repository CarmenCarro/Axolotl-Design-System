# Componente maestro

Referencia: el set `Botón` (`211:1434`) de la página `↳ Botón`.

## Colocación

- El maestro va **encima** de la ficha, en la misma página: `x = 0` e `y` negativa, con unos 80 px de aire hasta la ficha. La Nota de la ficha lo dice: «El componente maestro está arriba de esta ficha, en la misma página.»
- Si la página tiene varios componentes (Etiqueta y Estado de adopción), van en fila, de izquierda a derecha, en el mismo orden en que salen en la ficha. Entonces la Nota va en plural: «Los componentes maestros están arriba de esta ficha, en la misma página.»
- Un componente sin variantes es un `COMPONENT` suelto, como `Etiqueta`.

## El set de variantes

- Tipo `COMPONENT_SET`, con el nombre de Figma: `Botón`, `Estado de adopción`.
- Fondo `Color/Fondos/Neutro/Sutil` y radio `radio/tarjeta`. Sin borde.
- Cuadrícula: una fila por `Variante` y una columna por `Estado`, con un margen de 24 y un paso regular. En el Botón, las columnas van cada 200 y las filas cada 80.
- `description` en el set, nunca en una variante. Dice para qué sirve, cuándo usar cada variante y una medida clave. Ejemplo: «Lanza una acción… Principal para la acción más importante de la pantalla (una sola)… Alto mínimo 44 px.»

## Nombres de las propiedades

| Tipo | Nombre | Valores o uso |
|---|---|---|
| VARIANT | `Variante` | Variantes visuales: Principal, Secundario, Neutro… |
| VARIANT | `Estado` | `Normal`, `Sobre`, `Foco`, `Deshabilitado`, en este orden. Añade solo los que tengan sentido. Los estados de dominio usan su texto real: `Buscando familia`, `Adoptado`. |
| TEXT | `Texto` | El texto visible, enlazado a la capa `texto`. |
| BOOLEAN | `Con icono` | Muestra u oculta la capa `icono`. Figma no aplica el valor por defecto a las capas: si es `false`, pon también `visible = false` en la capa de cada variante. |
| INSTANCE_SWAP | `Icono` | Cuando hay que poder cambiar el icono. |

- Las variantes se llaman `Propiedad=Valor, Propiedad=Valor`. Por ejemplo: `Variante=Principal, Estado=Normal`.
- Las capas internas van en minúscula y describen su papel: `icono`, `texto`, `contenedor`.

## Tokens dentro del componente

Todo va ligado con `setBoundVariable` o `setBoundVariableForPaint`:

| Propiedad | Variable |
|---|---|
| Padding y gap | `espacio/*`. En el Botón: `espacio/5` a los lados, `espacio/3` arriba y abajo, y `espacio/2` de gap. |
| Radio, en las cuatro esquinas | `radio/control` en controles, `radio/tarjeta` en tarjetas, `radio/completo` en chips. |
| `minHeight` de todo lo interactivo | `objetivo/minimo` (44 px). |
| Ancho del borde | `borde/ancho` (1) o `borde/ancho-fuerte` (2). Las barras de acento (borde izquierdo del Aviso, línea superior del Pie) llevan `borde/ancho-acento` (4). |
| Sombra de una capa flotante | Color ligado a `Color/Sombra` con `setBoundVariableForEffect`. Por ejemplo, la lista abierta del Selector. |
| Relleno, borde y texto | Rol semántico (`Color/Texto/…`, `Color/Fondos/…`, `Color/Bordes/…`) o grupo propio `Color/UI/<Componente>/…`. |
| Texto | Estilo de texto: `Botón`, `Enlace`, `Etiqueta`, `Cuerpo/Base`… |

## Estados

- **Sobre:** cambia solo el color: un tono más oscuro del mismo rol o la variable `…/Sobre`.
- **Foco:** dos efectos `DROP_SHADOW` con offset 0 y desenfoque 0:
  - spread 2, color `Color/Fondos/Neutro/Base`: es la separación (`foco/separacion`);
  - spread 5, color `Color/Bordes/Foco`: es el anillo de 3 px (`foco/ancho`).

  Liga el color de los dos efectos con `setBoundVariableForEffect`.
- **Deshabilitado:** colores propios (`…/Deshabilitado`), nunca opacidad. Solo se usa cuando la acción no existe, nunca para validar.
- **Error**, en campos: borde y texto de ayuda con `Color/Bordes/Semánticos/Error` y `Color/Texto/Semántica/Error`, más un icono.

## Iconos

Usa instancias del set `Icono` (`2042:124`, página `Componentes`): iconos de [Lucide](https://lucide.dev), de línea, de `icono/tamano/base` (24) con trazo `icono/peso/medio` (1,5); en etiquetas y estados, `icono/tamano/pequeño` (16) con trazo `icono/peso/regular` (1). Elige el icono en la variante `Nombre`, con el nombre de Lucide (`circle-check`, `search`, `chevron-down`…), que es también la prop `nombre` de `<Icono>` en código. El color del trazo es el del texto que acompaña, **también en los iconos ocultos** (por ejemplo, el del Botón con «Con icono» desactivado). En los scripts de `use_figma`, pon `figma.skipInvisibleInstanceChildren = false`: si no, el interior de las instancias ocultas no se ve y no se revisa ni se cambia. Si falta un icono, añade una variante con su SVG de Lucide y la línea correspondiente en `src/componentes/Icono/iconos.ts`. Es decorativo: en código lleva `aria-hidden="true"`.

## Medidas fijas

Solo pueden tener tamaño fijo, sin token, las piezas de geometría que no se estiran: los iconos (24) y piezas como el pomo del Interruptor (círculo de 24). Lo demás crece con su padding ligado a tokens. Por ejemplo, el ancho del riel sale de `espacio/1` + pomo + `espacio/5`.

## Contraste

Antes de cerrar el maestro, calcula el contraste de cada combinación de texto y fondo, de borde y fondo, de pomo o icono y su fondo, y de foco y fondo. Hazlo en **Light** y en **Dark**:

- Los roles de `Semanticos` tienen un solo modo y son alias de `Primitivos`. Sigue el alias hasta `Primitivos` y lee `valuesByMode` de los modos Light y Dark.
- Aplica la fórmula de luminancia relativa de WCAG.
- Mínimos: 4,5:1 en texto y 3:1 en bordes, iconos, pomos y foco. Deshabilitado está exento.
- Si alguna combinación no llega, para y propón otro rol.
- Escribe los resultados en la tarjeta Estados de la ficha (por ejemplo, «Riel y pomo pasan 3:1 (1.4.11)»).
