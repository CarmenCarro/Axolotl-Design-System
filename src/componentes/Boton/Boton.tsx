import type { ReactNode } from 'react';
import { Button, type ButtonProps } from 'react-aria-components';
import './Boton.css';

export type BotonProps = Omit<ButtonProps, 'className' | 'style' | 'children'> & {
  /** Variante de Figma. Principal para la acción más importante de la pantalla (una sola). */
  variante?: 'principal' | 'secundario' | 'neutro';
  /** Icono decorativo antes del texto (propiedad «Icono izquierdo» de Figma). Se oculta a los lectores de pantalla. */
  iconoIzquierdo?: ReactNode;
  /** Icono decorativo después del texto (propiedad «Icono derecho» de Figma). Se oculta a los lectores de pantalla. */
  iconoDerecho?: ReactNode;
  /** Texto visible: un verbo que dice qué pasa («Enviar solicitud»). Es el nombre accesible. */
  children: ReactNode;
};

/** Lanza una acción en la página. Si lleva a otra página sin hacer nada más, usa Enlace. */
export function Boton({ variante = 'principal', iconoIzquierdo, iconoDerecho, children, ...props }: BotonProps) {
  return (
    <Button {...props} className={`boton-ds boton-ds--${variante} boton`}>
      {iconoIzquierdo && (
        <span className="boton-ds__icono" aria-hidden="true">
          {iconoIzquierdo}
        </span>
      )}
      <span className="boton-ds__texto">{children}</span>
      {iconoDerecho && (
        <span className="boton-ds__icono boton-ds__icono--derecho" aria-hidden="true">
          {iconoDerecho}
        </span>
      )}
    </Button>
  );
}
