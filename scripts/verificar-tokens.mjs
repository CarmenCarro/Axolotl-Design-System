#!/usr/bin/env node
// Solo tokens: comprueba que ningún color ni medida está escrito a mano.
//
// - CSS: Stylelint con .stylelintrc.json (hex, colores con nombre, rgb()/hsl()/oklch()…,
//   y px, rem, em, pt…). Excepción: /* stylelint-disable-next-line <regla> -- motivo */
// - TS, TSX, JS, JSX y MDX: las cadenas de texto (p. ej. style={{ padding: '8px' }}) y los
//   números sueltos en medidas de style={{ … }} (p. ej. margin: 8, que React pasa a px).
//   Excepción: un comentario `tokens-permitido: motivo` en esa línea o en la de antes.
//
// Los valores solo pueden vivir en src/tokens/ (tokens.css lo genera scripts/build-tokens.mjs).
// Cuando el valor coincide con un token, el mensaje lo sugiere.
//
// Uso: node scripts/verificar-tokens.mjs [archivos o carpetas]…
// Sin argumentos revisa src, .storybook y .claude/skills. Sale con 1 si algo falla.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import stylelint from 'stylelint';

const RAIZ = path.resolve(import.meta.dirname, '..');
const CONFIG_STYLELINT = path.join(RAIZ, '.stylelintrc.json');
const POR_DEFECTO = ['src', '.storybook', '.claude/skills'].map((d) => path.join(RAIZ, d));
const EXT_CSS = new Set(['.css']);
const EXT_CODIGO = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.mdx']);
const UNIDADES = 'px|rem|em|pt|pc|cm|mm|in|q|ch|ex|cap|ic|lh|rlh';
const MARCA = /tokens-permitido(?::\s*([^*}\n]*))?/;

// ─── Qué archivos se revisan ──────────────────────────────────────────────────

/** true si el archivo puede tener valores escritos a mano por diseño (tokens, scripts…). */
export function excluido(abs) {
  const rel = path.relative(RAIZ, abs).split(path.sep);
  if (rel[0] === '..') return false; // fuera del repo (p. ej. pruebas): se revisa
  if (rel[0] === 'src' && rel[1] === 'tokens') return true;
  return rel.some((s) => ['node_modules', 'dist', 'storybook-static', 'scripts'].includes(s));
}

export function revisable(abs) {
  const ext = path.extname(abs);
  return (EXT_CSS.has(ext) || EXT_CODIGO.has(ext)) && !excluido(abs);
}

function recorrer(abs, salida) {
  if (!existsSync(abs)) return;
  if (statSync(abs).isDirectory()) {
    if (excluido(abs)) return;
    for (const e of readdirSync(abs)) recorrer(path.join(abs, e), salida);
  } else if (revisable(abs)) salida.push(abs);
}

// ─── Sugerencias a partir de src/tokens/figma.json ───────────────────────────

let tokens;
function cargarTokens() {
  if (tokens) return tokens;
  const datos = JSON.parse(readFileSync(path.join(RAIZ, 'src/tokens/figma.json'), 'utf8'));
  const porPx = new Map();
  for (const m of datos.medidas) {
    if (m.unidad !== 'rem') continue;
    if (!porPx.has(m.px)) porPx.set(m.px, []);
    porPx.get(m.px).push(m.css);
  }
  const porHex = new Map();
  for (const p of datos.primitivos) {
    for (const hex of [p.claro, p.oscuro]) {
      const k = hex.toUpperCase();
      if (!porHex.has(k)) porHex.set(k, new Set());
      porHex.get(k).add(p.css);
    }
  }
  const rolesDe = new Map();
  for (const r of datos.roles) {
    if (r.opacidad != null) continue;
    if (!rolesDe.has(r.aliasCss)) rolesDe.set(r.aliasCss, []);
    rolesDe.get(r.aliasCss).push(r.css);
  }
  tokens = { porPx, porHex, rolesDe, base: datos.baseRem };
  return tokens;
}

const lista = (xs) => xs.map((x) => `var(${x})`).join(', ');

