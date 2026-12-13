// Datos de los tokens tal y como están en Figma (src/tokens/figma.json).
// La documentación los lee de aquí para que los nombres solo estén escritos en un sitio.
import datos from './figma.json';

export type Modo = 'claro' | 'oscuro';

export interface Primitivo {
  nombre: string;
  css: string;
  escala: string;
  paso: number;
  claro: string;
  oscuro: string;
  coleccion: 'Primitivos';
  /** Aclaración de Figma, si la hay (por ejemplo, un color que no cambia con el modo). */
  nota?: string;
}

export interface Contraste {
  sobre: string;
  minimo: number;
  figma: string;
}

export interface Rol {
  nombre: string;
  css: string;
  alias: string;
  aliasCss: string;
  grupo: string | null;
  uso: string | null;
  contraste: Contraste | null;
  /** Opacidad en % cuando el rol en Figma es un alias con opacidad. */
  opacidad: number | null;
}

export interface Familia {
  nombre: string;
  css: string;
  valor: string;
  respaldo: string;
}

export interface Medida {
  nombre: string;
  css: string;
  px: number;
  grupo: string;
  unidad: 'rem' | null;
  uso: string | null;
}

export interface EstiloTexto {
  nombre: string;
  clase: string;
  familia: string;
  tamano: string;
  interlineado: string;
  peso: string;
  subrayado: boolean;
  uso: string;
}

export const figma = datos.figma;
export const baseRem: number = datos.baseRem;
export const primitivos = datos.primitivos as Primitivo[];
export const roles = datos.roles as Rol[];
export const familias = datos.familias as Familia[];
export const medidas = datos.medidas as Medida[];
export const estilosTexto = datos.estilosTexto as EstiloTexto[];
export const pendientesFigma: string[] = datos.pendientesFigma;

/** Valor en rem de una medida de Figma en px, como lo escribe tokens.css. */
export const aRem = (px: number) => `${Number((px / baseRem).toFixed(4))}rem`;

export const escalas = [...new Set(primitivos.map((p) => p.escala))];

export const rolPorNombre = (nombre: string) => roles.find((r) => r.nombre === nombre);
export const primitivoPorNombre = (nombre: string) => primitivos.find((p) => p.nombre === nombre);
export const medidaPorCss = (css: string) => medidas.find((m) => m.css === css);

/** Hex del rol en un modo, siguiendo su alias a la paleta. */
export const hexDeRol = (rol: Rol, modo: Modo) => {
  const p = primitivoPorNombre(rol.alias);
  if (!p) throw new Error(`El rol ${rol.nombre} apunta a ${rol.alias}, que no existe`);
  return p[modo];
};

const canal = (c: number) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

const luminancia = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return 0.2126 * canal((n >> 16) & 255) + 0.7152 * canal((n >> 8) & 255) + 0.0722 * canal(n & 255);
};

/** Relación de contraste WCAG 2.2 entre dos colores hex. */
export const contraste = (a: string, b: string) => {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
