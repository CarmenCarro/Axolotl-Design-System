import { useState } from 'react';
import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectDecorativos } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { Boton } from '../Boton';
import { Aviso, type TipoAviso } from './Aviso';

const meta = preview.meta({
  component: Aviso,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: {
    tipo: 'informacion',
    titulo: 'Antes de empezar',
    children: 'Al continuar llenarás una solicitud que enviaremos al refugio.',
  },
});

/* ---------- Variantes de Figma: una historia por valor de «Tipo» ---------- */

export const Informacion = meta.story({ name: 'Información' });

export const Exito = meta.story({
  name: 'Éxito',
  args: { tipo: 'exito', titulo: 'Solicitud enviada', children: 'El refugio te escribirá en 3 días hábiles.' },
});

export const Alerta = meta.story({
  args: { tipo: 'alerta', titulo: 'Enviar no garantiza la adopción', children: 'El refugio revisa cada solicitud y puede pedirte una visita.' },
});

export const ErrorAviso = meta.story({
  name: 'Error',
  args: { tipo: 'error', titulo: 'Revisa 2 respuestas', children: 'Falta tu código postal y el motivo de adoptar.' },
});

/* ---------- Propiedad booleana de Figma: Con título ---------- */

export const SinTitulo = meta.story({
  name: 'Sin título',
  args: { titulo: undefined, children: 'Todos los ejemplares están vacunados y esterilizados.' },
  // Sin rol: un aviso que ya está al cargar la página no se anuncia.
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('alert')).toBeNull();
    await expect(canvas.queryByRole('status')).toBeNull();
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorEstatico = meta.story({
  name: 'Lector: estático',
  play: async ({ canvasElement }) => {
    const lector = await iniciarLector();
    // Primero entra en el párrafo del título; después lee su texto.
    await lector.leerSiguiente();
    await lector.leerSiguiente();
    await lector.expectAnuncio('Antes de empezar');
    // El icono no se oye: ni como imagen en el lector ni fuera de un aria-hidden.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

/** Un formulario mínimo: el aviso aparece al pulsar el botón, como tras enviar. */
function TrasEnviar({ tipo, titulo, texto, boton }: { tipo: TipoAviso; titulo: string; texto: string; boton: string }) {
  const [enviado, setEnviado] = useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'start', gap: 'var(--espacio-4)' }}>
      {enviado && (
        <Aviso tipo={tipo} titulo={titulo} anunciar>
          {texto}
        </Aviso>
      )}
      <Boton onPress={() => setEnviado(true)}>{boton}</Boton>
    </div>
  );
}

export const LectorError = meta.story({
  name: 'Lector: error tras enviar',
  render: () => <TrasEnviar tipo="error" titulo="Revisa 2 respuestas" texto="Falta tu código postal y el motivo de adoptar." boton="Continuar" />,
  play: async ({ canvas, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Intro', () => userEvent.keyboard('{Enter}'));
    await lector.expectAnuncio('assertive: Revisa 2 respuestas Falta tu código postal y el motivo de adoptar.');
    // El foco no se mueve: sigue en el botón.
    await expect(canvas.getByRole('button', { name: 'Continuar' })).toHaveFocus();
    await expect(canvas.getByRole('alert')).toBeInTheDocument();
  },
});

export const LectorExito = meta.story({
  name: 'Lector: éxito tras enviar',
  render: () => <TrasEnviar tipo="exito" titulo="Solicitud enviada" texto="El refugio te escribirá en 3 días hábiles." boton="Enviar solicitud" />,
  play: async ({ canvas, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Intro', () => userEvent.keyboard('{Enter}'));
    await lector.expectAnuncio('polite: Solicitud enviada El refugio te escribirá en 3 días hábiles.');
    await expect(canvas.getByRole('status')).toBeInTheDocument();
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

function Matriz() {
  return (
    <div style={{ display: 'grid', gap: 'var(--espacio-4)' }}>
      {(['informacion', 'exito', 'alerta', 'error'] as const).map((tipo) => (
        <Aviso key={tipo} tipo={tipo} titulo="Antes de empezar">
          Al continuar llenarás una solicitud que enviaremos al refugio.
        </Aviso>
      ))}
    </div>
  );
}

export const MatrizVariantes = meta.story({
  name: 'Matriz',
  render: () => <Matriz />,
});

export const ModoOscuro = meta.story({
  name: 'Modo oscuro',
  globals: { theme: 'oscuro' },
  // Fuera del menú lateral: el modo se cambia en la barra superior. Sigue en la página
  // de documentación y en los tests, que pasan axe en oscuro.
  tags: ['!dev'],
  render: () => <Matriz />,
});
