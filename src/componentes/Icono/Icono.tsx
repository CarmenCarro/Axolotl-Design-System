import { ICONOS, type NombreIcono } from './iconos';
import './Icono.css';

export type IconoProps = {
  /** Variante «Nombre» de Figma: el nombre del icono en Lucide. */
  nombre: NombreIcono;
};

/**
 * Icono de Lucide, de línea, de 24 px (16 px dentro de Etiqueta y Estado de adopción). Siempre decorativo: lleva aria-hidden y toma el color del texto
 * que lo acompaña. El nombre accesible lo da el control o el texto, nunca el icono.
 */
export function Icono({ nombre }: IconoProps) {
  const Dibujo = ICONOS[nombre];
  return <Dibujo className="icono-ds" aria-hidden="true" focusable="false" />;
}
