// Compila la librería que se publica en npm como @axolotl-ds/react.
// La app de ejemplo y Storybook usan vite.config.ts; esto solo genera dist/.
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import paquete from './package.json' with { type: 'json' };

// Las dependencias y las peerDependencies no se meten en dist: las resuelve el proyecto que instala.
const externas = [...Object.keys(paquete.dependencies), ...Object.keys(paquete.peerDependencies)];
const esExterna = (id: string) => externas.some((dep) => id === dep || id.startsWith(`${dep}/`));

export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    copyPublicDir: false,
    sourcemap: true,
    cssCodeSplit: false,
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/componentes/index.ts'),
        fuentes: resolve(import.meta.dirname, 'src/tokens/fuentes.ts'),
      },
      formats: ['es'],
      cssFileName: 'estilos',
    },
    rollupOptions: { external: esExterna },
  },
});
