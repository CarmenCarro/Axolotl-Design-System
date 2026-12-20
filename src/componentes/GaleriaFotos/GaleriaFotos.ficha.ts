// Ficha de la Galería de fotos: la redacción de su página de especificación. La pinta GaleriaFotos.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Galería de fotos',
  componente: 'GaleriaFotos',
  descripcion:
    'Muestra una foto grande de un ejemplar y deja cambiarla con las miniaturas de debajo. Si el ejemplar solo tiene una foto, usa la imagen de Tarjeta de ejemplar.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=2028-2',
  variantes: {
    resumen:
      'Galería de fotos tiene una propiedad, Contenido, con dos valores: Con fotos (una foto principal y cuatro Miniaturas, con la primera Seleccionada) y Sin fotos (el estado vacío: una huella y un texto, sin miniaturas). Miniatura tiene cuatro estados (Normal, Sobre, Seleccionada y Foco) y ninguna otra propiedad.',
    lista: [
      { nombre: 'Con fotos', historia: 'ConFotos' },
      { nombre: 'Sin fotos', historia: 'Vacio' },
      { nombre: 'Miniatura con foco', historia: 'Foco' },
    ],
  },
  anatomia: [
    {
      nombre: 'Foto principal',
      selector: '.galeria-fotos-ds__principal',
      lado: 'izquierda',
      explicacion:
        'Obligatoria. La foto en grande, con texto alternativo que describe al perro: «Cejitas, perro chico de pelo largo gris y café». Radio radio/tarjeta.',
    },
    {
      nombre: 'Miniatura seleccionada',
      selector: '.miniatura-ds[data-selected]',
      lado: 'abajo',
      explicacion: 'La que se ve en grande. Borde de 2 px (borde/ancho-fuerte) en Bordes/Acento/Primario, no solo un cambio de opacidad.',
    },
    {
      nombre: 'Miniaturas',
      selector: '.galeria-fotos-ds__miniaturas',
      lado: 'derecha',
      explicacion:
        'De 2 a 6 Miniaturas en columnas iguales, separadas espacio/4 entre sí y de la foto. Cada una es un botón de 96 px de alto (más que objetivo/minimo).',
    },
  ],
  uso: {
    haz: [
      'Pon primero la foto que mejor muestra al perro: es la que se ve al llegar a «Cejitas».',
      'Usa encuadres distintos del mismo perro: «la cara», «cuerpo entero», «jugando».',
      'Nombra cada miniatura por su posición: «Foto 2 de 4 de Cejitas».',
    ],
    noHagas: [
      'No marques la seleccionada solo con opacidad: usa el borde de 2 px.',
      'No pongas más de seis fotos: las miniaturas quedan demasiado pequeñas.',
      'No uses la galería para una sola foto: usa la imagen de Tarjeta de ejemplar.',
    ],
  },
  ejemplo: `import { GaleriaFotos } from '@axolotl-ds/react';

<GaleriaFotos
  nombre="Cejitas"
  fotos={fotos}
  seleccionada={0}
  onSelectionChange={setFoto}
/>`,
} satisfies FichaComponente;
