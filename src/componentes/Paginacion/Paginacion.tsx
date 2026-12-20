import { Button } from 'react-aria-components';
import { Icono } from '../Icono';
import './Paginacion.css';

export type PaginacionProps = {
  /** Número total de páginas. */
  total: number;
  /** Página actual, empezando por 1. Lleva aria-current="page". */
  actual: number;
  /** Se llama con la página elegida. Después, lleva el foco al título de los resultados. */
  onChange: (pagina: number) => void;
  /** Nombre de la navegación. Cámbialo solo si hay dos paginaciones en la misma página. */
  'aria-label'?: string;
};

/** Cuántos números de página se ven a la vez, como en el ejemplo de la Ficha. */
const VISIBLES = 4;

/** Las páginas que se enseñan: VISIBLES seguidas, con la actual dentro. */
function paginasVisibles(total: number, actual: number) {
  const cuantas = Math.min(VISIBLES, total);
  const inicio = Math.min(Math.max(1, actual - 1), total - cuantas + 1);
  return Array.from({ length: cuantas }, (_, i) => inicio + i);
}

/** Paginación de la galería: botones de 44 px para ir a la página anterior, a una página o a la siguiente. */
export function Paginacion({ total, actual, onChange, 'aria-label': etiqueta = 'Paginación' }: PaginacionProps) {
  return (
    <nav aria-label={etiqueta} className="paginacion-ds">
      <ul className="paginacion-ds__lista">
        <li>
          <Button
            aria-label="Página anterior"
            className="paginacion-ds__boton"
            isDisabled={actual <= 1}
            onPress={() => onChange(actual - 1)}
          >
            <Icono nombre="chevron-left" />
          </Button>
        </li>
        {paginasVisibles(total, actual).map((pagina) => (
          <li key={pagina}>
            <Button
              aria-label={`Página ${pagina}`}
              aria-current={pagina === actual ? 'page' : undefined}
              className={`paginacion-ds__boton ${pagina === actual ? 'boton' : 'cuerpo-base'}`}
              onPress={() => onChange(pagina)}
            >
              {pagina}
            </Button>
          </li>
        ))}
        <li>
          <Button
            aria-label="Página siguiente"
            className="paginacion-ds__boton"
            isDisabled={actual >= total}
            onPress={() => onChange(actual + 1)}
          >
            <Icono nombre="chevron-right" />
          </Button>
        </li>
      </ul>
    </nav>
  );
}