/** Sugiere el token que corresponde a un valor escrito a mano, si lo hay. */
export function sugerencia(valor) {
  const { porPx, porHex, rolesDe, base } = cargarTokens();
  const medida = valor.match(new RegExp(`^(-?\\d*\\.?\\d+)(${UNIDADES})?$`, 'i'));
  if (medida) {
    const n = Number(medida[1]);
    const unidad = (medida[2] ?? 'px').toLowerCase();
    const px = unidad === 'px' ? n : unidad === 'rem' || unidad === 'em' ? n * base : null;
    const c = px != null && porPx.get(Math.abs(px));
    return c ? `prueba con ${lista(c)}` : '';
  }
  let hex = valor.toUpperCase();
  if (/^#[0-9A-F]{3}$/.test(hex)) hex = `#${[...hex.slice(1)].map((x) => x + x).join('')}`;
  const prims = porHex.get(hex);
  if (!prims) return '';
  const roles = [...prims].flatMap((p) => rolesDe.get(p) ?? []);
  return roles.length
    ? `prueba con un rol: ${lista(roles)} (en componentes, rol; nunca el primitivo)`
    : `es el primitivo ${lista([...prims])}; en componentes usa un rol de color`;
}

/** El valor problemático (hex o número con unidad) de una línea en la columna dada, o el primero después. */
function valorEn(linea, columna) {
  const re = new RegExp(`#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\\w-])|-?\\d*\\.?\\d+(?:${UNIDADES})(?![\\w-])`, 'gi');
  const todos = [...linea.matchAll(re)];
  const c = columna - 1;
  const m = todos.find((x) => x.index <= c && c < x.index + x[0].length) ?? todos.find((x) => x.index >= c);
  return m?.[0] ?? '';
}

// ─── CSS: Stylelint ──────────────────────────────────────────────────────────

async function revisarCss(archivos) {
  if (archivos.length === 0) return [];
  const { results } = await stylelint.lint({
    files: archivos,
    configFile: CONFIG_STYLELINT,
    configBasedir: RAIZ,
    allowEmptyInput: true,
  });
  const hallazgos = [];
  for (const r of results) {
    if (r.ignored) continue;
    const lineas = existsSync(r.source) ? readFileSync(r.source, 'utf8').split('\n') : [];
    for (const w of [...r.warnings, ...(r.invalidOptionWarnings ?? [])]) {
      const texto = (w.text ?? '').replace(new RegExp(`\\s*\\(${w.rule}\\)$`), '');
      const conValor = w.rule === 'color-no-hex' || w.rule === 'unit-disallowed-list';
      const valor = conValor ? valorEn(lineas[w.line - 1] ?? '', w.column ?? 1) : '';
      hallazgos.push({ archivo: r.source, linea: w.line ?? 0, problema: texto, sugerencia: valor && sugerencia(valor) });
    }
  }
  return hallazgos;
}

// ─── TS, TSX, JS y MDX ───────────────────────────────────────────────────────

/** MDX: deja solo el código (import/export y expresiones {…}), sin la prosa ni los bloques de código. */
function soloCodigoMdx(src) {
  const salida = src.replace(/[^\n]/g, ' ').split('');
  const copiar = (a, b) => {
    for (let k = a; k < b; k++) salida[k] = src[k];
  };
  let i = 0;
  let inicioLinea = true;
  while (i < src.length) {
    if (inicioLinea && src.startsWith('```', i)) {
      const fin = src.indexOf('\n```', i + 3);
      i = fin === -1 ? src.length : src.indexOf('\n', fin + 4) === -1 ? src.length : src.indexOf('\n', fin + 4);
      continue;
    }
    if (inicioLinea && /^(import|export)\s/.test(src.slice(i, i + 7))) {
      const fin = src.indexOf('\n\n', i);
      const b = fin === -1 ? src.length : fin;
      copiar(i, b);
      i = b;
      continue;
    }
    const c = src[i];
    if (c === '`') {
      const fin = src.indexOf('`', i + 1);
      i = fin === -1 ? src.length : fin + 1;
      inicioLinea = false;
      continue;
    }
    if (c === '{') {
      let prof = 0;
      let j = i;
      for (; j < src.length; j++) {
        if (src[j] === '{') prof++;
        else if (src[j] === '}' && --prof === 0) break;
      }
      copiar(i, j + 1);
      i = j + 1;
      inicioLinea = false;
      continue;
    }
    inicioLinea = c === '\n' || (inicioLinea && /\s/.test(c));
    i++;
  }
  return salida.join('');
}

/**
 * Separa el código de sus cadenas. Devuelve `codigo` (comentarios y cadenas en blanco, con las
 * mismas posiciones) y `cadenas` [{ inicio, texto }].
 */
function trocear(src) {
  const codigo = src.split('');
  const cadenas = [];
  const blanco = (a, b) => {
    for (let k = a; k < b; k++) if (codigo[k] !== '\n') codigo[k] = ' ';
  };
  const pilaPlantilla = []; // profundidad de llaves al entrar en ${ … } de una plantilla
  let llaves = 0;
  let previo = ''; // último carácter de código que no es espacio (para distinguir / de regex)
  let i = 0;

  const leerCadena = (comilla, desde) => {
    // Lee una cadena o un tramo de plantilla; devuelve el índice tras su fin.
    let j = desde;
    let texto = '';
    while (j < src.length) {
      const c = src[j];
      if (c === '\\') {
        texto += src.slice(j, j + 2);
        j += 2;
        continue;
      }
      if (c === comilla) break;
      if (comilla === '`' && c === '$' && src[j + 1] === '{') break;
      if (comilla !== '`' && c === '\n') break;
      texto += c;
      j++;
    }
    cadenas.push({ inicio: desde, texto });
    blanco(desde, j);
    return j;
  };

  while (i < src.length) {
    const c = src[i];
    const d = src[i + 1];
    if (c === '/' && d === '/') {
      const fin = src.indexOf('\n', i);
      const b = fin === -1 ? src.length : fin;
      blanco(i, b);
      i = b;
      continue;
    }
    if (c === '/' && d === '*') {
      const fin = src.indexOf('*/', i + 2);
      const b = fin === -1 ? src.length : fin + 2;
      blanco(i, b);
      i = b;
      continue;
    }
    if (c === '/' && (previo === '' || '(,=:[!&|?{};+-*%<>~^'.includes(previo))) {
      // Expresión regular: se salta entera (puede tener comillas sueltas).
      let j = i + 1;
      let clase = false;
      while (j < src.length && src[j] !== '\n') {
        if (src[j] === '\\') j++;
        else if (src[j] === '[') clase = true;
        else if (src[j] === ']') clase = false;
        else if (src[j] === '/' && !clase) break;
        j++;
      }
      blanco(i, j + 1);
      i = j + 1;
      previo = 'a';
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      const j = leerCadena(c, i + 1);
      if (c === '`' && src[j] === '$') {
        pilaPlantilla.push(llaves);
        llaves++;
        i = j + 2;
        previo = '{';
        continue;
      }
      i = j + 1;
      previo = 'a';
      continue;
    }
    if (c === '{') llaves++;
    if (c === '}') {
      llaves--;
      if (pilaPlantilla.length && pilaPlantilla.at(-1) === llaves) {
        pilaPlantilla.pop();
        const j = leerCadena('`', i + 1);
        if (src[j] === '$') {
          pilaPlantilla.push(llaves);
          llaves++;
          i = j + 2;
          previo = '{';
        } else {
          i = j + 1;
          previo = 'a';
        }
        continue;
      }
    }
    if (!/\s/.test(c)) previo = /[\w$)\]]/.test(c) ? 'a' : c;
    i++;
  }
  return { codigo: codigo.join(''), cadenas };
}

