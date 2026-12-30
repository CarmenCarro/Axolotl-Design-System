# Axolotl Design System

Librería de componentes en React para el sistema de diseño Axolotl, documentada en Storybook.

> Proyecto académico del Curso intensivo de diseño accesible. Marca y datos ficticios; no es un sitio oficial.

- **Accesibilidad:** WCAG 2.2 nivel AA. Objetivo mínimo de 44 px y anillo de foco visible.
- **Patrones:** cada componente sigue su patrón de la [APG](https://www.w3.org/WAI/ARIA/apg/patterns/) y se construye sobre React Aria Components.
- **Modos:** claro y oscuro.
- **Fuente de verdad:** el diseño está en Figma. El código usa los mismos nombres que Figma y solo tokens.

## Usar la librería en otro proyecto

<!-- El generador de la documentación para agentes (scripts/generar-docs-agentes.mjs) copia esta sección tal cual. -->

```bash
npm install @axolotl-ds/react
```

Carga una vez, en la entrada de la aplicación, las fuentes, los tokens, los estilos base y los de los componentes:

```tsx
import '@axolotl-ds/react/fuentes';     // Cabin y Roboto
import '@axolotl-ds/react/tokens.css';  // todos los tokens, en claro y en oscuro
import '@axolotl-ds/react/base.css';    // fondo, texto y anillo de foco de la página
import '@axolotl-ds/react/estilos.css'; // estilos de los componentes

import { Boton } from '@axolotl-ds/react';
```

El modo se elige con `data-theme="light"` o `data-theme="dark"` en cualquier elemento, por ejemplo en `<html>`.

### Reglas

- Usa los componentes de Axolotl antes que HTML propio: ya traen el patrón de la APG, el teclado y el foco.
- Solo tokens: colores, espacios, radios, anchos y tipos salen de `var(--…)`. Nada de valores en crudo.
- De color, usa solo roles (`--color-texto-neutra-primaria`), nunca la paleta (`--color-primary-700`): la paleta no sabe del modo oscuro.
- Para el texto, usa las clases de los estilos de texto (`titulo-1`, `cuerpo-base`…).
- Cada componente tiene un «Haz / No hagas» y un contrato de accesibilidad: síguelos.

### Documentación de la versión instalada

El paquete trae su documentación en `docs/`, generada a partir de las mismas fuentes que Storybook y con la misma versión que el código: `node_modules/@axolotl-ds/react/docs/llms.txt` es el índice. Para que el agente de tu proyecto la use siempre, ejecuta:

```bash
npx axolotl-ds agents-md
```

Añade a tu `AGENTS.md` (o lo crea) un índice corto que apunta a esos archivos. Vuelve a ejecutarlo al actualizar la librería.

## Empezar

Necesitas Node.js 22.18 o superior (los scripts de accesibilidad leen TypeScript directamente).

```bash
npm install
npm run storybook
```

Storybook se abre en http://localhost:6006.

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run storybook` | Arranca Storybook con la documentación. |
| `npm test` | Pasa los tests de Storybook, incluida la comprobación de que los tokens coinciden con Figma. |
| `npm run a11y:contratos` | Comprueba que cada componente tiene su contrato de accesibilidad (patrón APG) y una historia por cada tecla. |
| `npm run test:reglas` | Prueba que cada regla de `a11y:contratos` detecta lo que debe (unos segundos). |
| `npm run test:puerta` | Prueba de punta a punta: mete fallos reales de accesibilidad en copias del Botón de ejemplo y comprueba que los tests de Storybook las paran. |
| `npm run tokens` | Genera `src/tokens/tokens.css` a partir de `src/tokens/figma.json`. |
| `npm run build:lib` | Compila la librería que se publica en npm (`dist/`). |
| `npm run docs:agentes` | Genera `docs/` y `skills/`, la documentación que viaja en el paquete, a partir de las Fichas, los contratos, las props y los tokens. |
| `npm run build` | Compila la app de ejemplo. |
| `npm run build-storybook` | Genera el Storybook estático en `storybook-static/`. |
| `npm run lint` | Revisa el código con oxlint. |

## Tokens

Los tokens siguen las colecciones de variables de Figma:

- **Primitivos:** la paleta, en modo claro y oscuro (`--color-primary-700`). Los componentes no la usan directamente.
- **Semanticos:** los roles de color (`--color-texto-neutra-primaria`) y las familias tipográficas. Es lo único de color que usan los componentes.
- **Medidas:** espacios, radios, foco, objetivo mínimo, bordes y tipo, en `rem` (base 16 px).

Además hay nueve estilos de texto, que se usan como clases CSS (`.titulo-1`, `.cuerpo-base`…).

Para usarlos:

```ts
import './tokens/fuentes';     // Cabin y Roboto
import './tokens/tokens.css';  // todos los tokens
```

El modo se elige con `data-theme="light"` o `data-theme="dark"` en cualquier elemento.

### Sincronizar con Figma

1. Copia las variables de Figma en `src/tokens/figma.json`.
2. Ejecuta `npm run tokens`.
3. Ejecuta `npm test` para comprobar que Storybook pinta los mismos valores que Figma.

`tokens.css` se genera: no lo edites a mano.

## Estructura

```
src/
  tokens/        figma.json (copia de Figma), tokens.css (generado), fuentes
  fundamentos/   páginas de Storybook: Portada, Introducción, Color, Tipografía, Espacio y forma
  componentes/   una carpeta por componente: Nombre.tsx, .css, .stories.tsx, .mdx, .accesibilidad.ts y .ficha.ts
    _docs/       bloques de la página de especificación y tipos de la Ficha y del contrato de accesibilidad
    _pruebas/    comprobaciones para los play: anillo de foco y objetivo mínimo
agentes/skills/  plantillas de las Agent Skills que viajan en el paquete
bin/             CLI del paquete (`npx axolotl-ds agents-md`)
scripts/         generadores de tokens y de la documentación del paquete, y verificador de contratos
```

## Publicar en npm

Publica GitHub Actions (`.github/workflows/publicar.yml`) al publicar una Release, con *trusted publishing*: sin tokens guardados y con la procedencia (*provenance*) del paquete.

1. Sube la versión en `package.json` (`npm version minor --no-git-tag-version`, o `patch` / `major`) en un PR y haz el merge.
2. En GitHub, crea una Release con la etiqueta `v` + la versión (por ejemplo `v0.2.0`) sobre `main` y publícala.
3. El flujo pasa todas las pruebas (`.github/workflows/pruebas.yml`, las mismas de cada pull request), comprueba que la etiqueta coincide con `package.json` y publica. `prepack` compila `dist/` y genera `docs/` y `skills/` con la versión nueva, así que la documentación siempre coincide con el código publicado.

`docs/` y `skills/` no se guardan en git.

## Estado

- [x] Fundamentos: color, tipografía, espacio y forma.
- [x] Componentes: las 16 están en código y en Storybook: Botón, Enlace, Campo de texto, Selector, Opción (GrupoRadio / Radio y Casilla), Interruptor, Etiqueta, Estado de adopción, Aviso, Tarjeta de ejemplar, Navegación (Paginación, Migas, Indicador de pasos), Galería de fotos (GaleriaFotos / Miniatura) e Icono.

Marca, Cabecera, Pie y Ajolote viven solo en Figma: no se pasan a código.

## Licencia

[MIT](LICENSE).
