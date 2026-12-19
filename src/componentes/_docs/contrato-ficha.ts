// Forma de la Ficha de cada componente (Nombre.ficha.ts): la redacción de los cinco apartados
// de la Ficha de Figma como datos. La pinta la página de especificación (Nombre.mdx) y la lee
// scripts/generar-docs-agentes.mjs para la documentación que viaja en el paquete de npm.
// Así se escribe una sola vez y lo leen igual las personas en Storybook y los agentes en node_modules.
import type { LadoSenal } from './Ficha';

export type VarianteFicha = {
  /** Nombre de la variante, del estado o del ejemplo, como en Figma: «Principal», «Solo lectura». */
  nombre: string;
  /** Nombre exportado de la historia que la enseña. Sin historia, la página la pinta con un ejemplo propio. */
  historia?: string;
  /** Cuándo se usa o qué la distingue, en una o dos frases. Admite Markdown en línea. */
  explicacion?: string;
  /** La página no le pone título: para la única variante de una componente, como el Icono. */
  sinTitulo?: boolean;
};

export type ParteFicha = {
  nombre: string;
  explicacion: string;
  /** Selector CSS de la parte dentro del ejemplo («.boton-ds__icono»). */
  selector?: string;
  /** Por dónde sale la línea guía en la página de especificación. */
  lado?: LadoSenal;
};

export type FichaComponente = {
  /** Nombre en Figma, con tildes y espacios: «Campo de texto». */
  nombre: string;
  /** Nombre exportado en código: «CampoTexto». */
  componente: string;
  /** Una o dos frases: qué hace y cuándo usar otra componente. */
  descripcion: string;
  /** Madurez y versión, como el chip de la Ficha. Si falta, «Estable · 1.0». */
  estado?: string;
  /** Enlace a la página `↳ Nombre` de Figma. */
  figma: string;
  variantes: {
    /** Frase de entrada: cuántas variantes y estados, y qué propiedades tiene en Figma. Admite Markdown en línea. */
    resumen: string;
    lista: VarianteFicha[];
  };
  anatomia: ParteFicha[];
  uso: { haz: string[]; noHagas: string[] };
  /** Ejemplo de uso, con el import desde '@axolotl-ds/react'. */
  ejemplo: string;
};
