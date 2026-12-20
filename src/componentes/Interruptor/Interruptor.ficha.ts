// Ficha del Interruptor: la redacción de su página de especificación. La pinta Interruptor.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Interruptor',
  componente: 'Interruptor',
  descripcion:
    'Activa o desactiva un ajuste que se aplica al momento, como el modo oscuro. Si la elección se envía con un formulario, usa Opción (casilla).',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=2025-2',
  variantes: {
    resumen: 'Dos valores y cuatro estados. Propiedades: Texto, Con icono (muestra un Icono antes del texto).',
    lista: [
      { nombre: 'Apagado', historia: 'Apagado' },
      { nombre: 'Encendido', historia: 'Encendido' },
      { nombre: 'Con icono', historia: 'ConIcono' },
      { nombre: 'Foco', historia: 'Foco' },
      { nombre: 'Deshabilitado', historia: 'Deshabilitado', explicacion: 'Solo cuando el ajuste no está disponible.' },
    ],
  },
  anatomia: [
    { nombre: 'Icono', selector: '.icono-ds', lado: 'arriba', explicacion: 'Opcional y decorativo: moon para el modo oscuro. El nombre lo da el texto.' },
    {
      nombre: 'Texto',
      selector: '.interruptor-ds__texto',
      lado: 'abajo',
      explicacion: 'Nombra el ajuste y no cambia con el estado: «Modo oscuro». Estilo Cuerpo/Base.',
    },
    {
      nombre: 'Riel',
      selector: '.interruptor-ds__riel',
      lado: 'abajo',
      explicacion: 'Muestra el estado: Encendido en Fondos/Marca/Base. Borde borde/ancho-fuerte, radio/completo, relleno espacio/1 y espacio/5.',
    },
    {
      nombre: 'Pomo',
      selector: '.interruptor-ds__pomo',
      lado: 'arriba',
      explicacion: 'Círculo de 24 px: a la derecha en Apagado y del lado del texto, a la izquierda, en Encendido. Contraste de 3:1 o más con el riel.',
    },
  ],
  uso: {
    haz: [
      'Nombra el ajuste, no la acción: «Modo oscuro», no «Activar».',
      'Aplica el cambio al momento, sin botón de «Guardar».',
      'Pon el texto a la izquierda y el riel a la derecha, alineado con los demás ajustes.',
    ],
    noHagas: [
      'No cambies el texto según el estado («Modo claro» / «Modo oscuro»): se confunde con el valor.',
      'No lo uses en un formulario que se envía; usa Opción (casilla).',
      'No muestres el estado solo con el color: la posición del pomo también lo dice.',
    ],
  },
  ejemplo: `import { Interruptor } from '@axolotl-ds/react';

<Interruptor icono="moon" isSelected={oscuro} onChange={setOscuro}>
  Modo oscuro
</Interruptor>`,
} satisfies FichaComponente;
