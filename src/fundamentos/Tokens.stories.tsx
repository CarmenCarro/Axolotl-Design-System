// Comprueba que los tokens que pinta Storybook (tokens.css) dan los mismos valores que Figma
// (figma.json), en los dos modos. No aparece en la barra lateral: solo se ejecuta como test.
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { estilosTexto, hexDeRol, medidas, primitivos, roles, type Modo } from '../tokens';

const MODOS: { modo: Modo; tema: 'light' | 'dark' }[] = [
  { modo: 'claro', tema: 'light' },
  { modo: 'oscuro', tema: 'dark' },
];

/** Hex de Figma (más opacidad en %) a "r, g, b, a" con canales 0–255 y alfa 0–1. */
const esperado = (hex: string, opacidad: number | null = null) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, opacidad == null ? 1 : opacidad / 100].join(', ');
};

/** Color calculado por el navegador (rgb(), rgba() o color(srgb …)) al mismo formato. */
const normaliza = (css: string) => {
  const nums = (css.match(/[\d.]+/g) ?? []).map(Number);
  const srgb = css.startsWith('color(');
  const [r, g, b] = nums.slice(0, 3).map((x) => Math.round(srgb ? x * 255 : x));
  const a = nums.length > 3 ? Number(nums[3].toFixed(2)) : 1;
  return [r, g, b, a].join(', ');
};

function MuestrasTokens() {
  return (
    <div>
      {MODOS.map(({ modo, tema }) => (
        <div key={modo} data-theme={tema}>
          {primitivos.map((p) => (
            <div key={p.css} data-token={p.css} data-modo={modo} style={{ backgroundColor: `var(${p.css})` }} />
          ))}
          {roles.map((r) => (
            <div key={r.css} data-token={r.css} data-modo={modo} style={{ backgroundColor: `var(${r.css})` }} />
          ))}
        </div>
      ))}
      {medidas.filter((m) => m.unidad === 'rem').map((m) => (
        <div key={m.css} data-medida={m.css} style={{ width: `var(${m.css})` }} />
      ))}
      {estilosTexto.map((e) => (
        <p key={e.clase} data-estilo={e.clase} className={e.clase}>Aa</p>
      ))}
    </div>
  );
}

const meta = {
  title: 'Fundamentos/Comprobaciones',
  component: MuestrasTokens,
  tags: ['!dev', '!autodocs'],
} satisfies Meta<typeof MuestrasTokens>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ColoresComoEnFigma: Story = {
  play: async ({ canvasElement }) => {
    const color = (css: string, modo: Modo) => {
      const el = canvasElement.querySelector(`[data-token="${css}"][data-modo="${modo}"]`);
      if (!el) throw new Error(`No se encuentra ${css} en modo ${modo}`);
      return normaliza(getComputedStyle(el).backgroundColor);
    };
    for (const { modo } of MODOS) {
      for (const p of primitivos) {
        await expect(color(p.css, modo), `${p.nombre} · ${modo}`).toBe(esperado(p[modo]));
      }
      for (const r of roles) {
        await expect(color(r.css, modo), `${r.nombre} · ${modo}`).toBe(esperado(hexDeRol(r, modo), r.opacidad));
      }
    }
  },
};

export const MedidasComoEnFigma: Story = {
  play: async ({ canvasElement }) => {
    const raiz = Number.parseFloat(getComputedStyle(canvasElement.ownerDocument.documentElement).fontSize);
    for (const m of medidas.filter((x) => x.unidad === 'rem' && x.grupo !== 'Tipo' && x.px < 999)) {
      const el = canvasElement.querySelector(`[data-medida="${m.css}"]`);
      if (!el) throw new Error(`No se encuentra ${m.css}`);
      // Con el tamaño de letra por defecto (16 px), 1rem = 1 px de Figma × 16.
      await expect(el.getBoundingClientRect().width, m.nombre).toBe((m.px / 16) * raiz);
    }
  },
};

export const EstilosDeTextoComoEnFigma: Story = {
  play: async ({ canvasElement }) => {
    const px = (css: string) => medidas.find((m) => m.css === css)?.px;
    for (const e of estilosTexto) {
      const el = canvasElement.querySelector(`[data-estilo="${e.clase}"]`);
      if (!el) throw new Error(`No se encuentra .${e.clase}`);
      const s = getComputedStyle(el);
      await expect(s.fontSize, `${e.nombre} tamaño`).toBe(`${px(e.tamano)}px`);
      await expect(s.lineHeight, `${e.nombre} interlineado`).toBe(`${px(e.interlineado)}px`);
      await expect(s.fontWeight, `${e.nombre} peso`).toBe(String(px(e.peso)));
      await expect(s.textDecorationLine, `${e.nombre} subrayado`).toBe(e.subrayado ? 'underline' : 'none');
    }
  },
};
