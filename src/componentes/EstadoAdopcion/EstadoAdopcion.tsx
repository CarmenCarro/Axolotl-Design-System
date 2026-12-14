import type { NombreIcono } from '../Icono';
import { Icono } from '../Icono';
import './EstadoAdopcion.css';

/** Los tres estados de Figma: su texto y su icono. Texto, icono y color dicen lo mismo (WCAG 1.4.1). */
const ESTADOS = {
  buscando: { texto: 'Buscando familia', icono: 'search' },
  'en-proceso': { texto: 'En proceso de adopción', icono: 'hourglass' },
  adoptado: { texto: 'Adoptado', icono: 'heart' },
} as const satisfies Record<string, { texto: string; icono: NombreIcono }>;

export type EstadoAdopcionProps = {
  /** Variante «Estado» de Figma: Buscando familia, En proceso de adopción o Adoptado. */
  estado: keyof typeof ESTADOS;
};

/** Disponibilidad del ejemplar. Es texto fijo: no recibe foco ni es una región viva. */
export function EstadoAdopcion({ estado }: EstadoAdopcionProps) {
  const { texto, icono } = ESTADOS[estado];
  return (
    <span className={`estado-adopcion-ds estado-adopcion-ds--${estado}`}>
      <Icono nombre={icono} />
      <span className="etiqueta">{texto}</span>
    </span>
  );
}
