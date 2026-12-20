import type { ReactNode } from 'react';
import {
  FieldError,
  Label,
  Text,
  Radio as RadioAria,
  RadioGroup,
  type RadioGroupProps,
  type RadioProps as RadioAriaProps,
} from 'react-aria-components';
import { Icono } from '../Icono';
import './GrupoRadio.css';

export type GrupoRadioProps = Omit<RadioGroupProps, 'className' | 'style' | 'children' | 'isInvalid'> & {
  /** La pregunta del grupo (legend), en Cuerpo/Fuerte. Siempre visible: es el nombre accesible del grupo. */
  etiqueta: string;
  /** Ayuda debajo de la pregunta: si se elige una o varias («Elige solo una opción.»). */
  ayuda?: string;
  /** Mensaje de error del grupo, debajo de la pregunta. Si lo hay, el grupo pasa a Error. */
  error?: string;
  /** Los Radio del grupo. */
  children: ReactNode;
};

/** Grupo de radios: responde una pregunta con una sola opción. Si pueden ser varias, usa Casilla. */
export function GrupoRadio({ etiqueta, ayuda, error, children, ...props }: GrupoRadioProps) {
  return (
    <RadioGroup {...props} isInvalid={Boolean(error)} validationBehavior="aria" className="grupo-radio-ds">
      <Label className="grupo-radio-ds__etiqueta cuerpo-fuerte">{etiqueta}</Label>
      {ayuda && (
        <Text slot="description" className="grupo-radio-ds__ayuda cuerpo-pequeno">
          {ayuda}
        </Text>
      )}
      <FieldError className="grupo-radio-ds__error">
        <Icono nombre="circle-exclamation-point" />
        <span className="grupo-radio-ds__texto-error etiqueta">{error}</span>
      </FieldError>
      <div className="grupo-radio-ds__opciones">{children}</div>
    </RadioGroup>
  );
}

export type RadioProps = Omit<RadioAriaProps, 'className' | 'style' | 'children'> & {
  /** Valor que toma el grupo al marcar este radio. */
  value: string;
  /** Texto de la opción (propiedad «Texto» de Figma). Es el nombre accesible y también se puede pulsar. */
  children: ReactNode;
};

/** Una opción de un GrupoRadio. Toda la fila, control y texto, se puede pulsar. */
export function Radio({ children, ...props }: RadioProps) {
  return (
    <RadioAria {...props} className="radio-ds">
      <span className="radio-ds__control" aria-hidden="true" />
      <span className="radio-ds__texto cuerpo-base">{children}</span>
    </RadioAria>
  );
}
