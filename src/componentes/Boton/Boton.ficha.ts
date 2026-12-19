// Ficha del Botón: la redacción de su página de especificación. La pinta Boton.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Botón',
  componente: 'Boton',
  descripcion:
    'Lanza una acción en la página: buscar, conocer a un ejemplar, continuar o enviar la solicitud. Si lleva a otra página sin hacer nada más, usa Enlace.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1425',
  variantes: {
    resumen: 'Tres variantes y cuatro estados. Propiedades: Texto, Icono izquierdo (un Icono antes del texto) e Icono derecho (un Icono después del texto).',
    lista: [
      { nombre: 'Principal', historia: 'Principal', explicacion: 'Para la acción más importante de la pantalla. Solo una por pantalla.' },
      { nombre: 'Secundario', historia: 'Secundario', explicacion: 'Para acciones de apoyo.' },
      { nombre: 'Neutro', historia: 'Neutro', explicacion: 'Para acciones repetidas en listas, como «Conocerle» en cada tarjeta.' },
      { nombre: 'Icono izquierdo', historia: 'ConIconoIzquierdo' },
      { nombre: 'Icono derecho', historia: 'ConIconoDerecho' },
      {
        nombre: 'Deshabilitado',
        historia: 'Deshabilitado',
        explicacion: 'Deshabilitado no recibe foco y solo se usa cuando la acción no existe, nunca por validación.',
      },
    ],
  },
  anatomia: [
    { nombre: 'Icono', selector: '.boton-ds__icono', lado: 'arriba', explicacion: 'Opcional y decorativo, a la izquierda o a la derecha del texto. El nombre lo da el texto.' },
    {
      nombre: 'Texto',
      selector: '.boton-ds__texto',
      lado: 'abajo',
      explicacion: 'Un verbo que dice qué pasa: «Enviar solicitud», «Conocerle». Estilo Botón.',
    },
    {
      nombre: 'Contenedor',
      selector: '.boton-ds',
      lado: 'derecha',
      explicacion:
        '48 px de alto (mínimo 44, objetivo/minimo): relleno espacio/3 arriba y abajo, con el borde dentro, y espacio/5 a los lados. Radio radio/control.',
    },
  ],
  uso: {
    haz: [
      'Una sola acción Principal por pantalla: «Continuar» o «Enviar solicitud».',
      'Usa Neutro para acciones repetidas en listas y di a quién se refiere: «Conocerle» con aria-label «Conocer a Blanca».',
      'Deja el botón Enviar siempre activo y explica los errores al pulsarlo.',
    ],
    noHagas: [
      'No pongas dos botones Principales juntos.',
      'No deshabilites un botón para indicar que falta información: no se sabe por qué.',
      'No uses un botón para navegar a otra página; usa Enlace.',
    ],
  },
  ejemplo: `import { Boton, Icono } from '@axolotl-ds/react';

<Boton variante="principal" iconoIzquierdo={<Icono nombre="heart" />}>
  Enviar solicitud
</Boton>`,
} satisfies FichaComponente;
