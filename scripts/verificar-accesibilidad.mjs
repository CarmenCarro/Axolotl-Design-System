#!/usr/bin/env node
// Comprueba que cada componente de src/componentes cumple la puerta de accesibilidad:
//
// - Tiene sus seis archivos: Nombre.tsx, .css, .stories.tsx, .mdx, .accesibilidad.ts y .ficha.ts.
// - Su Ficha (Nombre.ficha.ts) está completa: cada variante apunta a una historia que existe y el
//   ejemplo importa de '@axolotl-ds/react'. De ella sale la documentación del paquete (generar-docs-agentes.mjs).
// - Su contrato cita un patrón de la APG (o justifica por qué no hay ninguno).
// - Cada fila de teclado apunta a una historia que existe y tiene `play`.
// - Cada fila del lector de pantalla apunta a una historia con `play` que comprueba ese anuncio
//   exacto con `expectAnuncio` (src/componentes/_pruebas/lector.ts).
// - Las historias hacen fallar los tests con cualquier violación de axe (a11y.test 'error')
//   y tienen una historia en modo oscuro.
// - Si es interactiva, alguna historia comprueba el anillo de foco y el objetivo mínimo
//   (expectAnilloDeFoco y expectObjetivoMinimo de src/componentes/_pruebas), que axe no mira.
// - Si es interactiva, el contrato tiene la fila Mayús+Tab y su historia pulsa Mayús+Tab.
// - Si tiene iconos (aria-hidden o <Icono> en Nombre.tsx), las historias comprueban que no se oyen
//   (lector.expectSinAnuncio) y que están ocultos (expectDecorativos).
// - La documentación pinta el contrato (<Accesibilidad />) y la Ficha (<Variantes /> con Nombre.ficha.ts).
// - El CSS solo usa tokens: ni colores ni medidas escritos a mano (scripts/verificar-tokens.mjs).
//
// Uso: node scripts/verificar-accesibilidad.mjs [carpeta de componentes o de una componente]…
// Sin argumentos revisa src/componentes. Sale con 1 si algo falla.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { comprobarTokens } from './verificar-tokens.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const POR_DEFECTO = path.join(RAIZ, 'src', 'componentes');
const URL_APG = 'https://www.w3.org/WAI/ARIA/apg/patterns/';
const PRACTICAS = new Set([
  'landmark-regions',
  'names-and-descriptions',
  'keyboard-interface',
  'grid-and-table-properties',
  'range-related-properties',
  'structural-roles',
  'hiding-semantics',
]);

/** Carpetas de componente: las que tienen un Nombre.accesibilidad.ts o un Nombre.tsx con su mismo nombre. */
function carpetas(entradas) {
  const res = [];
  for (const e of entradas) {
    const abs = path.resolve(e);
    if (!existsSync(abs) || !statSync(abs).isDirectory()) {
      res.push({ abs, error: `No existe la carpeta ${e}` });
      continue;
    }
    const nombre = path.basename(abs);
    if (existsSync(path.join(abs, `${nombre}.tsx`)) || existsSync(path.join(abs, `${nombre}.accesibilidad.ts`))) {
      res.push({ abs });
      continue;
    }
    for (const hijo of readdirSync(abs, { withFileTypes: true })) {
      if (hijo.isDirectory() && !hijo.name.startsWith('_')) res.push({ abs: path.join(abs, hijo.name) });
    }
  }
  return res;
}

/** Trozo de código de una historia exportada: desde su `export const` hasta el siguiente. */
function bloqueHistoria(fuente, nombre) {
  const re = new RegExp(`^export const ${nombre}\\s*=`, 'm');
  const m = re.exec(fuente);
  if (!m) return null;
  const resto = fuente.slice(m.index + m[0].length);
  const siguiente = resto.search(/^export /m);
  return siguiente === -1 ? resto : resto.slice(0, siguiente);
}

