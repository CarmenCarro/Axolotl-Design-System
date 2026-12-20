import { useEffect, useState, type ReactNode } from 'react';
import { Icono, type NombreIcono } from '../Icono';
import './Aviso.css';

export type TipoAviso = 'informacion' | 'exito' | 'alerta' | 'error';

export type AvisoProps = {
  /** Variante «Tipo» de Figma. El tipo se comunica con color, icono y texto a la vez. */
  tipo: TipoAviso;
  /** Título opcional (propiedad «Con título» de Figma): resume el mensaje. */
  titulo?: string;
  /** Texto del aviso, corto y en lenguaje claro. Puede llevar enlaces (resumen de errores). */
  children: ReactNode;
  /**
   * Úsalo cuando el aviso aparece tras una acción (enviar, guardar): el lector de pantalla lo anuncia,
   * Error y Alerta enseguida (role="alert") y Éxito e Información sin interrumpir (role="status").
   * Un aviso que ya está al cargar la página no se anuncia.
   */
  anunciar?: boolean;
};

const ICONOS: Record<TipoAviso, NombreIcono> = {
  informacion: 'info',
  exito: 'circle-check',
  alerta: 'triangle-exclamation-point',
  error: 'circle-exclamation-point',
};

/** Da contexto o confirma el resultado de una acción. No es interactivo: solo se llega con Tab a sus enlaces. */
export function Aviso({ tipo, titulo, children, anunciar = false }: AvisoProps) {
  // La región viva tiene que existir antes de que cambie su texto, o el lector puede no anunciarla:
  // con `anunciar`, el contenido entra justo después de montar la región.
  const [listo, setListo] = useState(!anunciar);
  useEffect(() => {
    if (anunciar) setListo(true);
  }, [anunciar]);

  const rol = anunciar ? (tipo === 'error' || tipo === 'alerta' ? 'alert' : 'status') : undefined;

  return (
    <div className={`aviso-ds aviso-ds--${tipo}`} role={rol}>
      {listo && (
        // Un solo elemento: la región cambia una vez y el lector lo anuncia una vez.
        <div className="aviso-ds__cuerpo">
          <Icono nombre={ICONOS[tipo]} />
          <div className="aviso-ds__contenido">
            {/* El espacio separa el título del texto cuando el lector lee la región de una vez. */}
            {titulo && <p className="aviso-ds__titulo cuerpo-fuerte">{titulo}</p>}{' '}
            <div className="aviso-ds__texto cuerpo-base">{children}</div>
          </div>
        </div>
      )}
    </div>
  );
}
