import { FieldError, Input, Label, Text, TextField, type TextFieldProps } from 'react-aria-components';
import { Icono } from '../Icono';
import './CampoTexto.css';

export type CampoTextoProps = Omit<TextFieldProps, 'className' | 'style' | 'children' | 'isInvalid'> & {
  /** Etiqueta visible, siempre encima del campo. Es el nombre accesible. */
  etiqueta: string;
  /** Ayuda: formato o para qué se usa el dato. Va antes de la caja para que se lea primero. */
  ayuda?: string;
  /** Mensaje de error. Si lo hay, el campo pasa a Error. Dice cómo corregir, no solo qué falló. */
  error?: string;
  /** Marca el campo como opcional: «(opcional)» junto a la etiqueta. Márcalo solo en los pocos campos no obligatorios. */
  opcional?: boolean;
  /** Propiedad «Con icono» de Figma: muestra la lupa, para búsquedas. */
  icono?: boolean;
};

/** Pide un dato corto: nombre, calle, código postal o la búsqueda por nombre en la galería. */
export function CampoTexto({ etiqueta, ayuda, error, opcional = false, icono = false, ...props }: CampoTextoProps) {
  return (
    <TextField {...props} isInvalid={Boolean(error)} validationBehavior="aria" className="campo-texto-ds">
      <Label className="campo-texto-ds__etiqueta">
        <span className="etiqueta">{etiqueta}</span>
        {opcional && <span className="campo-texto-ds__opcional cuerpo-pequeno"> (opcional)</span>}
      </Label>
      {ayuda && (
        <Text slot="description" className="campo-texto-ds__ayuda cuerpo-pequeno">
          {ayuda}
        </Text>
      )}
      <div className="campo-texto-ds__caja">
        {icono && <Icono nombre="search" />}
        <Input className="campo-texto-ds__valor cuerpo-base" />
      </div>
      <FieldError className="campo-texto-ds__error">
        <Icono nombre="circle-exclamation-point" />
        <span className="etiqueta">{error}</span>
      </FieldError>
    </TextField>
  );
}
