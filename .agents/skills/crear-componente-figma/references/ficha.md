# Ficha del componente

La ficha nueva sale siempre de la **Plantilla de ficha** (página `Plantillas`, frame `2020:3`), que ya tiene esta estructura con huecos entre [corchetes]. Este documento explica qué va en cada hueco. Ejemplos rellenos: la ficha de `↳ Botón` (`212:2`) y, con varios componentes, la de `↳ Etiqueta y estado` (`218:22`).

Los nombres de capa de esta página son los de Figma, al pie de la letra. Los estilos de texto se escriben como en Figma (`Título/1`). Los colores se escriben sin el prefijo `Color/`.

## Marco

- Frame `Ficha del componente` en (0, 0), de **1600** de ancho y alto que se ajusta al contenido.
- Auto-layout vertical. Padding y gap: ver [tokens-ficha.md](tokens-ficha.md).
- Fondo `Fondos/Neutro/Base`.
- Ancho útil: **1472**. Cada apartado es un frame vertical con el nombre del apartado. Su primer hijo es el título, en `Título/2` y `Texto/Neutra/Primaria`.

Los cinco apartados van siempre en este orden y con estos nombres.

> **Cuidado al buscar capas por nombre:** el título de un apartado es un TEXT con el mismo nombre que su frame («Anatomía» > «Anatomía», «Uso» > «Uso»). Busca siempre filtrando por tipo (`type === 'FRAME'`).

## 1. Cabecera

```
Cabecera (vertical)
├─ Componente            texto «Componente» · Etiqueta · Texto/Neutra/Acento
├─ Título (horizontal, centrado)
│  ├─ <Nombre>           Título/1 · Texto/Neutra/Primaria
│  └─ Estado             chip · Fondos/Semánticos/Éxito · radio/completo
│     └─ «Estable · 1.0» Etiqueta · Texto/Semántica/Éxito
├─ <descripción>         Cuerpo/Base · Texto/Neutra/Secundaria · ancho 1472
└─ Nota                  Fondos/Semánticos/Información · radio/control
   └─ «El componente maestro está arriba de esta ficha, en la misma página.»
                         Cuerpo/Pequeño · Texto/Semántica/Información
```

El chip Estado muestra el estado de madurez y la versión. Las componentes nuevas llevan «Estable · 1.0», salvo que la usuaria diga otra cosa (por ejemplo, «Borrador · 0.1»).

## 2. Variantes

```
Variantes (vertical)
├─ «Variantes»                 Título/2
├─ <resumen>                   Cuerpo/Base · Texto/Neutra/Secundaria
├─ [<Componente>]              Título/3. Solo si la página tiene varios componentes.
└─ Matriz (vertical)
   ├─ Columnas (horizontal)
   │  ├─ esquina               frame vacío de 176 × 1
   │  └─ <Estado> × n          frame con el texto del estado · Etiqueta · Texto/Neutra/Secundaria
   └─ <Variante> × m (horizontal)
      ├─ etiqueta              ancho 176 · texto de la variante · Etiqueta · Texto/Neutra/Primaria
      └─ «<Variante> <Estado>» × n   celda: Fondos/Neutro/Sutil · radio/control · contenido centrado · ancho FILL
         └─ instancia de la variante
```

- Las columnas son los valores de `Estado`, o de la propiedad que más cambia. Las filas son los valores de `Variante`. Si solo hay una dimensión, la fila se llama como la propiedad (`Estado`) o `Ejemplo`.
- Ancho de cada columna: `(1472 − 176 − 16·n) / n`. Con 4 columnas salen 308; con 3, 416. Lo resuelve solo el auto-layout con FILL.
- El resumen cuenta las variantes y los estados y nombra las otras propiedades. Ejemplo: «Tres variantes y cuatro estados. Propiedades: Texto, Con icono (muestra un Icono antes del texto).»
- Con varios componentes: un `Título/3` y una `Matriz` para cada uno, en el orden de los maestros.

## 3. Anatomía

```
Anatomía (vertical)
├─ «Anatomía»                  Título/2
└─ Anatomía (horizontal)
   ├─ Lienzo                   640 de ancho · padding espacio/8 · Fondos/Neutro/Sutil · radio/tarjeta · contenido centrado
   │  ├─ instancia realista    con todas las partes visibles: «Enviar solicitud» con icono
   │  └─ señales               frame con posición absoluta, del tamaño del Lienzo
   │     └─ señal · <n> × k    en el borde de su parte (arriba, abajo, izquierda o derecha)
   │        ├─ línea           rectángulo borde/ancho × espacio/5 · UI/Señal (rosa)
   │        └─ número          copia del «número» de la Leyenda, al final de la línea
   └─ Leyenda (vertical, FILL)
      └─ <Parte> × k (horizontal)
         ├─ número             círculo de 28 · UI/Señal (rosa) · radio/completo · «1» en Etiqueta · Texto/Sobre marca
         └─ texto (vertical)
            ├─ <Parte>         Cuerpo/Fuerte · Texto/Neutra/Primaria
            └─ <explicación>   Cuerpo/Pequeño · Texto/Neutra/Secundaria
```

