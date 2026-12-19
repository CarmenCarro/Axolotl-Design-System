// Ficha del Campo de texto: la redacción de su página de especificación. La pinta CampoTexto.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Campo de texto',
  componente: 'CampoTexto',
  descripcion:
    'Pide un dato corto: nombre, calle, código postal o la búsqueda por nombre en la galería. La etiqueta siempre está visible, encima del campo.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1427',
  variantes: {
    resumen: 'Cinco estados. Propiedades: Etiqueta, Valor, Ayuda, Mensaje de error, Con ayuda, Opcional, Con icono.',
    lista: [
      { nombre: 'Normal', historia: 'Normal' },
      { nombre: 'Error', historia: 'ErrorCampo' },
      { nombre: 'Deshabilitado', historia: 'Deshabilitado' },
      {
        nombre: 'Solo lectura',
        historia: 'SoloLectura',
        explicacion: 'Para los datos que vienen de la cuenta: se pueden leer y copiar, pero no cambiar.',
      },
      { nombre: 'Opcional', historia: 'Opcional' },
      { nombre: 'Con icono', historia: 'ConIcono', explicacion: 'Muestra la lupa, para búsquedas.' },
    ],
  },
  anatomia: [
    {
      nombre: 'Etiqueta',
      selector: '.campo-texto-ds__etiqueta',
      lado: 'izquierda',
      explicacion: 'Estilo Etiqueta. Dice qué dato se pide. «(opcional)» cuando aplique.',
    },
    {
      nombre: 'Ayuda',
      selector: '.campo-texto-ds__ayuda',
      lado: 'derecha',
      explicacion: 'Formato o para qué se usa el dato. Va antes de la caja para que se lea primero.',
    },
    {
      nombre: 'Caja',
      selector: '.campo-texto-ds__caja',
      lado: 'izquierda',
      explicacion: '44 px de alto, borde UI/Borde de 1 px (2 px en foco y error).',
    },
    {
      nombre: 'Mensaje de error',
      selector: '.campo-texto-ds__error',
      lado: 'derecha',
      explicacion: 'Icono y texto en Texto/Semántica/Error. Dice cómo corregir, no solo qué falló.',
    },
  ],
  uso: {
    haz: [
      'Escribe errores que digan cómo resolverlos: «Escribe un código postal de 5 números».',
      'Marca solo los campos opcionales; avisa al inicio que los demás son obligatorios.',
      'Usa Solo lectura para los datos que vienen de la cuenta, como el nombre.',
    ],
    noHagas: [
      'No uses el marcador (placeholder) como etiqueta.',
      'No señales el error solo con el borde rojo: siempre con texto e icono.',
      'No deshabilites campos para mostrar datos; usa Solo lectura para que se puedan leer y copiar.',
    ],
  },
  ejemplo: `import { CampoTexto } from '@axolotl-ds/react';

<CampoTexto
  etiqueta="Nombre"
  ayuda="Como aparece en tu identificación."
  error={errores.nombre}
/>`,
} satisfies FichaComponente;
