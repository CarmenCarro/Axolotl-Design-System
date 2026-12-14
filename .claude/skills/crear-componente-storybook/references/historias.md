# Historias

Reglas del proyecto: las imprime `npx storybook skills write-stories` (paso 1). Lo de aquí las completa para las componentes del sistema de diseño. Ejemplo: [../plantillas/Boton/Boton.stories.tsx](../plantillas/Boton/Boton.stories.tsx).

## El meta

```tsx
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Boton } from './Boton';

const meta = preview.meta({
  component: Boton,
  parameters: { a11y: { test: 'error' } },
  args: { children: 'Enviar solicitud', onPress: fn() },
});
```

- Sin `title`: Storybook lo saca de la ruta (`Componentes/Boton`).
- `parameters.a11y.test: 'error'` siempre. No se quita ni se cambia para que pase un test.
- Cada callback (`onPress`, `onChange`, `onSelectionChange`) va como `fn()` en `args`.
- Textos reales del producto: «Enviar solicitud», «Blanca», «Conocerle». Nada de «Lorem ipsum» ni «Button».

## Qué historia lleva cada cosa de Figma

| En Figma | Historia | Ejemplo |
|---|---|---|
| Cada valor de una propiedad `VARIANT` que no sea Estado | Una por valor, con el mismo nombre | `Principal`, `Secundario`, `Neutro` |
| Cada estado que se consigue con props | Una por estado | `Deshabilitado` (`isDisabled`), `Error` (exporta `ConError` con `name: 'Error'`), `Seleccionado`, `SoloLectura` |
| `Sobre` | Ninguna: no se puede forzar sin añadir dependencias. Se ve en la revisión del paso 8. | — |
| `Foco` | `Foco`, con `play` que hace `userEvent.tab()` y `expectAnilloDeFoco` | — |
| Propiedad booleana o de texto | Una cuando cambia lo que se ve | `ConIcono` con `name: 'Con icono'` |
| Cada fila de teclado del contrato | Una por fila, con el nombre que diga el contrato | `TecladoIntro` con `name: 'Teclado: Intro'` |
| La Matriz de la Ficha | `MatrizVariantes` con `name: 'Matriz'` y `play` con `expectObjetivoMinimo` | Todas las variantes por los estados que se pueden pintar |
| Modo oscuro | `ModoOscuro` con `globals: { theme: 'oscuro' }` y `tags: ['!dev']` (no sale en el menú lateral; el modo se cambia en la barra superior) | La misma Matriz |

Los nombres exportados van en PascalCase sin tildes. Si el nombre visible necesita tildes o espacios, usa `name`.

## Historias de teclado

Cada una empieza **sin foco** y llega con el teclado, como una persona real:

```tsx
export const TecladoEspacio = meta.story({
  name: 'Teclado: Espacio',
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    const interruptor = canvas.getByRole('switch', { name: 'Convive con gatos' });
    await expect(interruptor).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(interruptor).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledWith(true);
  },
});
```

- Busca por **rol y nombre accesible** (`getByRole('radio', { name: 'Perro' })`): así el test comprueba a la vez el ARIA del contrato.
- Comprueba el **resultado visible o anunciado**: foco (`toHaveFocus`), estado (`toBeChecked`, `toHaveAttribute('aria-expanded', 'true')`, `toHaveAttribute('aria-current', 'page')`) y callbacks (`toHaveBeenCalledWith`).
- Flechas: `{ArrowDown}`, `{ArrowRight}`. Inicio y Fin: `{Home}`, `{End}`. Escape: `{Escape}`. Mayús+Tab: `userEvent.tab({ shift: true })`.
- En las componentes compuestas (radio, listbox, toolbar), comprueba también el **tabindex itinerante**: Tab entra en el grupo una sola vez y vuelve a la opción seleccionada.
- Los popovers de React Aria se pintan fuera del `canvas`: búscalos con `screen` de `storybook/test` si hace falta.

## Lo que axe no comprueba

axe mira contraste, nombres, roles y estructura, pero no ve el anillo de foco ni mide el objetivo. Para eso están las ayudas de `src/componentes/_pruebas/accesibilidad.ts`, que leen los tokens en el navegador:

```tsx
import { expectAnilloDeFoco, expectObjetivoMinimo } from '../_pruebas/accesibilidad';

// En Foco, después de userEvent.tab(): anillo de --foco-ancho separado --foco-separacion (WCAG 2.4.7).
await expectAnilloDeFoco(boton);

// En MatrizVariantes: todo lo que se pulsa mide al menos --objetivo-minimo (WCAG 2.5.8).
await expectObjetivoMinimo(canvas.getAllByRole('button'));
```

En una componente interactiva, las dos son obligatorias: el verificador falla si falta alguna. Si una componente pinta el foco de otra forma (por ejemplo, en el contenedor y no en el `input`), pasa a `expectAnilloDeFoco` el elemento que lleva el anillo.

## Componentes no interactivas

`interactiva: false` y `teclado: []`. Basta con una historia por variante, `MatrizVariantes` y `ModoOscuro`. axe sigue comprobando contraste, estructura e imágenes sin `alt`.
