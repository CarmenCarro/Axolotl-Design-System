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
 * separado --foco-separacion.
 */
export async function expectAnilloDeFoco(elemento: Element) {
  await expect(elemento.matches(':focus-within'), 'El elemento no tiene el foco').toBe(true);
  const estilo = getComputedStyle(elemento);
  await expect(estilo.outlineStyle, 'El foco no tiene anillo (outline)').not.toBe('none');
  await expect(Number.parseFloat(estilo.outlineWidth), 'El anillo de foco es más fino que --foco-ancho').toBeGreaterThanOrEqual(
    tokenEnPx('--foco-ancho'),
  );
  await expect(
    Number.parseFloat(estilo.outlineOffset),
    'El anillo de foco no está separado --foco-separacion',
  ).toBeGreaterThanOrEqual(tokenEnPx('--foco-separacion'));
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
