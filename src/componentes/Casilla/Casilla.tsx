import type { ReactNode } from 'react';
import { Checkbox, type CheckboxProps } from 'react-aria-components';
import { Icono } from '../Icono';
import './Casilla.css';

export type CasillaProps = Omit<CheckboxProps, 'className' | 'style' | 'children'> & {
  /** Texto de la opción (propiedad «Texto» de Figma). Es el nombre accesible y también se puede pulsar. */
  children: ReactNode;
};

/** Casilla: marca una o varias opciones, o acepta algo, como el aviso de privacidad. Si la respuesta es una sola, usa GrupoRadio. */
export function Casilla({ children, ...props }: CasillaProps) {
  return (
    <Checkbox {...props} className="casilla-ds">
      {({ isSelected }) => (
        <>
          <span className="casilla-ds__control" aria-hidden="true">
            {isSelected && <Icono nombre="check" />}
          </span>
          <span className="casilla-ds__texto cuerpo-base">{children}</span>
        </>
      )}
    </Checkbox>
  );
}