/** La Ficha (Nombre.ficha.ts): la redacción de la página de especificación y de la documentación del paquete. */
async function revisarFicha(nombre, archivo) {
  const errores = [];
  let ficha;
  try {
    ficha = (await import(pathToFileURL(archivo('.ficha.ts')).href)).ficha;
  } catch (e) {
    return [`No se puede leer ${nombre}.ficha.ts: ${e.message}`];
  }
  if (!ficha) return [`${nombre}.ficha.ts no exporta \`ficha\``];
  if (ficha.componente !== nombre) errores.push(`${nombre}.ficha.ts: componente es «${ficha.componente}» y debería ser «${nombre}»`);
  if (!ficha.descripcion?.trim()) errores.push(`${nombre}.ficha.ts: falta la descripción`);
  if (!ficha.figma?.startsWith('https://www.figma.com/')) errores.push(`${nombre}.ficha.ts: figma no enlaza a Figma`);
  if (!ficha.variantes?.lista?.length) errores.push(`${nombre}.ficha.ts: no tiene variantes`);
  if (!ficha.anatomia?.length) errores.push(`${nombre}.ficha.ts: no tiene anatomía`);
  if (!ficha.uso?.haz?.length || !ficha.uso?.noHagas?.length) errores.push(`${nombre}.ficha.ts: falta «Haz» o «No hagas»`);
  if (!/from '@axolotl-ds\/react'/.test(ficha.ejemplo ?? '')) {
    errores.push(`${nombre}.ficha.ts: el ejemplo tiene que importar de '@axolotl-ds/react', como lo escribirá quien instale la librería`);
  }
  const historias = existsSync(archivo('.stories.tsx')) ? readFileSync(archivo('.stories.tsx'), 'utf8') : '';
  for (const v of ficha.variantes?.lista ?? []) {
    if (v.historia && !bloqueHistoria(historias, v.historia)) {
      errores.push(`${nombre}.ficha.ts: la variante «${v.nombre}» apunta a la historia ${v.historia}, que no existe`);
    }
  }
  return errores;
}

