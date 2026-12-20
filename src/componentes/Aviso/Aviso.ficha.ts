// Ficha del Aviso: la redacción de su página de especificación. La pinta Aviso.mdx y la lee
// scripts/generar-docs-agentes.mjs para la documentación del paquete.
import type { FichaComponente } from '../_docs/contrato-ficha';

export const ficha = {
  nombre: 'Aviso',
  componente: 'Aviso',
  descripcion:
    'Da contexto o confirma el resultado de una acción: que todos están vacunados, que enviar no garantiza la adopción, que la solicitud se envió o qué falta corregir.',
  figma: 'https://www.figma.com/design/4QaEIA6i3n4n0jaZVGMTNM/Axolotl-Design-System?node-id=208-1431',
  variantes: {
    resumen:
      'Cuatro tipos. Propiedades: Título, Texto, Con título. Si el aviso aparece tras una acción, pasa `anunciar` para que el lector de pantalla lo diga.',
    lista: [
      { nombre: 'Información', historia: 'Informacion' },
      { nombre: 'Éxito', historia: 'Exito' },
      { nombre: 'Alerta', historia: 'Alerta' },
      { nombre: 'Error', historia: 'ErrorAviso' },
      { nombre: 'Sin título', historia: 'SinTitulo' },
    ],
  },
  anatomia: [
    { nombre: 'Icono', selector: '.icono-ds', lado: 'arriba', explicacion: 'Refuerza el tipo; el texto ya lo dice. Icono de Lucide de 24 px.' },
    { nombre: 'Título', selector: '.aviso-ds__titulo', lado: 'arriba', explicacion: 'Opcional, Cuerpo/Fuerte en el color del rol. Resume el mensaje.' },
    { nombre: 'Texto', selector: '.aviso-ds__texto', lado: 'abajo', explicacion: 'Cuerpo/Base en el color del rol.' },
    { nombre: 'Contenedor', selector: '.aviso-ds', lado: 'derecha', explicacion: 'Fondo del rol, borde de 1 px y barra izquierda de 4 px, radio/control.' },
  ],
  uso: {
    haz: [
      'Usa Error como resumen al inicio del formulario, con enlaces a cada campo con error.',
      'Usa Éxito en la pantalla de confirmación y mueve el foco a su título.',
      'Mantén el texto corto y en lenguaje claro.',
    ],
    noHagas: [
      'No uses avisos para publicidad o información que no ayuda en la tarea.',
      'No cierres automáticamente los avisos de error o éxito.',
      'No pongas más de un aviso del mismo tipo seguido.',
    ],
  },
  ejemplo: `import { Aviso } from '@axolotl-ds/react';

<Aviso tipo="error" titulo="Revisa 2 respuestas" anunciar>
  Falta tu código postal y el motivo de adoptar.
</Aviso>`,
} satisfies FichaComponente;
