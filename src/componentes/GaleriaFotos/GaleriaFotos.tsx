import { useState } from 'react';
import { ToggleButton, Toolbar, type ToggleButtonProps } from 'react-aria-components';
import { Icono } from '../Icono';
import './GaleriaFotos.css';

export type FotoEjemplar = {
  src: string;
  /** Describe al perro en esa foto: «Cejitas, perro chico de pelo largo gris y café». */
  alt: string;
};

export type MiniaturaProps = Omit<ToggleButtonProps, 'className' | 'style' | 'children'> & {
  /** La foto de la miniatura. */
  src: string;
  /** Nombre de la miniatura por su posición: «Foto 2 de 4 de Cejitas». Es el nombre del botón. */
  alt: string;
};

/** Botón con una foto que cambia la imagen principal de la Galería de fotos. La seleccionada lleva borde de 2 px. */
export function Miniatura({ src, alt, ...props }: MiniaturaProps) {
  return (
    <ToggleButton {...props} className="miniatura-ds">
      <img className="miniatura-ds__foto" src={src} alt={alt} />
    </ToggleButton>
  );
}

export type GaleriaFotosProps = {
  /** Nombre del ejemplar: da nombre al grupo («Fotos de Cejitas») y a cada miniatura. */
  nombre: string;
  /** De 2 a 6 fotos. Con una lista vacía, enseña el estado vacío. */
  fotos: FotoEjemplar[];
  /** Posición de la foto que se ve en grande, empezando por 0. Sin ella, empieza en la primera. */
  seleccionada?: number;
  /** Se llama con la posición de la miniatura elegida. */
  onSelectionChange?: (posicion: number) => void;
};

/** Muestra una foto grande de un ejemplar y deja cambiarla con las miniaturas de debajo. */
export function GaleriaFotos({ nombre, fotos, seleccionada, onSelectionChange }: GaleriaFotosProps) {
  const [interna, setInterna] = useState(seleccionada ?? 0);
  const actual = seleccionada ?? interna;

  if (fotos.length === 0) {
    // Sin fotos no hay grupo ni botones: se lee como texto normal y la huella es decorativa.
    return (
      <div className="galeria-fotos-ds galeria-fotos-ds--vacia">
        <span className="galeria-fotos-ds__huella">
          <Icono nombre="paw-print" />
        </span>
        {/* Un solo texto: si no, el lector lo lee en dos trozos. */}
        <p className="galeria-fotos-ds__titulo-vacio cuerpo-fuerte">{`${nombre} aún no tiene fotos`}</p>
        <p className="galeria-fotos-ds__texto-vacio cuerpo-pequeno">Las subiremos en cuanto las tengamos.</p>
      </div>
    );
  }

  const elegir = (posicion: number) => {
    setInterna(posicion);
    onSelectionChange?.(posicion);
  };

  return (
    <div className="galeria-fotos-ds">
      <img className="galeria-fotos-ds__principal" src={fotos[actual].src} alt={fotos[actual].alt} />
      <Toolbar aria-label={`Fotos de ${nombre}`} className="galeria-fotos-ds__miniaturas">
        {fotos.map((foto, i) => (
          <Miniatura
            key={foto.src}
            src={foto.src}
            alt={`Foto ${i + 1} de ${fotos.length} de ${nombre}`}
            isSelected={i === actual}
            // Tabindex itinerante, como pide la APG: Tab entra solo por la seleccionada y las flechas
            // mueven el foco por las demás.
            excludeFromTabOrder={i !== actual}
            // Una miniatura elegida no se desmarca: siempre hay una foto en grande.
            onChange={() => elegir(i)}
          />
        ))}
      </Toolbar>
    </div>
  );
}
