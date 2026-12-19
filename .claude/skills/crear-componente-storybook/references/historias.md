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
| Mayús+Tab (toda componente interactiva) | `TecladoMayusTab` con `name: 'Teclado: Mayús+Tab'`: pinta un `Boton` detrás, va a él con dos `userEvent.tab()` y vuelve con `userEvent.tab({ shift: true })` | Ver la plantilla |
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

axe mira contraste, nombres, roles y estructura, pero no ve el anillo de foco, no mide el objetivo y no sabe si un icono es decorativo. Para eso están las ayudas de `src/componentes/_pruebas/accesibilidad.ts`, que leen los tokens en el navegador:

```tsx
import { expectAnilloDeFoco, expectDecorativos, expectObjetivoMinimo } from '../_pruebas/accesibilidad';

// En Foco, después de userEvent.tab(): anillo de --foco-ancho separado --foco-separacion (WCAG 2.4.7).
await expectAnilloDeFoco(boton);

// En MatrizVariantes: todo lo que se pulsa mide al menos --objetivo-minimo (WCAG 2.5.8).
await expectObjetivoMinimo(canvas.getAllByRole('button'));

// En la historia de lector que pinta iconos: todos los svg están dentro de un aria-hidden (WCAG 1.1.1).
await expectDecorativos(canvasElement);
```

En una componente interactiva, las dos primeras son obligatorias: el verificador falla si falta alguna. `expectDecorativos` lo es en toda componente con iconos (`aria-hidden` o `<Icono>` en `Nombre.tsx`). Si una componente pinta el foco de otra forma (por ejemplo, en el contenedor y no en el `input`), pasa a `expectAnilloDeFoco` el elemento que lleva el anillo.

## Lector de pantalla

El lector virtual de Guidepup (`@guidepup/virtual-screen-reader`) calcula, desde el DOM del navegador, lo que anunciaría un lector al moverse el foco o el cursor de lectura. Las ayudas están en `src/componentes/_pruebas/lector.ts`:

```tsx
import { iniciarLector } from '../_pruebas/lector';

export const LectorFoco = meta.story({
  name: 'Lector: foco',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    // Cada paso: la acción (con el userEvent de Storybook) y lo que se anuncia después.
    await lector.paso('Tab', () => userEvent.tab());
    // La frase exacta de la fila `lector` del contrato.
    await lector.expectAnuncio('button, Enviar solicitud');
  },
});
```

- Una historia `Lector…` (con `name: 'Lector: …'`) por momento del contrato. Varias filas pueden ir en la misma historia si son pasos seguidos (abrir, recorrer y elegir).
- Mueve el foco con `userEvent` de Storybook dentro de `lector.paso('Nombre de la tecla', …)`. El nombre de la tecla es el de la Ficha: «Tab», «Intro», «Flecha abajo», «Esc».
- Lo que no recibe foco (deshabilitado, texto, listas) se lee con `lector.leerSiguiente()`, como Control + Opción + Flecha derecha en VoiceOver.
- `lector.expectSinAnuncio('img')` comprueba que algo no se oye (un icono decorativo anunciado como imagen). El lector virtual no anuncia un svg sin nombre, así que no basta: acompáñalo siempre de `expectDecorativos(canvasElement)`, que falla si un icono no está dentro de un `aria-hidden`.
- El lector se para solo al acabar la historia. Si un popover sale fuera del lienzo, el lector lo oye igual: escucha todo el documento.
- Qué momentos probar y qué se tiene que oír en cada patrón: [lector.md](lector.md). El contenido sale de ahí; de la pestaña solo se copia la forma exacta de la frase.
- Las frases van en inglés y con el orden de Guidepup («button, Todos Tamaño, not expanded, has popup listbox»). No las traduzcas: se comparan tal cual. Lo que diría VoiceOver en español va en `pruebasManuales`.

## Componentes no interactivas

`interactiva: false` y `teclado: []`. Basta con una historia por variante, `MatrizVariantes`, `ModoOscuro` y una historia `Lector…` que la lea con `lector.leerSiguiente()`. axe sigue comprobando contraste, estructura e imágenes sin `alt`.
