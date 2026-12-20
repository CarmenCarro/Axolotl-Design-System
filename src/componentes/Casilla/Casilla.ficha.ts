// Ficha de la Casilla: la redacción de su página de especificación. La pinta Casilla.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Opción (casilla)',
  componente: 'Casilla',
  descripcion:
    'Responde las preguntas del formulario. Radio cuando la respuesta es una sola; Casilla cuando pueden ser varias o para aceptar el aviso de privacidad.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1429',
  variantes: {
    resumen: 'Dos tipos, marcado o no, y tres estados. Propiedad: Texto. Esta página es la de la Casilla; el Radio tiene la suya.',
    lista: [
      { nombre: 'No marcado', historia: 'Normal' },
      { nombre: 'Marcado', historia: 'Marcado' },
      { nombre: 'Foco', historia: 'Foco' },
      { nombre: 'Deshabilitado', historia: 'Deshabilitado' },
    ],
  },
  anatomia: [
    {
      nombre: 'Control',
      selector: '.casilla-ds__control',
      lado: 'arriba',
      explicacion: '24 px, borde de 2 px UI/Borde (3:1). Marcado: relleno o punto morado y marca blanca.',
    },
    { nombre: 'Texto', selector: '.casilla-ds__texto', lado: 'abajo', explicacion: 'Estilo Cuerpo/Base. Al pulsarlo también se marca la opción.' },
    { nombre: 'Fila', selector: '.casilla-ds', lado: 'derecha', explicacion: 'Mínimo 44 px de alto; es toda el área que se puede pulsar.' },
  ],
  uso: {
    haz: [
      'Escribe la pregunta como legend del grupo y di si se elige una o varias.',
      'Quita los prefijos «A) B) C)»: el lector de pantalla ya anuncia «1 de 5».',
      'Muestra el error del grupo debajo de la pregunta, no en cada opción.',
    ],
    noHagas: [
      'No preselecciones respuestas del cuestionario.',
      'No uses casillas para opciones que se excluyen entre sí.',
      'No hagas que solo el círculo o el cuadro respondan al clic.',
    ],
  },
  ejemplo: `import { Casilla } from '@axolotl-ds/react';

<Casilla>He leído el aviso de privacidad.</Casilla>`,
} satisfies FichaComponente;
