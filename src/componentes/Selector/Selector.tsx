import {
  Button,
  FieldError,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  type Key,
  type SelectProps,
} from 'react-aria-components';
import { Icono } from '../Icono';
import './Selector.css';

export type SelectorProps = Omit<SelectProps<object, 'single'>, 'className' | 'style' | 'children' | 'isInvalid' | 'selectionMode'> & {
  /** Etiqueta visible, siempre encima. Es el nombre accesible. */
  etiqueta: string;
  /** Opciones en orden lógico: cuatro o más, contando una neutra como «Todos». */
  opciones: string[];
  /** Mensaje de error. Si lo hay, el selector pasa a Error. Dice cómo corregir. */
  error?: string;
  /** Opción elegida (controlada). */
  value?: Key | null;
  /** Opción elegida al empezar (sin controlar). */
  defaultValue?: Key | null;
  /** Se llama al elegir otra opción. */
  onChange?: (value: Key | null) => void;
  /** Texto del botón cuando no hay opción elegida. Se oye junto a la etiqueta. */
  placeholder?: string;
};

/** Elige una opción de una lista de cuatro o más. Con tres o menos, usa Opción (radio). */
export function Selector({ etiqueta, opciones, error, placeholder = 'Selecciona una opción', ...props }: SelectorProps) {
  return (
    <Select {...props} placeholder={placeholder} isInvalid={Boolean(error)} validationBehavior="aria" className="selector-ds">
      {({ isOpen }) => (
        <>
          <Label className="selector-ds__etiqueta etiqueta">{etiqueta}</Label>
          <Button className="selector-ds__caja">
            <SelectValue className="selector-ds__valor cuerpo-base" />
            <Icono nombre={isOpen ? 'chevron-up' : 'chevron-down'} />
          </Button>
          <FieldError className="selector-ds__error">
            <Icono nombre="circle-exclamation-point" />
            <span className="etiqueta">{error}</span>
          </FieldError>
          <Popover className="selector-ds__lista" offset={0}>
            <ListBox className="selector-ds__opciones">
              {opciones.map((opcion) => (
                <ListBoxItem key={opcion} id={opcion} textValue={opcion} className="selector-ds__opcion">
                  {({ isSelected }) => (
                    <>
                      <span className={isSelected ? 'cuerpo-fuerte' : 'cuerpo-base'}>{opcion}</span>
                      {isSelected && <Icono nombre="check" />}
                    </>
                  )}
                </ListBoxItem>
              ))}
            </ListBox>
          </Popover>
        </>
      )}
    </Select>
  );
}
