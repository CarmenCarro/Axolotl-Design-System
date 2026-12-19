// Ficha del Botón: la redacción de su página de especificación, como datos. La pinta Boton.mdx
// y la lee scripts/generar-docs-agentes.mjs para la documentación que viaja en el paquete de npm.
// Los textos son los de la Ficha de Figma; nada se escribe aparte para los agentes.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Botón',
  componente: 'Boton',
  descripcion:
    'Lanza una acción en la página: enviar un formulario, abrir un diálogo, guardar. Si lleva a otra página sin hacer nada más, usa Enlace.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1425',
  variantes: {
    resumen: 'Tres variantes y cuatro estados. Propiedades: Texto, Con icono (muestra un Icono antes del texto).',
    lista: [
      { nombre: 'Principal', historia: 'Principal', explicacion: 'Para la acción más importante de la pantalla. Solo una por pantalla.' },
      { nombre: 'Secundario', historia: 'Secundario' },
      { nombre: 'Neutro', historia: 'Neutro' },
      { nombre: 'Con icono', historia: 'ConIcono' },
      {
        nombre: 'Deshabilitado',
        historia: 'Deshabilitado',
        explicacion: 'Solo cuando la acción no existe todavía. Nunca para validar un formulario.',
      },
    ],
  },
  anatomia: [
    {
      nombre: 'Icono',
      selector: '.boton-ds__icono',
      lado: 'arriba',
      explicacion: 'Opcional. Refuerza el verbo; es decorativo (aria-hidden). Separado espacio/2 del texto.',
    },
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
      'Empieza el texto con un verbo: «Enviar solicitud».',
      'Usa una sola variante Principal por pantalla: «Conocerle» en la ficha de Blanca.',
      'Pon el botón donde termina la tarea: al final del formulario, «Enviar solicitud».',
    ],
    noHagas: [
      'No uses un Botón para ir a otra página: usa Enlace.',
      'No pongas textos vagos como «Aceptar» u «OK».',
      'No deshabilites el botón para validar: deja que se pulse y explica el error.',
    ],
  },
  ejemplo: `import { Boton } from '@axolotl-ds/react';

<Boton variante="principal" onPress={enviar}>
  Enviar solicitud
</Boton>`,
} satisfies FichaComponente;
