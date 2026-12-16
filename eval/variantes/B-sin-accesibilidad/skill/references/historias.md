# Historias

Reglas del proyecto: las imprime `npx storybook skills write-stories` (paso 1). Lo de aquí las completa para las componentes del sistema de diseño. Ejemplo: [../plantillas/Boton/Boton.stories.tsx](../plantillas/Boton/Boton.stories.tsx).

## El meta

```tsx
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Boton } from './Boton';

const meta = preview.meta({
  component: Boton,
  args: { children: 'Enviar solicitud', onPress: fn() },
});
```

- Sin `title`: Storybook lo saca de la ruta (`Componentes/Boton`).
- Cada callback (`onPress`, `onChange`, `onSelectionChange`) va como `fn()` en `args`.
- Textos reales del producto: «Enviar solicitud», «Blanca», «Conocerle». Nada de «Lorem ipsum» ni «Button».

## Qué historia lleva cada cosa de Figma

| En Figma | Historia | Ejemplo |
|---|---|---|
| Cada valor de una propiedad `VARIANT` que no sea Estado | Una por valor, con el mismo nombre | `Principal`, `Secundario`, `Neutro` |
| Cada estado que se consigue con props | Una por estado | `Deshabilitado` (`isDisabled`), `Error` (exporta `ConError` con `name: 'Error'`), `Seleccionado`, `SoloLectura` |
| `Sobre` | Ninguna: no se puede forzar sin añadir dependencias. Se ve en la revisión del paso 8. | — |
| Propiedad booleana o de texto | Una cuando cambia lo que se ve | `ConIcono` con `name: 'Con icono'` |
| La Matriz de la Ficha | `MatrizVariantes` con `name: 'Matriz'` | Todas las variantes por los estados que se pueden pintar |
| Modo oscuro | `ModoOscuro` con `globals: { theme: 'oscuro' }` y `tags: ['!dev']` (no sale en el menú lateral; el modo se cambia en la barra superior) | La misma Matriz |

Los nombres exportados van en PascalCase sin tildes. Si el nombre visible necesita tildes o espacios, usa `name`.

Los popovers de React Aria se pintan fuera del `canvas`: búscalos con `screen` de `storybook/test` si hace falta.
