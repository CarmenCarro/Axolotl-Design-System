// Ficha del Indicador de pasos: la redacción de su página de especificación. La pinta IndicadorPasos.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
// La Ficha de Navegación de Figma no tiene Anatomía ni Uso: salen de sus guías de nombre, teclado y código.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Indicador de pasos',
  componente: 'IndicadorPasos',
  descripcion:
    'Muestra en qué paso del formulario dividido en tres pasos está la persona. Es una de las tres piezas de Navegación, con Paginación y Migas de pan.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1433',
  variantes: {
    resumen: 'Completado, Actual y Pendiente se distinguen por icono, número, grosor de borde y peso del texto, no solo por color. En pantallas de menos de 512 px, los pasos van uno debajo de otro.',
    lista: [
      { nombre: 'Primer paso', historia: 'PrimerPaso' },
      { nombre: 'Segundo paso', historia: 'SegundoPaso' },
      { nombre: 'Último paso', historia: 'UltimoPaso' },
      {
        nombre: 'Vertical',
        explicacion:
          'La disposición de las pantallas de menos de 512 px y del zoom al 400 %. Cambia sola con el ancho de la pantalla: no es una prop. Se ve en la historia «Móvil».',
      },
    ],
  },
  anatomia: [
    {
      nombre: 'Resumen',
      selector: '.indicador-pasos-ds__resumen',
      lado: 'arriba',
      explicacion: '«Paso 2 de 3: Tu hogar», texto real en Cuerpo/Fuerte. Va también en el título de la página.',
    },
    {
      nombre: 'Marca',
      selector: '.indicador-pasos-ds__paso--actual .indicador-pasos-ds__marca',
      lado: 'abajo',
      explicacion: 'Círculo de 32 px: check en Completado, número con borde de 2 px en Actual y de 1 px en Pendiente.',
    },
    { nombre: 'Línea', selector: '.indicador-pasos-ds__linea', lado: 'abajo', explicacion: 'Decorativa, 2 px en Bordes/Neutro/Base.' },
  ],
  uso: {
    haz: [
      'Repite el resumen «Paso 2 de 3: Tu hogar» en el título de la página.',
      'Marca el paso actual con aria-current="step".',
      'Mueve entre pasos con los botones Anterior y Continuar del formulario.',
    ],
    noHagas: [
      'No hagas los pasos clicables: el indicador no es interactivo.',
      'No distingas los estados solo por el color.',
      'No dejes los pasos completados sin el texto oculto «completado».',
    ],
  },
  ejemplo: `import { IndicadorPasos } from '@axolotl-ds/react';

<IndicadorPasos pasos={['Tus datos', 'Tu hogar', 'Compromiso']} actual={2} />`,
} satisfies FichaComponente;
