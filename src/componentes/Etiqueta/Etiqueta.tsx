import type { ReactNode } from 'react';
import { Icono, type NombreIcono } from '../Icono';
import './Etiqueta.css';

export type EtiquetaProps = {
  /** Propiedad «Icono» de Figma: un icono de Lucide que refuerza el texto (venus, mars, ruler, cake, battery…). */
  icono: NombreIcono;
  /** Texto visible con el valor completo: «Energía media», no «Media». */
  children: ReactNode;
};

/** Atributo del ejemplar: sexo, tamaño, edad o energía. Icono y texto; nunca solo icono ni solo color. No es interactiva. */
export function Etiqueta({ icono, children }: EtiquetaProps) {
  return (
    <span className="etiqueta-ds">
      <Icono nombre={icono} />
      <span className="etiqueta">{children}</span>
    </span>
  );
}
