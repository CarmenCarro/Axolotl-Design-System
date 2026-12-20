import { useId } from 'react';
import { Link } from 'react-aria-components';
import { EstadoAdopcion, type EstadoAdopcionProps } from '../EstadoAdopcion';
import { Etiqueta } from '../Etiqueta';
import type { NombreIcono } from '../Icono';
import '../Boton/Boton.css';
import './TarjetaEjemplar.css';

export type CaracteristicaEjemplar = {
  /** Icono de la Etiqueta: venus o mars, ruler, cake, battery… */
  icono: NombreIcono;
  /** Valor completo: «Energía media», no «Media». */
  texto: string;
};

export type TarjetaEjemplarProps = {
  /** Nombre del ejemplar, en tipo oración. Es el título (h3) y el nombre de la tarjeta. */
  nombre: string;
  /** Foto 4:3 y su texto alternativo, que describe al perro: «Blanca, perra blanca con orejas café». */
  foto: { src: string; alt: string };
  /** Estado de adopción: lo primero que se lee después de la foto. */
  estado: EstadoAdopcionProps['estado'];
  /** Con quién convive, sin «Convive con»: «niños, gatos y perros». */
  convive: string;
  /** Hasta cuatro características: sexo, tamaño, edad, energía. */
  caracteristicas: CaracteristicaEjemplar[];
  /** Página de detalle del ejemplar, a la que lleva «Conocer a [nombre]». */
  href: string;
};

/**
 * Presenta a cada perro en la galería con lo que hace falta para decidir si conocerlo. No es clicable
 * entera: solo «Conocer a [nombre]», que vale para machos y hembras.
 */
export function TarjetaEjemplar({ nombre, foto, estado, convive, caracteristicas, href }: TarjetaEjemplarProps) {
  const idNombre = useId();
  return (
    <article className="tarjeta-ejemplar-ds" aria-labelledby={idNombre}>
      <img className="tarjeta-ejemplar-ds__foto" src={foto.src} alt={foto.alt} />
      <div className="tarjeta-ejemplar-ds__contenido">
        <div className="tarjeta-ejemplar-ds__estado">
          <EstadoAdopcion estado={estado} />
        </div>
        <div className="tarjeta-ejemplar-ds__titulos">
          <h3 id={idNombre} className="tarjeta-ejemplar-ds__nombre titulo-2">
            {nombre}
          </h3>
          <p className="tarjeta-ejemplar-ds__convive cuerpo-pequeno">Convive con {convive}</p>
        </div>
        <ul className="tarjeta-ejemplar-ds__caracteristicas" aria-label="Características">
          {caracteristicas.map((c) => (
            <li key={c.texto}>
              <Etiqueta icono={c.icono}>{c.texto}</Etiqueta>
            </li>
          ))}
        </ul>
        {/* Lleva a otra página: es un enlace con el aspecto del Botón Neutro. El nombre del ejemplar va en
            el texto visible, así que se oye igual que se ve y dice a quién se refiere (WCAG 2.5.3). */}
        <Link href={href} className="tarjeta-ejemplar-ds__accion boton-ds boton-ds--neutro boton">
          {`Conocer a ${nombre}`}
        </Link>
      </div>
    </article>
  );
}
