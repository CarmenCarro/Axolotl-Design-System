import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-aria-components';
import { Icono } from '../Icono';
import './Enlace.css';

export type EnlaceProps = Omit<LinkProps, 'className' | 'style' | 'children' | 'target' | 'rel' | 'href'> & {
  /** Destino del enlace. Sin destino no es un enlace: usa Botón. */
  href: string;
  /** Tipo Externo de Figma: abre en otra pestaña, muestra el icono external-link y lo avisa en el nombre accesible. */
  externo?: boolean;
  /** Tono de Figma. Sobre marca, para la barra de navegación morada. */
  tono?: 'por-defecto' | 'sobre-marca';
  /** Texto visible: dice a dónde lleva («Lee qué debes tener listo antes de adoptar»), no «clic aquí». Es el nombre accesible. */
  children: ReactNode;
};

/** Lleva a otra página, dentro o fuera del sitio. Si ejecuta una acción en la misma página, usa Botón. */
export function Enlace({ externo = false, tono = 'por-defecto', children, ...props }: EnlaceProps) {
  return (
    <Link
      {...props}
      {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`enlace-ds enlace-ds--${tono}`}
    >
      <span className="enlace-ds__texto enlace">{children}</span>
      {externo && (
        <>
          <Icono nombre="external-link" />
          <span className="enlace-ds__aviso"> (se abre en otra pestaña)</span>
        </>
      )}
    </Link>
  );
}
