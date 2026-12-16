import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Icono } from '../Icono';
import { Boton } from './Boton';

const meta = preview.meta({
  component: Boton,
  args: { children: 'Enviar solicitud', onPress: fn() },
});

/* ---------- Variantes de Figma: una historia por valor de «Variante» ---------- */

export const Principal = meta.story({ args: { variante: 'principal' } });

export const Secundario = meta.story({ args: { variante: 'secundario' } });

export const Neutro = meta.story({ args: { variante: 'neutro', children: 'Cancelar' } });

export const ConIcono = meta.story({
  name: 'Con icono',
  // El Icono de Lucide que se usa en Figma, antes del texto.
  args: { icono: <Icono nombre="heart" /> },
});

/* ---------- Estados de Figma ---------- */

export const Deshabilitado = meta.story({
  args: { isDisabled: true },
  play: async ({ canvas, args }) => {
    const boton = canvas.getByRole('button', { name: 'Enviar solicitud' });
    await expect(boton).toBeDisabled();
    await expect(args.onPress).not.toHaveBeenCalled();
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

const VARIANTES = ['principal', 'secundario', 'neutro'] as const;

function Matriz() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, max-content)', gap: 'var(--espacio-4)' }}>
      {VARIANTES.map((variante) => (
        <div key={variante} style={{ display: 'contents' }}>
          <Boton variante={variante}>Enviar solicitud</Boton>
          <Boton variante={variante} isDisabled>
            Enviar solicitud
          </Boton>
        </div>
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
  // de documentación.
  tags: ['!dev'],
  render: () => <Matriz />,
});
