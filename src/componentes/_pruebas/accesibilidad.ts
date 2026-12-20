// Comprobaciones de accesibilidad que axe no hace, para los `play` de las historias.
// Leen los valores de los tokens en el navegador: nunca escriben una medida a mano.
import { expect } from 'storybook/test';

/** Valor de un token de medida en px (los tokens están en rem, base del navegador). */
export function tokenEnPx(token: `--${string}`): number {
  const raiz = getComputedStyle(document.documentElement);
  const valor = raiz.getPropertyValue(token).trim();
  if (!valor) throw new Error(`No existe el token ${token} en tokens.css`);
  const numero = Number.parseFloat(valor);
  if (valor.endsWith('rem')) return numero * Number.parseFloat(raiz.fontSize);
  if (valor.endsWith('px')) return numero;
  throw new Error(`El token ${token} no es una medida: ${valor}`);
}

/**
 * WCAG 2.4.7 Foco visible: el elemento con foco de teclado (o el contenedor que pinta
 * el anillo de un hijo con foco) muestra un anillo de al menos --foco-ancho,
 * separado --foco-separacion. El hueco va relleno con una sombra de --foco-separacion
 * (Fondos/Neutro/Base, o el fondo sobre el que está), como las dos sombras del foco en Figma.
 * El anillo es un outline, no otra sombra: el outline se sigue viendo en el modo de alto contraste.
 */
export async function expectAnilloDeFoco(elemento: Element, conFoco: Element = elemento) {
  // `conFoco`: el elemento que tiene el foco, si no está dentro del que pinta el anillo
  // (en el Radio y la Casilla, el foco va al input nativo y el anillo, al control dibujado).
  await expect(conFoco.matches(':focus-within'), 'El elemento no tiene el foco').toBe(true);
  const estilo = getComputedStyle(elemento);
  await expect(estilo.outlineStyle, 'El foco no tiene anillo (outline)').not.toBe('none');
  await expect(Number.parseFloat(estilo.outlineWidth), 'El anillo de foco es más fino que --foco-ancho').toBeGreaterThanOrEqual(
    tokenEnPx('--foco-ancho'),
  );
  await expect(
    Number.parseFloat(estilo.outlineOffset),
    'El anillo de foco no está separado --foco-separacion',
  ).toBeGreaterThanOrEqual(tokenEnPx('--foco-separacion'));
  // box-shadow calculado: «rgb(…) 0px 0px 0px 2px». El cuarto número es la extensión (spread).
  const hueco = /\)\s+0px\s+0px\s+0px\s+([\d.]+)px/.exec(estilo.boxShadow);
  await expect(hueco, `El hueco del foco no está relleno (box-shadow: ${estilo.boxShadow})`).not.toBeNull();
  await expect(Number.parseFloat(hueco?.[1] ?? '0'), 'El hueco del foco es más estrecho que --foco-separacion').toBeGreaterThanOrEqual(
    tokenEnPx('--foco-separacion'),
  );
}

/** WCAG 2.5.8 y regla de Axolotl: todo lo que se pulsa mide al menos --objetivo-minimo de alto. */
export async function expectObjetivoMinimo(elementos: Element | Element[]) {
  const minimo = tokenEnPx('--objetivo-minimo');
  for (const elemento of Array.isArray(elementos) ? elementos : [elementos]) {
    const alto = elemento.getBoundingClientRect().height;
    await expect(alto, `«${elemento.textContent?.trim()}» mide ${alto} px de alto, menos que --objetivo-minimo`).toBeGreaterThanOrEqual(
      minimo - 0.5,
    );
  }
}

/**
 * WCAG 1.1.1 y práctica hiding-semantics de la APG: los iconos (svg) dentro de `raiz` son decorativos
 * y están ocultos a los lectores de pantalla (dentro de un aria-hidden="true").
 *
 * El lector virtual no anuncia un svg sin nombre, así que `expectSinAnuncio` no ve un icono que se ha
 * quedado sin aria-hidden; VoiceOver y NVDA sí pueden decir «imagen». Esta comprobación sí lo ve.
 * Falla también si no hay ningún icono: así no pasa en una historia que no lo pinta.
 */
export async function expectDecorativos(raiz: Element) {
  const iconos = [...raiz.querySelectorAll('svg')];
  await expect(iconos.length, 'No hay ningún icono que comprobar en esta historia').toBeGreaterThan(0);
  for (const icono of iconos) {
    const clase = icono.getAttribute('class') ?? 'svg';
    await expect(icono.closest('[aria-hidden="true"]'), `El icono «${clase}» no está oculto con aria-hidden="true"`).not.toBeNull();
  }
}
