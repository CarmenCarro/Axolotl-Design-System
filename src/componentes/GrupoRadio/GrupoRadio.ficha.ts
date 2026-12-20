// Ficha del Grupo de radios: la redacción de su página de especificación. La pinta GrupoRadio.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Opción (radio)',
  componente: 'GrupoRadio',
  descripcion:
    'Responde las preguntas del formulario. Radio cuando la respuesta es una sola; Casilla cuando pueden ser varias o para aceptar el aviso de privacidad.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1429',
  variantes: {
    resumen: 'Dos tipos, marcado o no, y tres estados. Propiedad: Texto. Esta página es la del Radio; la Casilla tiene la suya.',
    lista: [
      { nombre: 'No marcado', historia: 'Normal' },
      { nombre: 'Marcado', historia: 'Marcado' },
      { nombre: 'Foco', historia: 'Foco' },
      { nombre: 'Deshabilitado', historia: 'Deshabilitado' },
      { nombre: 'Error', historia: 'ErrorGrupo', explicacion: 'El error se muestra a nivel de grupo con Texto/Semántica/Error e icono.' },
      {
        nombre: 'Ejemplo: pregunta con error',
        historia: 'EjemploError',
        explicacion: 'La pregunta en Cuerpo/Fuerte, la ayuda y el error debajo, y una barra izquierda de 4 px en Bordes/Semánticos/Error.',
      },
      { nombre: 'Ejemplo: pregunta respondida', historia: 'EjemploRespondida' },
    ],
  },
  anatomia: [
    { nombre: 'Pregunta', selector: '.grupo-radio-ds__etiqueta', lado: 'izquierda', explicacion: 'La legend del grupo, en Cuerpo/Fuerte. Es el nombre del grupo.' },
    {
      nombre: 'Ayuda',
      selector: '.grupo-radio-ds__ayuda',
      lado: 'derecha',
      explicacion: 'Dice si se elige una o varias: «Elige solo una opción.». Cuerpo/Pequeño en Texto/Neutra/Secundaria.',
    },
    {
      nombre: 'Mensaje de error',
      selector: '.grupo-radio-ds__error',
      lado: 'derecha',
      explicacion: 'Icono y texto en Texto/Semántica/Error, Etiqueta con peso medio. Con error, el grupo lleva una barra izquierda de 4 px.',
    },
    {
      nombre: 'Control',
      selector: '.radio-ds__control',
      lado: 'arriba',
      explicacion: '24 px, borde de 2 px UI/Borde (3:1). Marcado: relleno o punto morado y marca blanca.',
    },
    { nombre: 'Texto', selector: '.radio-ds__texto', lado: 'abajo', explicacion: 'Estilo Cuerpo/Base. Al pulsarlo también se marca la opción.' },
    { nombre: 'Fila', selector: '.radio-ds', lado: 'derecha', explicacion: 'Mínimo 44 px de alto; es toda el área que se puede pulsar.' },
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
  ejemplo: `import { GrupoRadio, Radio } from '@axolotl-ds/react';

<GrupoRadio
  etiqueta="1. ¿Cuál es el motivo principal para adoptar?"
  ayuda="Elige solo una opción."
  error={errores.motivo}
>
  <Radio value="compania">Compañía y afecto: busco un compañero de vida.</Radio>
</GrupoRadio>`,
} satisfies FichaComponente;
