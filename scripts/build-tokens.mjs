// Genera src/tokens/tokens.css a partir de src/tokens/figma.json.
// Uso: npm run tokens
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = new URL('../', import.meta.url);
const origen = fileURLToPath(new URL('src/tokens/figma.json', raiz));
const destino = fileURLToPath(new URL('src/tokens/tokens.css', raiz));

const datos = JSON.parse(readFileSync(origen, 'utf8'));
const base = datos.baseRem;

const aRem = (px) => `${Number((px / base).toFixed(4))}rem`;
const linea = (css, valor, comentario) =>
  `  ${css}: ${valor};${comentario ? ` /* ${comentario} */` : ''}`;

const bloque = (selector, lineas) => `${selector} {\n${lineas.join('\n')}\n}`;

// Primitivos: un bloque por modo
const claro = datos.primitivos.map((p) => linea(p.css, p.claro, p.nombre));
const oscuro = datos.primitivos.map((p) => linea(p.css, p.oscuro, p.nombre));

// Roles: alias a primitivos, así cambian solos con el modo
// Un rol con opacidad en Figma (alias + opacidad) mezcla su primitivo con transparente.
const valorRol = (r) =>
  r.opacidad == null
    ? `var(${r.aliasCss})`
    : `color-mix(in srgb, var(${r.aliasCss}) ${r.opacidad}%, transparent)`;
const roles = datos.roles.map((r) =>
  linea(r.css, valorRol(r), r.opacidad == null ? r.nombre : `${r.nombre} · ${r.opacidad} %`),
);

const familias = datos.familias.map((f) =>
  linea(f.css, `'${f.valor}', ${f.respaldo}`, f.nombre),
);

const medidas = datos.medidas.map((m) =>
  linea(m.css, m.unidad === 'rem' ? aRem(m.px) : String(m.px), m.unidad ? `${m.nombre} · ${m.px} px` : m.nombre),
);

const estilos = datos.estilosTexto.map((e) => {
  const props = [
    `  font-family: var(${e.familia});`,
    `  font-size: var(${e.tamano});`,
    `  line-height: var(${e.interlineado});`,
    `  font-weight: var(${e.peso});`,
    `  letter-spacing: 0;`,
  ];
  if (e.subrayado) props.push('  text-decoration-line: underline;');
  return `/* ${e.nombre} */\n.${e.clase} {\n${props.join('\n')}\n}`;
});

const css = [
  '/* Archivo generado por scripts/build-tokens.mjs a partir de src/tokens/figma.json.',
  '   No lo edites a mano: ejecuta `npm run tokens`. */',
  '',
  '/* Primitivos · modo claro (Light) */',
  bloque(':root,\n[data-theme="light"]', ['  color-scheme: light;', ...claro]),
  '',
  '/* Primitivos · modo oscuro (Dark) */',
  bloque('[data-theme="dark"]', ['  color-scheme: dark;', ...oscuro]),
  '',
  '/* Semanticos · roles. Se declaran también en cada [data-theme] para que',
  '   un tema aplicado a una sola zona de la página resuelva sus propios primitivos. */',
  bloque(':root,\n[data-theme]', roles),
  '',
  '/* Semanticos · familias tipográficas · Medidas (en rem, base 16 px) */',
  bloque(':root', [...familias, '', ...medidas]),
  '',
  '/* Estilos de texto */',
  estilos.join('\n\n'),
  '',
].join('\n');

writeFileSync(destino, css);
console.log(
  `tokens.css: ${datos.primitivos.length} primitivos, ${datos.roles.length} roles, ${datos.medidas.length} medidas, ${datos.estilosTexto.length} estilos de texto`,
);
