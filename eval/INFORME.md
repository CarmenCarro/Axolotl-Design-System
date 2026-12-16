# Evaluación de la skill crear-componente-storybook (2026-12-15)

Pregunta: ¿necesita la skill toda su parte de accesibilidad, o está sobrecontextualizada?

## Montaje

- Tres versiones de la skill (en `variantes/`):
  - **A, completa:** la actual, con lectura en vivo de la APG, contrato aprobado y una historia por tecla.
  - **B, sin accesibilidad:** sin nada de lo anterior, ni en la skill ni en AGENTS.md.
  - **C, solo reglas breves:** «sigue el patrón APG», «cada tecla con su prueba», axe bloquea y los mínimos de WCAG.
- Tres componentes complejas: Galería de fotos, Opción (radio) y Aviso.
- Una ejecución por caso, en una copia aislada cada una, sin persona al otro lado (`lanzar.sh`), con Haiku 5.5.
- Revisión a ciegas de una experta en accesibilidad, del 1 al 5 (`clave-ciega.txt`).

## Notas de la experta

Corrección de la experta: la galería que menos le gustó fue la n.º 2 (A, la de los bocetos con círculos). Se entiende que se intercambian las notas de la n.º 2 y la n.º 3. La experta confirma que el 1 fue **por los dibujos**, no por la accesibilidad.

| Componente | A completa | B sin accesibilidad | C solo reglas |
|---|---|---|---|
| Galería de fotos | **1** | 3 | **4** |
| Opción (radio) | 3 | 3 | 3 |
| Aviso | 3 | 3 | 3 |
| **Total** | 7 | 9 | **10** |
| Coste (USD) | 1,39 | 0,93 | 1,23 |

## Comprobaciones automáticas

- Las nueve pasan sus propios tests y axe, `tsc` y la comprobación de tokens.
- La comprobación de contratos falla en una: B-radio, sin la prueba del anillo de foco.
- Las nueve escribieron un contrato `.accesibilidad.ts`, también B. Lo copiaron de las componentes que ya existen y de la Ficha de Figma.

## Conclusiones

1. En las componentes cuyo patrón dejan claro la Ficha y React Aria (radio y aviso), la parte de accesibilidad de la skill no cambia nada.
2. En la galería, el 1 de A se debe a que usó dibujos con círculos en lugar de las fotos de Figma, no a la accesibilidad. Descontado eso, no hay una diferencia de accesibilidad clara entre las tres versiones.
3. La lectura en vivo de la APG, el contrato y la puerta de aprobación no mejoran la accesibilidad del resultado y encarecen la ejecución. Las reglas breves (C) dan el mejor total.
4. Lo que sostiene la calidad: la Ficha de Figma, los ejemplos del proyecto, React Aria y el verificador automático.
5. Hallazgo aparte: la skill no dice qué hacer con las imágenes de ejemplo. Cada versión resolvió las fotos de Figma de una forma distinta: dibujos, marcadores de color o las fotos descargadas.

## Límites

- Una ejecución por caso.
- Se probó con Haiku. Un modelo grande puede necesitar aún menos guía.
- Las versiones B y C veían los contratos de las componentes existentes. Mide el proyecto real, no un proyecto vacío.
- La ronda 0 (`ronda0-invalida/`) se descartó porque el entorno era desigual.
- Los registros de las ejecuciones (`runs/`, `ronda0-invalida/`) y los Storybook compilados para la revisión (`revision/`) no están en el repositorio por su tamaño: se quedan en la copia local.

## Cambios aplicados a la skill (2026-12-15)

- Fuera: la lectura en vivo de la APG, la parada para aprobar el contrato y su formato de presentación, y el procedimiento largo de `apg.md`.
- Se mantienen: el contrato (lo leen el verificador y la página de especificación), la tabla de patrones, «si Figma, la APG y React Aria no coinciden, pregunta», una historia por tecla, axe bloqueante y el verificador.
- Nuevas reglas: imágenes reales de Figma descargadas en `ejemplos/`, nunca dibujos ni marcadores; estado vacío de Figma con su historia `Vacio`, y si Figma no lo tiene, se pide que se diseñe.
- Aviso: `role="alert"` en Error y Alerta, `role="status"` en Éxito e Información, solo cuando el aviso aparece tras una acción. Hay que corregir la Ficha de Figma, que no pone rol a Alerta ni a Información.
- Galería: toolbar con miniaturas `ToggleButton` (`aria-pressed`), sobre `Toolbar`. Hay que corregir la base del Índice de Figma y diseñar el estado vacío.
- `test:reglas` (36), `test:puerta` (6) y `a11y:contratos` (7 componentes) en verde.

## Cambios en Figma (2026-12-15)

- Aviso, Ficha › Nombre accesible: Error y Alerta con `role="alert"`, Éxito e Información con `role="status"`, solo tras una acción; la región existe antes de que cambie el texto.
- Opción, Ficha › Teclado: «Flechas» en las cuatro direcciones, con vuelta al principio; Espacio marca el radio y no lo desmarca (la casilla sí).
- Índice de componentes: la base de Galería de fotos pasa de `ToggleButtonGroup` a `Toolbar`. También el texto de «En código» de su Ficha.
- Galería de fotos es ahora un conjunto de variantes con la propiedad **Contenido**: Con fotos (la de siempre) y **Sin fotos** (estado vacío nuevo: huella `paw-print` en Texto/Neutra/Secundaria, «Cejitas aún no tiene fotos» en Cuerpo/Fuerte y «Las subiremos en cuanto las tengamos.» en Cuerpo/Pequeño, sobre Fondos/Neutro/Sutil con borde Bordes/Neutro/Base). Contraste del texto: 6,23:1 en claro y 9,49:1 en oscuro.
- Ficha de la Galería: columna «Sin fotos» en la Matriz, resumen, Nombre accesible, Estados y En código actualizados. Auditoría: 0 medidas sin token, 0 huecos.
