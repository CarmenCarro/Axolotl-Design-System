import type { ReactNode } from 'react';
import { Switch, type SwitchProps } from 'react-aria-components';
import { Icono, type NombreIcono } from '../Icono';
import './Interruptor.css';

export type InterruptorProps = Omit<SwitchProps, 'className' | 'style' | 'children'> & {
  /** Nombra el ajuste y no cambia con el estado: «Modo oscuro». Es el nombre accesible. */
  children: ReactNode;
  /** Icono decorativo antes del texto (propiedad «Con icono» de Figma), como «moon» para el modo oscuro. */
  icono?: NombreIcono;
};

/** Activa o desactiva un ajuste que se aplica al momento, como el modo oscuro. Si la elección se envía con un formulario, usa Casilla. */
export function Interruptor({ children, icono, ...props }: InterruptorProps) {
  return (
    <Switch {...props} className="interruptor-ds">
      {icono && <Icono nombre={icono} />}
      <span className="interruptor-ds__texto cuerpo-base">{children}</span>
      <span className="interruptor-ds__riel" aria-hidden="true">
        <span className="interruptor-ds__pomo" />
      </span>
    </Switch>
  );
}