const NOMBRES_COLOR = new Set(
  (
    'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown ' +
    'burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan ' +
    'darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid ' +
    'darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet ' +
    'deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ' +
    'ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki ' +
    'lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow ' +
    'lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray ' +
    'lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine ' +
    'mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise ' +
    'mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab ' +
    'orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru ' +
    'pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown ' +
    'seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan ' +
    'teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'
  ).split(' '),
);
const PROP_COLOR = /\b(color|background|backgroundColor|border\w*|outline\w*|fill|stroke|caretColor|accentColor|textDecoration\w*|columnRule\w*|boxShadow|textShadow)\s*:\s*$/;
const PROP_MEDIDA =
  /\b((?:margin|padding|inset|scrollMargin|scrollPadding)\w*|gap|rowGap|columnGap|top|right|bottom|left|width|height|minWidth|maxWidth|minHeight|maxHeight|blockSize|inlineSize|minBlockSize|maxBlockSize|minInlineSize|maxInlineSize|\w*Radius|\w*Width|outlineOffset|fontSize|letterSpacing|flexBasis)\s*:\s*(-?\d*\.?\d+)(?![\w.%])/g;

function revisarCodigo(abs) {
  const original = readFileSync(abs, 'utf8');
  const src = path.extname(abs) === '.mdx' ? soloCodigoMdx(original) : original;
  const lineasOriginal = original.split('\n');
  const inicios = [0];
  for (let k = 0; k < src.length; k++) if (src[k] === '\n') inicios.push(k + 1);
  const lineaDe = (pos) => {
    let lo = 0;
    let hi = inicios.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (inicios[mid] <= pos) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };

  const hallazgos = [];
  const avisar = (pos, problema, valor) => {
    const linea = lineaDe(pos);
    const marca = [lineasOriginal[linea - 1], lineasOriginal[linea - 2]]
      .map((l) => l?.match(MARCA))
      .find(Boolean);
    if (marca && marca[1]?.replace(/-->/, '').trim()) return;
    hallazgos.push({
      archivo: abs,
      linea,
      problema: marca ? `${problema} (la marca tokens-permitido necesita un motivo)` : problema,
      sugerencia: valor ? sugerencia(valor) : '',
    });
  };

  const { codigo, cadenas } = trocear(src);

  for (const { inicio, texto } of cadenas) {
    const hex = /(?<![\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
    for (const m of texto.matchAll(hex)) avisar(inicio + m.index, `Color hex escrito a mano (${m[0]}): usa var(--color-…)`, m[0]);
    const fn = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(\s*[^)]*\d/gi;
    for (const m of texto.matchAll(fn)) avisar(inicio + m.index, `Función de color escrita a mano (${m[1]}()): usa var(--color-…)`);
    const med = new RegExp(`(?<![\\w.-])-?\\d*\\.?\\d+(?:${UNIDADES})(?![\\w-])`, 'gi');
    for (const m of texto.matchAll(med)) avisar(inicio + m.index, `Medida escrita a mano (${m[0]}): usa un token, var(--espacio-…)…`, m[0]);
    const antes = codigo.slice(Math.max(0, inicio - 60), inicio - 1);
    if (PROP_COLOR.test(antes)) {
      const nombre = texto.split(/\s+/).find((p) => NOMBRES_COLOR.has(p.toLowerCase()));
      if (nombre) avisar(inicio, `Color con nombre escrito a mano (${nombre}): usa var(--color-…)`);
    }
  }

  // Números sueltos en medidas de style={{ … }}: React los convierte en px.
  for (const m of codigo.matchAll(/\bstyle\s*=\s*\{/g)) {
    let prof = 0;
    let j = m.index + m[0].length - 1;
    for (; j < codigo.length; j++) {
      if (codigo[j] === '{') prof++;
      else if (codigo[j] === '}' && --prof === 0) break;
    }
    const bloque = codigo.slice(m.index, j);
    for (const p of bloque.matchAll(PROP_MEDIDA)) {
      if (Number(p[2]) === 0) continue;
      const pos = m.index + p.index;
      avisar(pos, `Medida escrita a mano (${p[1]}: ${p[2]}, React la pasa a px): usa un token, var(--espacio-…)…`, p[2]);
    }
  }
  return hallazgos;
}

// ─── Entrada ─────────────────────────────────────────────────────────────────

/** Revisa los archivos dados (rutas absolutas) y devuelve los valores escritos a mano. */
export async function comprobarTokens(archivos) {
  const revisables = archivos.filter((a) => existsSync(a) && revisable(a));
  const css = revisables.filter((a) => EXT_CSS.has(path.extname(a)));
  const codigo = revisables.filter((a) => EXT_CODIGO.has(path.extname(a)));
  return [...(await revisarCss(css)), ...codigo.flatMap(revisarCodigo)].sort(
    (a, b) => a.archivo.localeCompare(b.archivo) || a.linea - b.linea,
  );
}

/** Texto legible de los hallazgos, una línea por valor. */
export function formatear(hallazgos) {
  return hallazgos
    .map((h) => {
      const rel = path.relative(RAIZ, h.archivo);
      const donde = `${rel.startsWith('..') ? h.archivo : rel}:${h.linea}`;
      return `${donde}  ${h.problema}${h.sugerencia ? ` → ${h.sugerencia}` : ''}`;
    })
    .join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const entradas = process.argv.slice(2).map((e) => path.resolve(e));
  const archivos = [];
  for (const e of entradas.length ? entradas : POR_DEFECTO) recorrer(e, archivos);
  const hallazgos = await comprobarTokens(archivos);
  if (hallazgos.length === 0) {
    console.log(`✓ Solo tokens: ${archivos.length} archivos sin colores ni medidas escritos a mano.`);
    process.exit(0);
  }
  console.log(formatear(hallazgos));
  console.log(`\n✗ ${hallazgos.length} valores escritos a mano. Usa los tokens de src/tokens/tokens.css.`);
  process.exit(1);
}
