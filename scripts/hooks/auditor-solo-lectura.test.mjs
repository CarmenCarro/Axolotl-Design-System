// Pruebas del hook de solo lectura de los auditores (accesibilidad y fidelidad).
// Uso: npm run test:auditor

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, test } from 'node:test';
import { revisar, urlPermitida } from './auditor-solo-lectura.mjs';

const HOOK = path.join(import.meta.dirname, 'auditor-solo-lectura.mjs');
const nav = (url) => ({ tool_name: 'mcp__Claude_Browser__navigate', tool_input: { url } });

describe('herramientas', () => {
  for (const h of ['SubagentHandback', 'Read', 'Grep', 'Glob', 'mcp__figma__get_screenshot', 'mcp__Claude_Browser__read_page', 'mcp__Claude_Browser__computer']) {
    test(`deja ${h}`, () => assert.equal(revisar({ tool_name: h, tool_input: {} }), null));
  }
  for (const h of [
    'Bash',
    'Edit',
    'Write',
    'MultiEdit',
    'NotebookEdit',
    'Agent',
    'Skill',
    'mcp__figma__use_figma',
    'mcp__figma__upload_assets',
    'mcp__3284ca8a-f3ca-4286-90cd-d578bfa71077__use_figma',
    'mcp__Claude_Browser__javascript_tool',
    'mcp__Claude_Browser__form_input',
    'mcp__Claude_Browser__browser_batch',
    'mcp__Claude_Browser__preview_start',
    'mcp__Claude_Browser__file_upload',
    undefined,
  ]) {
    test(`bloquea ${h}`, () => assert.match(revisar({ tool_name: h, tool_input: {} }), /no puedes usar/));
  }
});

describe('direcciones', () => {
  for (const url of [
    'http://localhost:6008/?path=/story/componentes-boton--principal',
    '127.0.0.1:6006',
    'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/',
    'www.w3.org/WAI/WCAG22/Understanding/focus-visible.html',
    'https://react-spectrum.adobe.com/react-aria/Select.html',
    'back',
  ]) {
    test(`deja ${url}`, () => assert.equal(revisar(nav(url)), null));
  }
  for (const url of [
    'http://localhost:3000/',
    'http://localhost/',
    'https://www.w3.org/TR/wai-aria-1.2/',
    'https://ejemplo.com/?q=https://www.w3.org/WAI/ARIA/apg/',
    'https://www.w3.org.ejemplo.com/WAI/ARIA/apg/',
    'https://usuario:clave@www.w3.org/WAI/ARIA/apg/',
    'file:///etc/passwd',
    '',
    undefined,
  ]) {
    test(`bloquea ${url}`, () => assert.match(revisar(nav(url)), /no puedes ir/));
  }
  test('WebFetch no llega a localhost', () => {
    assert.equal(urlPermitida('http://localhost:6008/', { local: false }), false);
    assert.equal(revisar({ tool_name: 'WebFetch', tool_input: { url: 'https://www.w3.org/WAI/ARIA/apg/patterns/link/' } }), null);
  });
});

describe('como hook', () => {
  const lanzar = (entrada) => spawnSync(process.execPath, [HOOK], { input: entrada, encoding: 'utf8' });
  test('sale con 0 si se permite', () => assert.equal(lanzar(JSON.stringify({ tool_name: 'Read', tool_input: {} })).status, 0));
  test('sale con 2 y explica por qué si se bloquea', () => {
    const r = lanzar(JSON.stringify({ tool_name: 'Write', tool_input: { file_path: 'x' } }));
    assert.equal(r.status, 2);
    assert.match(r.stderr, /solo lectura/);
  });
  test('falla cerrado si la entrada no se lee', () => assert.equal(lanzar('basura').status, 2));
});
