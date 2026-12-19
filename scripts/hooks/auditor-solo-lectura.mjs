#!/usr/bin/env node
// Hook PreToolUse de los subagentes auditores de solo lectura (.claude/agents/):
// auditor-accesibilidad y auditor-fidelidad. Cada uno lo declara en su frontmatter.
// Es la segunda barrera de su modo de solo lectura (la primera es la lista `tools:` del agente):
//
// - Solo deja pasar las herramientas de lectura de HERRAMIENTAS. Cualquier otra (Bash, Edit, Write,
//   use_figma, javascript_tool…) se bloquea, aunque `tools:` la dejara pasar por error.
// - El navegador y WebFetch solo pueden ir a Storybook en local y a las fuentes de las reglas
//   (APG, WCAG 2.2, React Aria).
//
// Sale con 2 para bloquear: Claude Code no ejecuta la llamada y le pasa el motivo al agente.
// Falla cerrado: si la entrada del hook no se puede leer, también bloquea.

import { pathToFileURL } from 'node:url';

const NAVEGADOR = 'mcp__Claude_Browser__';
/** Los dos servidores de Figma: el plugin y el conector de claude.ai. */
const FIGMA = ['mcp__figma__', 'mcp__3284ca8a-f3ca-4286-90cd-d578bfa71077__'];
const FIGMA_LECTURA = ['create_session', 'get_metadata', 'get_screenshot', 'get_design_context', 'get_variable_defs'];

/**
 * Lo único que puede usar el auditor. Ninguna escribe archivos, ejecuta comandos ni cambia Figma.
 * `SubagentHandback` es la que entrega el informe a quien lanzó al auditor: sin ella, el informe no llega.
 */
export const HERRAMIENTAS = new Set([
  'SubagentHandback',
  'Read',
  'Grep',
  'Glob',
  'WebFetch',
  ...FIGMA.flatMap((p) => FIGMA_LECTURA.map((h) => p + h)),
  ...[
    'preview_list',
    'tabs_context',
    'tabs_create',
    'tabs_select',
    'navigate',
    'read_page',
    'find',
    'get_page_text',
    'computer',
    'read_console_messages',
    'resize_window',
  ].map((h) => NAVEGADOR + h),
]);

/** Herramientas que reciben una dirección y se comprueba adónde van. */
const CON_URL = new Set([NAVEGADOR + 'navigate', 'WebFetch']);

/** Puertos de Storybook: 6006 (storybook) y 6008 (storybook-worktree) de .claude/launch.json. */
const PUERTOS_STORYBOOK = new Set(['6006', '6008']);
const HOSTS_LOCALES = new Set(['localhost', '127.0.0.1', '[::1]']);

/** Fuentes de criterio: origen y principio de la ruta. */
const FUENTES = [
  { origen: 'https://www.w3.org', ruta: '/WAI/ARIA/apg/' },
  { origen: 'https://www.w3.org', ruta: '/WAI/WCAG22/' },
  { origen: 'https://react-spectrum.adobe.com', ruta: '/react-aria/' },
];

/**
 * ¿Puede el auditor ir a esta dirección?
 * «back» y «forward» se permiten: solo vuelven a páginas a las que ya pudo ir.
 * @param {unknown} url
 * @param {{ local?: boolean }} [opciones] `local: false` para WebFetch, que no llega a localhost.
 */
export function urlPermitida(url, { local = true } = {}) {
  if (typeof url !== 'string' || url.trim() === '') return false;
  const texto = url.trim();
  if (local && (texto === 'back' || texto === 'forward')) return true;

  let u;
  try {
    // Como el navegador: sin protocolo, https://
    u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(texto) ? texto : `https://${texto}`);
  } catch {
    return false;
  }
  if (u.username || u.password) return false;

  if (HOSTS_LOCALES.has(u.hostname)) {
    return local && (u.protocol === 'http:' || u.protocol === 'https:') && PUERTOS_STORYBOOK.has(u.port);
  }
  return FUENTES.some((f) => u.origin === f.origen && u.pathname.startsWith(f.ruta));
}

/**
 * Decide sobre una llamada. Devuelve `null` si se permite, o el motivo si se bloquea.
 * @param {{ tool_name?: unknown, tool_input?: Record<string, unknown> }} datos
 */
export function revisar(datos) {
  const herramienta = datos?.tool_name;
  if (typeof herramienta !== 'string' || !HERRAMIENTAS.has(herramienta)) {
    return [
      `Auditor de solo lectura: no puedes usar ${JSON.stringify(herramienta ?? '')}.`,
      'Eres un auditor: lees archivos, Figma y Storybook, pero no escribes, no ejecutas comandos y no cambias nada.',
      'Si para comprobar algo hace falta otra herramienta, apúntalo en «Lo que no he podido comprobar».',
    ].join('\n');
  }
  if (!CON_URL.has(herramienta)) return null;

  const url = datos.tool_input?.url;
  if (urlPermitida(url, { local: herramienta !== 'WebFetch' })) return null;
  return [
    `Auditor de solo lectura: no puedes ir a ${JSON.stringify(url ?? '')}.`,
    'Solo puedes abrir Storybook en local con el navegador (puertos 6006 o 6008) y las fuentes de las reglas:',
    '- https://www.w3.org/WAI/ARIA/apg/…',
    '- https://www.w3.org/WAI/WCAG22/…',
    '- https://react-spectrum.adobe.com/react-aria/…',
    'Si necesitas otra fuente, apúntalo en «Lo que no he podido comprobar».',
  ].join('\n');
}

async function principal() {
  let entrada = '';
  for await (const trozo of process.stdin) entrada += trozo;

  let datos;
  try {
    datos = JSON.parse(entrada);
  } catch {
    process.stderr.write('Auditor de solo lectura: no he podido leer la llamada, así que la bloqueo.\n');
    process.exit(2);
  }

  const motivo = revisar(datos);
  if (motivo === null) process.exit(0);
  process.stderr.write(motivo + '\n');
  process.exit(2);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await principal();
