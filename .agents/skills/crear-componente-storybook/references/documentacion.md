# Página de especificación

Archivo `src/componentes/<Nombre>/<Nombre>.mdx`. Sale en Storybook como «Especificación», junto a las historias. Ejemplo: [../plantillas/Boton/Boton.mdx](../plantillas/Boton/Boton.mdx).

Es la Ficha del componente de Figma pasada a Storybook: mismos apartados, mismo orden, mismos textos. Así quien diseña y quien programa leen lo mismo.

Los textos no van en el MDX: van en `<Nombre>.ficha.ts` (tipo `FichaComponente` de `src/componentes/_docs/contrato-ficha.ts`; ejemplo: [../plantillas/Boton/Boton.ficha.ts](../plantillas/Boton/Boton.ficha.ts)). El MDX la pinta, y `scripts/generar-docs-agentes.mjs` la convierte, junto con el contrato y las props, en `docs/componentes/<Nombre>.md`, la documentación que viaja en el paquete de npm para los agentes de quien instala la librería. Así se escribe una sola vez.

| Campo de la Ficha | Qué lleva |
|---|---|
| `nombre`, `componente` | El nombre de Figma («Campo de texto») y el de código («CampoTexto»). |
| `descripcion`, `estado`, `figma` | La Cabecera de la Ficha. |
| `variantes.resumen` | La frase de entrada de Variantes. Admite Markdown en línea. |
| `variantes.lista` | Una entrada por variante o estado: `nombre`, `historia` (la que la enseña) y, si la Ficha la da, `explicacion`. Sin `historia`, el MDX pasa un ejemplo propio en `ejemplos`. `sinTitulo` para la única variante (Icono). |
| `anatomia` | Las partes de la Leyenda, con `selector` y `lado`. |
| `uso` | Las tres viñetas de Haz y las tres de No hagas. |
| `ejemplo` | El ejemplo de «En código», importando de `'@axolotl-ds/react'`. |

## Estructura

```mdx
import { Canvas, Controls, Meta, Source } from '@storybook/addon-docs/blocks';
import { Accesibilidad, Anatomia, CabeceraFicha, HazNoHagas, Variantes } from '../_docs/Ficha';
import { ficha } from './Boton.ficha';
import { accesibilidad } from './Boton.accesibilidad';
import { Boton } from './Boton';
import * as BotonStories from './Boton.stories';

<Meta of={BotonStories} name="Especificación" />
```

| # | Apartado | Bloque | De dónde sale |
|---|---|---|---|
| 1 | Cabecera | `<CabeceraFicha nombre={ficha.nombre} descripcion={ficha.descripcion} estado={ficha.estado} figma={ficha.figma} />` | Nombre, descripción y chip de estado de la Cabecera de la Ficha. `figma` es el enlace a la página `↳ Nombre` (`?node-id=<id de la página con guion>`). |
| 2 | Variantes | `## Variantes`, `<Variantes variantes={ficha.variantes} historias={BotonStories} />` y, al final, la Matriz y el Modo oscuro con `<Canvas of={…} />` | Resumen y Matriz de la Ficha. Una frase de cuándo usar cada variante, si la Ficha la da. |
| 3 | Anatomía | `<Anatomia ejemplo={…} partes={ficha.anatomia} />` | Lienzo y Leyenda de la Ficha, con las partes en el mismo orden y los mismos textos. Cada parte lleva `selector` (la clase de esa pieza dentro del ejemplo, p. ej. `.boton-ds__icono`) y `lado` (el mismo que su señal en Figma), para que se dibuje su número con línea guía. |
| 4 | Uso | `<HazNoHagas haz={ficha.uso.haz} noHagas={ficha.uso.noHagas} />` | Las tres viñetas de Haz y las tres de No hagas, sin el «• ». |
| 5 | Accesibilidad | `<Accesibilidad contrato={accesibilidad} />` | El contrato. Nada escrito a mano. |
| — | Código | `<Source language="tsx" code={ficha.ejemplo} />` y `<Controls of={…} />` | El ejemplo de «En código» de la Ficha, cambiando `'./ui'` por `'@axolotl-ds/react'`. |

## Reglas

- Los bloques de `src/componentes/_docs/` pintan con tokens y en modo claro u oscuro según el tema de Storybook. No añadas estilos en el MDX.
- Si un bloque no cubre algo que la Ficha tiene, amplía el bloque en `_docs/` (con tokens) en lugar de escribir HTML suelto en el MDX.
- Textos en español, frases cortas, segunda persona y presente, comillas latinas «…», ejemplos del producto. Mismo tono que `../../crear-componente-figma/references/redaccion.md`.
- Si la página de Figma tiene varios componentes (Etiqueta y Estado de adopción), cada uno tiene su carpeta y su MDX.
- Antes de cerrar, abre la página en Storybook y compárala con la captura de la Ficha: mismos apartados, nada cortado, se lee bien en claro y en oscuro.
