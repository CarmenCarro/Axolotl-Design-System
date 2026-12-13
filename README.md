# Axolotl Design System

Librería de componentes en React para el sistema de diseño Axolotl, documentada en Storybook.

> Proyecto académico del Curso intensivo de diseño accesible. Marca y datos ficticios; no es un sitio oficial.

- **Accesibilidad:** WCAG 2.2 nivel AA. Objetivo mínimo de 44 px y anillo de foco visible.
- **Patrones:** cada componente sigue su patrón de la [APG](https://www.w3.org/WAI/ARIA/apg/patterns/) y se construye sobre React Aria Components.
- **Modos:** claro y oscuro.
- **Fuente de verdad:** el diseño está en Figma. El código usa los mismos nombres que Figma y solo tokens.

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
| `npm run build` | Compila el proyecto. |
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
  componentes/   una carpeta por componente: Nombre.tsx, .css, .stories.tsx, .mdx y .accesibilidad.ts
    _docs/       bloques de la página de especificación y tipo del contrato de accesibilidad
    _pruebas/    comprobaciones para los play: anillo de foco y objetivo mínimo
scripts/         generador de tokens y verificador de contratos de accesibilidad
```

## Estado

- [x] Fundamentos: color, tipografía, espacio y forma.
- [ ] Componentes: 16 diseñados en Figma, pendientes de pasar a código.
- [ ] Pantallas: Galería, Detalle, Formulario en 3 pasos y Confirmación.
