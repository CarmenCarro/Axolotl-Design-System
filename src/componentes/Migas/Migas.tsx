import { Enlace } from '../Enlace';
import { Icono } from '../Icono';
import './Migas.css';

export type MigaItem = {
  /** Página a la que lleva la miga. */
  href: string;
  /** Texto de la miga: el título de esa página. */
  texto: string;
};

export type MigasProps = {
  /** Las páginas de la ruta, de la primera a la anterior a la actual. */
  items: MigaItem[];
  /** Título de la página actual: texto, no enlace, con aria-current="page". */
  actual: string;
};

/** Migas de pan: la ruta hasta la página actual, con enlaces internos separados por chevrons decorativos. */
export function Migas({ items, actual }: MigasProps) {
  return (
    <nav aria-label="Migas de pan" className="migas-ds">
      {/* Una ol sin nombre propio: el de la navegación ya basta. (Breadcrumbs de React Aria le pone
          «Breadcrumbs», en inglés, y el lector lo repetía.) */}
      <ol className="migas-ds__lista">
        {items.map((item) => (
          <li key={item.href} className="migas-ds__item">
            <Enlace href={item.href}>{item.texto}</Enlace>
            <Icono nombre="chevron-right" />
          </li>
        ))}
        <li className="migas-ds__item">
          <span className="migas-ds__actual cuerpo-base" aria-current="page">
            {actual}
          </span>
        </li>
      </ol>
    </nav>
  );
}
