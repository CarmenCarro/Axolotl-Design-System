// Ficha del Enlace: la redacción de su página de especificación. La pinta Enlace.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Enlace',
  componente: 'Enlace',
  descripcion:
    'Lleva a otra página, dentro o fuera del sitio. Si ejecuta una acción en la misma página (filtrar, enviar), usa Botón.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1426',
  variantes: {
    resumen:
      'Dos tonos (por defecto y sobre la barra de marca), dos tipos (interno y externo) y tres estados. Propiedad: Texto.',
    lista: [
      { nombre: 'Por defecto', historia: 'PorDefecto' },
      { nombre: 'Sobre marca', historia: 'SobreMarca', explicacion: 'Para la barra de navegación morada.' },
      { nombre: 'Externo', historia: 'Externo' },
    ],
  },
  anatomia: [
    {
      nombre: 'Texto',
      selector: '.enlace-ds__texto',
      lado: 'abajo',
      explicacion: 'Dice a dónde lleva, no «clic aquí». Estilo Enlace, subrayado.',
    },
    {
      nombre: 'Icono externo',
      selector: '.icono-ds',
      lado: 'arriba',
      explicacion: 'Solo en enlaces a otros sitios. Decorativo; el aviso va en el nombre accesible.',
    },
  ],
  uso: {
    haz: [
      'Escribe el destino: «Lee qué debes tener listo antes de adoptar».',
      'Mantén el subrayado: es lo que lo distingue del texto sin depender del color (1.4.1).',
      'Marca los enlaces externos con el icono y el aviso.',
    ],
    noHagas: [
      'No uses «aquí» o «ver más» sin contexto.',
      'No abras otra pestaña sin avisar.',
      'No quites el subrayado en el estado normal.',
    ],
  },
  ejemplo: `import { Enlace } from '@axolotl-ds/react';

<Enlace href="https://…" externo>
  Lee qué debes tener listo antes de adoptar
</Enlace>`,
} satisfies FichaComponente;