async function revisar(dir) {
  const nombre = path.basename(dir);
  const errores = [];
  const archivo = (ext) => path.join(dir, `${nombre}${ext}`);
  const necesarios = ['.tsx', '.css', '.stories.tsx', '.mdx', '.accesibilidad.ts', '.ficha.ts'];
  for (const ext of necesarios) {
    if (!existsSync(archivo(ext))) errores.push(`Falta ${nombre}${ext}`);
  }
  if (!existsSync(archivo('.accesibilidad.ts'))) return errores;

  // Contrato
  let contrato;
  try {
    const mod = await import(pathToFileURL(archivo('.accesibilidad.ts')).href);
    contrato = mod.accesibilidad;
  } catch (e) {
    errores.push(`No se puede leer ${nombre}.accesibilidad.ts: ${e.message}`);
    return errores;
  }
  if (!contrato) {
    errores.push(`${nombre}.accesibilidad.ts no exporta \`accesibilidad\``);
    return errores;
  }

  const { patron, sinPatron, practicas = [], interactiva, teclado = [], aria = [], lector = [], wcag = [], desviaciones = [] } =
    contrato;
  if (patron) {
    if (!patron.url?.startsWith(URL_APG)) errores.push(`El patrón no enlaza a la APG (${URL_APG}…): ${patron.url}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(patron.consultado ?? '')) {
      errores.push('Falta la fecha en que se consultó la APG (patron.consultado, AAAA-MM-DD)');
    }
  } else {
    if (!sinPatron?.trim()) errores.push('Sin patrón APG: hace falta `sinPatron` con la justificación');
    if (practicas.length === 0) errores.push('Sin patrón APG: hace falta al menos una práctica de la APG');
  }
  for (const p of practicas) if (!PRACTICAS.has(p)) errores.push(`Práctica de la APG desconocida: ${p}`);
  if (typeof interactiva !== 'boolean') errores.push('Falta `interactiva` (true o false)');
  if (interactiva && teclado.length === 0) errores.push('Es interactiva y el contrato no tiene filas de teclado');
  // Tab y Mayús+Tab van siempre en lo que recibe foco (references/apg.md de crear-componente-storybook).
  const filaMayusTab = teclado.find((f) => /^Mayús\s*\+\s*Tab$/i.test(f.teclas?.trim() ?? ''));
  if (interactiva && !filaMayusTab) errores.push('Es interactiva y el contrato no tiene la fila «Mayús+Tab»');
  if (aria.length === 0) errores.push('El contrato no tiene roles, estados ni propiedades (aria)');
  if (lector.length === 0) errores.push('El contrato no dice qué anuncia el lector de pantalla (lector)');
  if (wcag.length === 0) errores.push('El contrato no cita criterios WCAG');
  for (const c of wcag) if (!/^\d\.\d+\.\d+$/.test(c)) errores.push(`Criterio WCAG mal escrito: ${c}`);
  for (const d of desviaciones) {
    if (!d.motivo?.trim() || !d.aprobada?.trim()) errores.push(`Desviación sin motivo o sin aprobación: ${d.que}`);
  }
  if (!contrato.pruebasManuales?.length) errores.push('Faltan las pruebas manuales con lector de pantalla');

  // Historias
  if (existsSync(archivo('.stories.tsx'))) {
    const historias = readFileSync(archivo('.stories.tsx'), 'utf8');
    if (!/a11y\s*:\s*\{[^}]*test\s*:\s*['"]error['"]/.test(historias)) {
      errores.push(`${nombre}.stories.tsx: el meta no tiene parameters.a11y.test = 'error'`);
    }
    if (!/theme\s*:\s*['"]oscuro['"]/.test(historias)) {
      errores.push(`${nombre}.stories.tsx: falta una historia en modo oscuro (globals: { theme: 'oscuro' })`);
    }
    for (const fila of teclado) {
      const bloque = bloqueHistoria(historias, fila.historia);
      if (!bloque) errores.push(`Teclado «${fila.teclas}»: no existe la historia ${fila.historia}`);
      else if (!/\bplay\s*:/.test(bloque)) errores.push(`Teclado «${fila.teclas}»: la historia ${fila.historia} no tiene play`);
      else if (!/userEvent\.(keyboard|tab)\(/.test(bloque)) {
        errores.push(`Teclado «${fila.teclas}»: ${fila.historia} no pulsa ninguna tecla (userEvent.keyboard o userEvent.tab)`);
      }
    }
    if (filaMayusTab) {
      const bloque = bloqueHistoria(historias, filaMayusTab.historia);
      if (bloque && !/userEvent\.tab\(\s*\{\s*shift\s*:\s*true\s*\}\s*\)/.test(bloque)) {
        errores.push(`Teclado «Mayús+Tab»: ${filaMayusTab.historia} no pulsa Mayús+Tab (userEvent.tab({ shift: true }))`);
      }
    }
    for (const fila of lector) {
      const bloque = bloqueHistoria(historias, fila.historia);
      const donde = `Lector «${fila.momento}»`;
      if (!fila.anuncio?.trim()) errores.push(`${donde}: falta el anuncio`);
      else if (!bloque) errores.push(`${donde}: no existe la historia ${fila.historia}`);
      else if (!/\bplay\s*:/.test(bloque)) errores.push(`${donde}: la historia ${fila.historia} no tiene play`);
      else if (!/\biniciarLector\(/.test(bloque)) errores.push(`${donde}: ${fila.historia} no arranca el lector (iniciarLector)`);
      else if (!bloque.includes(`expectAnuncio(${JSON.stringify(fila.anuncio)}`) && !bloque.includes(`expectAnuncio('${fila.anuncio}'`)) {
        errores.push(`${donde}: ${fila.historia} no comprueba el anuncio «${fila.anuncio}» (lector.expectAnuncio)`);
      }
    }
    // Lo que axe no comprueba: anillo de foco visible y objetivo mínimo.
    if (interactiva && !/\bexpectAnilloDeFoco\(/.test(historias)) {
      errores.push(`${nombre}.stories.tsx: ninguna historia comprueba el anillo de foco (expectAnilloDeFoco)`);
    }
    // Una desviación aprobada puede eximir de los 44 px (p. ej., un enlace en línea, como permite WCAG 2.5.8).
    const eximeObjetivo = desviaciones.some(
      (d) => d.exime === 'objetivo-minimo' && d.motivo?.trim() && d.aprobada?.trim(),
    );
    if (interactiva && !eximeObjetivo && !/\bexpectObjetivoMinimo\(/.test(historias)) {
      errores.push(`${nombre}.stories.tsx: ninguna historia comprueba el objetivo mínimo (expectObjetivoMinimo)`);
    }
  }

  // Lo decorativo no se oye: si la componente pinta iconos, se comprueba con el lector y con el DOM.
  if (existsSync(archivo('.tsx')) && existsSync(archivo('.stories.tsx'))) {
    const fuente = readFileSync(archivo('.tsx'), 'utf8');
    const historias = readFileSync(archivo('.stories.tsx'), 'utf8');
    if (/aria-hidden|<Icono\b/.test(fuente)) {
      if (!/\.expectSinAnuncio\(/.test(historias)) {
        errores.push(`${nombre}.stories.tsx: tiene iconos y ninguna historia comprueba que no se oyen (lector.expectSinAnuncio)`);
      }
      if (!/\bexpectDecorativos\(/.test(historias)) {
        errores.push(`${nombre}.stories.tsx: tiene iconos y ninguna historia comprueba que están ocultos (expectDecorativos)`);
      }
    }
  }

  // Documentación
  if (existsSync(archivo('.ficha.ts'))) errores.push(...(await revisarFicha(nombre, archivo)));

  if (existsSync(archivo('.mdx'))) {
    const mdx = readFileSync(archivo('.mdx'), 'utf8');
    if (!mdx.includes(`from './${nombre}.ficha'`) || !/<Variantes\b/.test(mdx)) {
      errores.push(`${nombre}.mdx: no pinta la Ficha (import { ficha } from './${nombre}.ficha' y <Variantes variantes={ficha.variantes} … />)`);
    }
    if (!/<Meta\s+of=/.test(mdx)) errores.push(`${nombre}.mdx: falta <Meta of={…Stories} />`);
    if (!/<Accesibilidad\s+contrato=/.test(mdx)) errores.push(`${nombre}.mdx: no pinta el contrato (<Accesibilidad contrato={…} />)`);
  }

  // Solo tokens
  if (existsSync(archivo('.css'))) {
    for (const h of await comprobarTokens([archivo('.css')])) {
      errores.push(`${nombre}.css línea ${h.linea}: ${h.problema}${h.sugerencia ? ` → ${h.sugerencia}` : ''}`);
    }
  }

  return errores;
}

const entradas = process.argv.slice(2);
if (entradas.length === 0 && !existsSync(POR_DEFECTO)) {
  console.log('No hay componentes en src/componentes.');
  process.exit(0);
}
const lista = carpetas(entradas.length ? entradas : [POR_DEFECTO]);
if (lista.length === 0) {
  console.log('No hay componentes que revisar.');
  process.exit(0);
}

let fallos = 0;
for (const { abs, error } of lista) {
  const errores = error ? [error] : await revisar(abs);
  const rel = path.relative(RAIZ, abs).startsWith('..') ? abs : path.relative(RAIZ, abs);
  if (errores.length === 0) {
    console.log(`✓ ${rel}`);
  } else {
    fallos++;
    console.log(`✗ ${rel}`);
    for (const e of errores) console.log(`  - ${e}`);
  }
}
console.log(fallos ? `\n${fallos} de ${lista.length} componentes no pasan la puerta de accesibilidad.` : `\nTodas las componentes pasan (${lista.length}).`);
process.exit(fallos ? 1 : 0);
