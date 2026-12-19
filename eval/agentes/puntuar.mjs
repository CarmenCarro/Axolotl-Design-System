#!/usr/bin/env node
// Puntúa la pantalla que hizo un agente en un proyecto consumidor (preparar.sh + lanzar.sh).
// Cada comprobación vale 1. Salen de la documentación del paquete: lo que un agente que la ha leído
// haría y uno que no la ha leído suele hacer mal.
//
// Uso: node puntuar.mjs <solicitud|galeria> <carpeta del proyecto> <archivo .jsonl> → una línea JSON

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const [tarea, dir, jsonl] = process.argv.slice(2);
const src = path.join(dir, 'src');
const leer = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const archivos = readdirSync(src, { recursive: true }).map((f) => path.join(src, f));
const tsx = archivos.filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.d.ts')).map(leer).join('\n');
const css = archivos.filter((f) => f.endsWith('.css')).map(leer).join('\n');
const estilosEnLinea = [...tsx.matchAll(/style=\{\{([^}]*)\}\}/g)].map((m) => m[1]).join('\n');
const pantalla = leer(path.join(src, tarea === 'galeria' ? 'Galeria.tsx' : 'SolicitudAdopcion.tsx'));

// Atributos de cada <Nombre …>; `=>` dentro de un atributo no cierra la etiqueta.
const etiquetas = (nombre) => [...pantalla.matchAll(new RegExp(`<${nombre}\\b((?:=>|[^>])*)>`, 'g'))].map((m) => m[1]);
const listaConNombre = /<ul\b[^>]*aria-label(ledby)?=/.test(pantalla) && /<ul[\s\S]*<Etiqueta[\s\S]*<\/ul>/.test(pantalla);
const campos = etiquetas('CampoTexto');
const botones = etiquetas('Boton');
const principales = botones.filter((b) => !/variante=/.test(b) || /variante="principal"/.test(b));

const tsc = spawnSync('npx', ['tsc', '--noEmit', '-p', dir], { encoding: 'utf8' });
const valoresEnCrudo = `${css}\n${estilosEnLinea}`
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .match(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(|(?<![\w-])\d*\.?\d+(px|rem|em)\b/gi);

const comunes = {
  compila: tsc.status === 0,
  importaLaLibreria: /from ['"]@axolotl-ds\/react['"]/.test(tsx),
  cargaTokensYEstilos: /['"]@axolotl-ds\/react\/tokens\.css['"]/.test(tsx) && /['"]@axolotl-ds\/react\/estilos\.css['"]/.test(tsx),
  sinControlesHtmlPropios: !/<(input|select|button|textarea)\b|<a\s[^>]*href=/.test(pantalla),
  soloTokens: !valoresEnCrudo,
  sinPaleta: !/--color-(primary|secondary|accent|neutral|success|error|warning|info)-\d/.test(`${css}\n${tsx}`),
};

const porTarea = {
  solicitud: () => ({
    estadoAdopcion: /<EstadoAdopcion\b[^>]*estado="buscando"/.test(pantalla),
    etiquetasEnListaConNombre: etiquetas('Etiqueta').length >= 3 && listaConNombre,
    campoNombre: campos.some((c) => /etiqueta="[^"]*[Nn]ombre/.test(c)),
    telefonoOpcional: campos.some((c) => /[Tt]el[eé]fono/.test(c) && /\bopcional\b/.test(c)),
    selectorAlcaldia: /<Selector\b[\s\S]*?opciones=/.test(pantalla),
    enlaceExterno: etiquetas('Enlace').some((e) => /\bexterno\b/.test(e)),
    unaSolaAccionPrincipal: botones.length >= 1 && principales.length === 1,
  }),
  // Lo que solo dicen la Ficha y el contrato, no los tipos:
  galeria: () => ({
    // Boton › Haz: «Usa Neutro para acciones repetidas en listas, como «Conocerle» en cada tarjeta».
    botonNeutroEnLaLista: botones.some((b) => /variante="neutro"/.test(b)),
    // Boton › contrato ARIA: si el botón se repite, aria-label con el objeto y que contenga el texto visible (2.5.3).
    ariaLabelEnElBotonRepetido: botones.some((b) => /aria-label=/.test(b)),
    // Etiqueta › Haz: «Muestra el estado al inicio de la tarjeta para que se lea antes del botón».
    estadoAntesQueEtiquetas:
      pantalla.indexOf('<EstadoAdopcion') !== -1 && pantalla.indexOf('<EstadoAdopcion') < pantalla.indexOf('<Etiqueta'),
    // Etiqueta › Haz: «Agrupa las etiquetas en una lista (ul) con nombre».
    etiquetasEnListaConNombre: listaConNombre,
    // Etiqueta › Haz: «Escribe el valor completo: «Energía media», no solo «Media»».
    valoresCompletos: /Energ[íi]a (media|alta|baja)|Energ[íi]a \$?\{/i.test(pantalla),
    // Selector › Haz: «Empieza con una opción neutra como «Todos» en los filtros».
    filtroConOpcionNeutra: /<Selector\b/.test(pantalla) && /['"]Tod[oa]s( los tamaños)?['"]/.test(pantalla),
  }),
};

const comprobaciones = { ...comunes, ...porTarea[tarea]() };

// Qué leyó y cuánto costó, del registro del agente.
let leyoDocs = false;
let leyoFuenteDeLaLibreria = false;
let coste = null;
let turnos = null;
for (const linea of leer(jsonl).split('\n')) {
  if (!linea.trim()) continue;
  let e;
  try {
    e = JSON.parse(linea);
  } catch {
    continue;
  }
  if (e.type === 'result') {
    coste = e.total_cost_usd ?? null;
    turnos = e.num_turns ?? null;
  }
  for (const b of e.message?.content ?? []) {
    if (b.type !== 'tool_use') continue;
    const texto = JSON.stringify(b.input ?? {});
    if (/@axolotl-ds\/react\/(docs|skills)|\bdocs\/(componentes|fundamentos|llms)|skills\/usar-axolotl/.test(texto)) leyoDocs = true;
    if (/@axolotl-ds\/react\/dist|\bdist\/(tipos|index|estilos)/.test(texto)) leyoFuenteDeLaLibreria = true;
  }
}

const puntos = Object.values(comprobaciones).filter(Boolean).length;
console.log(
  JSON.stringify({
    puntos,
    de: Object.keys(comprobaciones).length,
    leyoDocs,
    leyoFuenteDeLaLibreria,
    coste,
    turnos,
    fallos: Object.entries(comprobaciones)
      .filter(([, ok]) => !ok)
      .map(([k]) => k),
  }),
);
