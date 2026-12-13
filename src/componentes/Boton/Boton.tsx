import type { ReactNode } from 'react';
import { Button, type ButtonProps } from 'react-aria-components';
import './Boton.css';

export type BotonProps = Omit<ButtonProps, 'className' | 'style' | 'children'> & {
  /** Variante de Figma. Principal para la acción más importante de la pantalla (una sola). */
  variante?: 'principal' | 'secundario' | 'neutro';
  /** Icono decorativo antes del texto (propiedad «Con icono» de Figma). Se oculta a los lectores de pantalla. */
  icono?: ReactNode;
  /** Texto visible: un verbo que dice qué pasa («Enviar solicitud»). Es el nombre accesible. */
  children: ReactNode;
};

/** Lanza una acción en la página. Si lleva a otra página sin hacer nada más, usa Enlace. */
export function Boton({ variante = 'principal', icono, children, ...props }: BotonProps) {
  return (
    <Button {...props} className={`boton-ds boton-ds--${variante} boton`}>
      {icono && (
        <span className="boton-ds__icono" aria-hidden="true">
          {icono}
        </span>
      )}
      <span className="boton-ds__texto">{children}</span>
    </Button>
  );
}