Cada parte de la Leyenda se **señala en el Lienzo** con su número y una línea guía que sale del borde de la parte. Elige el lado que deje los números fuera del componente y sin cruzarse: arriba y abajo para piezas en fila (icono, texto), izquierda y derecha para piezas apiladas (etiqueta, caja), y derecha para el contenedor. Si la parte está dentro de una tarjeta, la línea cruza su margen interior (otro rectángulo de `espacio/4`) para que el número quede fuera. La Plantilla trae una señal de ejemplo, «[Señal 1…]»: cópiala una vez por parte y borra la de ejemplo.

Las partes se numeran de izquierda a derecha y de dentro afuera: icono, texto, contenedor. Cada explicación dice si la parte es opcional y cita los tokens. Ejemplo: «Mínimo 44 px de alto (objetivo/minimo), radio/control, relleno espacio/5 a los lados.»

## 4. Uso

```
Uso (vertical)
├─ «Uso»                       Título/2
└─ Uso (horizontal, dos columnas con FILL)
   ├─ Haz (vertical)           Fondos/Semánticos/Éxito · radio/tarjeta
   │  ├─ cabecera (horizontal)
   │  │  ├─ Icono              Nombre=circle-check · Texto/Semántica/Éxito
   │  │  └─ «Haz»              Título/3 · Texto/Semántica/Éxito
   │  └─ «• …» × 3             Cuerpo/Base · Texto/Neutra/Primaria
   └─ No hagas (vertical)      Fondos/Semánticos/Error · radio/tarjeta
      ├─ cabecera              Icono con Nombre=circle-x · «No hagas» · Texto/Semántica/Error
      └─ «• …» × 3
```

Cada viñeta es una capa de texto que empieza por «• ». Se ponen tres viñetas por tarjeta, ni más ni menos.

## 5. Accesibilidad y código

```
Accesibilidad y código (vertical)
├─ «Accesibilidad y código»    Título/2
└─ guía (horizontal con salto de línea · 2 columnas de 724 · gap 24)
   ├─ Nombre accesible         tarjeta
   ├─ Teclado                  tarjeta
   │  └─ tecla · <Tecla> × k (horizontal)
   │     ├─ celda (ancho 150)
   │     │  └─ tecla           chip · Fondos/Neutro/Medio · borde Bordes/Neutro/Base · «Tab» en Etiqueta
   │     └─ <acción>           Cuerpo/Base · Texto/Neutra/Primaria
   ├─ Estados                  tarjeta
   └─ En código                tarjeta
      ├─ código                Fondos/Inverso/Base · radio/control
      │  └─ «import { X } from './ui'\n<X …>…</X>»   Roboto Mono Regular 14/20 · Fondos/Neutro/Base
      └─ «<Base React Aria>. Props: …»                Cuerpo/Pequeño · Texto/Neutra/Secundaria
```

- Cada tarjeta lleva borde `Bordes/Neutro/Base` de `borde/ancho` y radio `radio/tarjeta`. Su título va en `Título/3` y el texto en `Cuerpo/Base`.
- Si la componente no es interactiva, Teclado tiene una sola fila: la tecla «—» con «No reciben foco: no son interactivas.».
- El bloque de código es la única excepción a «solo estilos de texto»: usa Roboto Mono 14/20, porque no hay estilo de texto para código.
- En el bloque de código, parte el JSX en varias líneas (props en la primera, hijos sangrados y cierre aparte) para que no se corte a mitad de palabra. El ancho útil es de unos 80 caracteres.

## Índice de componentes

Página `Componentes` → frame `Índice de componentes` → `tabla`. Hay una fila por componente, con el nombre de Figma como nombre de la fila, y cinco `celda`:

| # | Ancho | Contenido | Formato |
|---|---|---|---|
| 1 | 220 | Componente en Figma | `Botón` |
| 2 | 200 | Nombre en código | `Boton` (PascalCase, sin tildes). Para varios: `GrupoRadio / Radio`. |
| 3 | 520 | Props | `variante: principal \| secundario \| neutro · icono · isDisabled · onPress · children`. Las props van separadas por « · » y los valores por « \| ». Si no hay props, «—». |
| 4 | 300 | Base en React Aria | `Button`, o `— (span)`, `— (article)`… si no hay componente de React Aria. |
| 5 | 232 | Página | `↳ Botón` |

Duplica una fila que ya exista, para heredar estilos y tokens, y cambia solo los textos. La `tabla` es un auto-layout vertical: inserta la fila con `tabla.insertChild(índiceDeIcono, fila)`, porque la fila `Icono` va siempre la última.
