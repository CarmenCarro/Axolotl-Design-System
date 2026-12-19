// Último paso de `npm run build:lib`.
// 1. Copia a dist/ las hojas que no pasan por Vite: tokens.css (lo genera scripts/build-tokens.mjs)
//    y base.css (src/index.css: body y anillo de foco).
// 2. Quita de los .d.ts los `import './X.css'`: en dist no hay CSS por componente (está todo en
//    estilos.css) y con noUncheckedSideEffectImports romperían el chequeo de tipos de quien instala.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

mkdirSync('dist', { recursive: true });
copyFileSync('src/tokens/tokens.css', 'dist/tokens.css');
copyFileSync('src/index.css', 'dist/base.css');

for (const archivo of readdirSync('dist/tipos', { recursive: true })) {
  if (!archivo.endsWith('.d.ts')) continue;
  const ruta = join('dist/tipos', archivo);
  const texto = readFileSync(ruta, 'utf8');
  const limpio = texto.replace(/^import '[^']+\.css';\n/gm, '');
  if (limpio !== texto) writeFileSync(ruta, limpio);
}
