#!/usr/bin/env node
// CLI de @axolotl-ds/react para el proyecto que instala la librería.
//
//   npx axolotl-ds agents-md [--archivo AGENTS.md]
//     Añade al AGENTS.md del proyecto (o lo crea) un bloque con el índice comprimido de la documentación
//     de la versión instalada, que apunta a node_modules/@axolotl-ds/react/docs. Si ya está, lo sustituye.
//     Si no hay CLAUDE.md, crea uno que importa AGENTS.md, para Claude Code.
//   npx axolotl-ds docs
//     Escribe la ruta de la documentación de la versión instalada.
//
// No se ejecuta al instalar (postinstall): escribir en el repositorio de otra persona sin que lo pida
// es mala práctica, y pnpm bloquea esos scripts por defecto.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const INICIO = '<!-- axolotl-ds:inicio · lo escribe `npx axolotl-ds agents-md`: no lo edites a mano -->';
const FIN = '<!-- axolotl-ds:fin -->';

/** Carpeta del paquete instalado: el que resuelve el proyecto, o este mismo si no lo encuentra. */
function carpetaPaquete(cwd) {
  try {
    const requerir = createRequire(path.join(cwd, 'package.json'));
    return path.dirname(requerir.resolve('@axolotl-ds/react/package.json'));
  } catch {
    return path.resolve(import.meta.dirname, '..');
  }
}

function agentsMd(cwd, archivo) {
  const paquete = carpetaPaquete(cwd);
  const docs = path.join(paquete, 'docs');
  const plantilla = path.join(docs, 'agents-md.md');
  if (!existsSync(plantilla)) {
    console.error(`No encuentro ${plantilla}. ¿Está instalado @axolotl-ds/react?`);
    process.exit(1);
  }
  const destino = path.resolve(cwd, archivo);
  // La ruta va relativa al AGENTS.md y con barras normales, para que valga en cualquier sistema.
  let raiz = path.relative(path.dirname(destino), docs).split(path.sep).join('/');
  if (!raiz.startsWith('.')) raiz = `./${raiz}`;
  const bloque = `${INICIO}\n${readFileSync(plantilla, 'utf8').replaceAll('{{RAIZ}}', raiz).trim()}\n${FIN}`;

  const actual = existsSync(destino) ? readFileSync(destino, 'utf8') : '';
  const i = actual.indexOf(INICIO.slice(0, 22));
  const f = actual.indexOf(FIN);
  let nuevo;
  if (i !== -1 && f !== -1) nuevo = `${actual.slice(0, i)}${bloque}${actual.slice(f + FIN.length)}`;
  else if (actual.trim()) nuevo = `${actual.trimEnd()}\n\n${bloque}\n`;
  else nuevo = `# Instrucciones para agentes\n\n${bloque}\n`;
  writeFileSync(destino, nuevo);
  console.log(`${path.relative(cwd, destino) || archivo}: índice de @axolotl-ds/react ${i !== -1 ? 'actualizado' : 'añadido'} (docs en ${raiz}).`);

  const claude = path.join(path.dirname(destino), 'CLAUDE.md');
  if (!existsSync(claude) && path.basename(destino) === 'AGENTS.md') {
    writeFileSync(claude, '@AGENTS.md\n');
    console.log('CLAUDE.md: creado, importa AGENTS.md para Claude Code.');
  }
}

const [orden, ...resto] = process.argv.slice(2);
const opcion = (nombre, porDefecto) => {
  const i = resto.indexOf(nombre);
  return i === -1 ? porDefecto : resto[i + 1];
};

if (orden === 'agents-md') agentsMd(process.cwd(), opcion('--archivo', 'AGENTS.md'));
else if (orden === 'docs') console.log(path.join(carpetaPaquete(process.cwd()), 'docs'));
else {
  console.log('Uso:\n  npx axolotl-ds agents-md [--archivo AGENTS.md]\n  npx axolotl-ds docs');
  process.exit(orden ? 1 : 0);
}
