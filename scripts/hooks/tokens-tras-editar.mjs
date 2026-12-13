#!/usr/bin/env node
// Hook PostToolUse de Claude Code (Edit, Write, MultiEdit): después de cada edición,
// comprueba con scripts/verificar-tokens.mjs que el archivo no tiene colores ni medidas
// escritos a mano. Si los tiene, sale con 2: Claude Code bloquea y le pasa el error al agente.

import path from 'node:path';
import { comprobarTokens, formatear, revisable } from '../verificar-tokens.mjs';

let entrada = '';
for await (const trozo of process.stdin) entrada += trozo;

let datos;
try {
  datos = JSON.parse(entrada);
} catch {
  process.exit(0); // sin datos del hook no hay nada que revisar
}

const raiz = process.env.CLAUDE_PROJECT_DIR ?? datos.cwd ?? process.cwd();
const ruta = datos.tool_input?.file_path;
if (!ruta) process.exit(0);
const abs = path.resolve(raiz, ruta);
if (path.relative(raiz, abs).startsWith('..') || !revisable(abs)) process.exit(0);

const hallazgos = await comprobarTokens([abs]);
if (hallazgos.length === 0) process.exit(0);

process.stderr.write(
  [
    'Solo tokens: este archivo tiene colores o medidas escritos a mano. Cámbialos por su token antes de seguir.',
    '',
    formatear(hallazgos),
    '',
    'Los tokens están en src/tokens/tokens.css (nombres de Figma). Si un valor no tiene token, no lo inventes: pregunta.',
    'Excepción justificada: /* stylelint-disable-next-line <regla> -- motivo */ en CSS, o `tokens-permitido: motivo` en TS/TSX/MDX.',
  ].join('\n') + '\n',
);
process.exit(2);
