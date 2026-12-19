#!/usr/bin/env node
// Genera docs/: la documentación que viaja en el paquete de npm @axolotl-ds/react, con la misma versión que el código.
//
// No se escribe nada nuevo para los agentes: todo sale de las mismas fuentes que pinta Storybook.
//   - Nombre.ficha.ts          descripción, variantes, anatomía, uso y ejemplo de cada componente
//   - Nombre.accesibilidad.ts  contrato APG: teclado, ARIA, lector de pantalla y WCAG
//   - Nombre.tsx               props y sus JSDoc (react-docgen), con los tipos resueltos por TypeScript
//   - src/tokens/figma.json    roles, medidas, familias y estilos de texto
//   - src/fundamentos/*.mdx    las páginas de Fundamentos, con sus tablas pasadas a Markdown
//   - README.md                la sección «Usar la librería en otro proyecto»
//
// Salida:
//   docs/llms.txt              índice (formato llms.txt): por dónde empezar
//   docs/llms-full.txt         todo en un archivo, para cargarlo de una vez
//   docs/componentes/*.md      una página por componente
//   docs/fundamentos/*.md      color, tipografía, espacio y forma
//   docs/manifest.json         lo mismo, estructurado (formato axolotl-docs/1)
//   docs/agents-md.md          bloque comprimido que `npx axolotl-ds agents-md` pega en el AGENTS.md del proyecto
//   skills/*/SKILL.md          las Agent Skills de agentes/skills/, con el nombre y la versión del paquete
//
// Uso: node scripts/generar-docs-agentes.mjs (npm run docs:agentes). Lo ejecuta también `npm pack`
// y `npm publish` (prepack). docs/ no se versiona en git: se genera siempre de las fuentes.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { builtinResolvers, parse } from 'react-docgen';
import ts from 'typescript';

const RAIZ = path.resolve(import.meta.dirname, '..');
const SALIDA = path.join(RAIZ, 'docs');
const SALIDA_SKILLS = path.join(RAIZ, 'skills');
const PLANTILLAS_SKILLS = path.join(RAIZ, 'agentes', 'skills');
const COMPONENTES = path.join(RAIZ, 'src', 'componentes');
const FUNDAMENTOS = path.join(RAIZ, 'src', 'fundamentos');
export const FORMATO = 'axolotl-docs/1';

const paquete = JSON.parse(readFileSync(path.join(RAIZ, 'package.json'), 'utf8'));
const { CRITERIOS_WCAG } = await import(pathToFileURL(path.join(COMPONENTES, '_docs', 'accesibilidad.ts')).href);
const tokens = JSON.parse(readFileSync(path.join(RAIZ, 'src', 'tokens', 'figma.json'), 'utf8'));

/* ---------- Utilidades de Markdown ---------- */

const celda = (t) => String(t ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ');
const tabla = (cabecera, filas) =>
  [`| ${cabecera.join(' | ')} |`, `| ${cabecera.map(() => '---').join(' | ')} |`, ...filas.map((f) => `| ${f.map(celda).join(' | ')} |`)].join('\n');
const lista = (items) => items.map((t) => `- ${t}`).join('\n');
const codigo = (lenguaje, texto) => `\`\`\`${lenguaje}\n${texto}\n\`\`\``;
const cabeceraYaml = (datos) =>
  `---\n${Object.entries(datos)
    .filter(([, v]) => v != null)
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
    .join('\n')}\n---`;
const slug = (t) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/* ---------- README: la sección para quien instala ---------- */

function seccionReadme() {
  const readme = readFileSync(path.join(RAIZ, 'README.md'), 'utf8');
  const m = readme.match(/^## Usar la librería en otro proyecto\n([\s\S]*?)(?=^## )/m);
  if (!m) throw new Error('README.md no tiene la sección «## Usar la librería en otro proyecto»');
  const cuerpo = m[1].replace(/<!--[\s\S]*?-->\n*/g, '').trim();
  const reglas = cuerpo.match(/^### Reglas\n([\s\S]*?)(?=^### |$(?![\s\S]))/m)?.[1].trim();
  if (!reglas) throw new Error('La sección del README no tiene «### Reglas»');
  return {
    cuerpo: cuerpo.replace(/^#{3} /gm, '## '),
    reglas: reglas.split('\n').map((l) => l.replace(/^- /, '').trim()).filter(Boolean),
  };
}

/* ---------- Componentes ---------- */

function carpetasDeComponente() {
  return readdirSync(COMPONENTES, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
    .map((d) => d.name)
    .filter((n) => existsSync(path.join(COMPONENTES, n, `${n}.tsx`)))
    .sort();
}

/** Props propias de la componente, con su JSDoc, y de qué componente de React Aria hereda el resto. */
function propsDe(nombre) {
  const archivo = path.join(COMPONENTES, nombre, `${nombre}.tsx`);
  const fuente = readFileSync(archivo, 'utf8');
  const docs = parse(fuente, { filename: archivo, resolver: new builtinResolvers.FindExportedDefinitionsResolver() });
  const doc = docs.find((d) => d.displayName === nombre);
  if (!doc) throw new Error(`react-docgen no encuentra la componente ${nombre} en ${nombre}.tsx`);
  const tipos = tiposResueltos(nombre, archivo);
  const props = Object.entries(doc.props ?? {}).map(([prop, p]) => ({
    nombre: prop,
    tipo: tipos.get(prop) ?? tipoLegible(p.tsType),
    obligatoria: Boolean(p.required),
    porDefecto: p.defaultValue?.value ?? null,
    descripcion: p.description || null,
  }));
  // `Omit<ButtonProps, 'className' | 'style'>`: hereda el resto de props de esa componente de React Aria.
  const omit = fuente.match(/Omit<\s*(\w+)Props\s*,\s*([^>]+)>/);
  const hereda = omit
    ? { tipo: `${omit[1]}Props`, omite: [...omit[2].matchAll(/'([^']+)'/g)].map((x) => x[1]) }
    : null;
  return { descripcion: doc.description || null, props, hereda };
}

/**
 * Tipos de las props propias de `<Nombre>Props`, resueltos con el compilador de TypeScript. react-docgen no
 * sigue tipos derivados como `keyof typeof ESTADOS` o `NombreIcono`: aquí salen como sus valores literales
 * («'buscando' | 'en-proceso' | 'adoptado'»), que es lo que necesita saber quien usa la componente.
 */
let programa;
function tiposResueltos(nombre, archivo) {
  programa ??= ts.createProgram(
    carpetasDeComponente().map((n) => path.join(COMPONENTES, n, `${n}.tsx`)),
    {
      jsx: ts.JsxEmit.ReactJSX,
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.ES2022,
      allowArbitraryExtensions: true,
      allowImportingTsExtensions: true,
    },
  );
  const checker = programa.getTypeChecker();
  const fuente = programa.getSourceFile(archivo);
  const modulo = fuente && checker.getSymbolAtLocation(fuente);
  const simbolo = modulo && checker.getExportsOfModule(modulo).find((e) => e.name === `${nombre}Props`);
  const tipos = new Map();
  if (!simbolo) return tipos;
  for (const prop of checker.getDeclaredTypeOfSymbol(simbolo).getProperties()) {
    const declaracion = prop.valueDeclaration ?? prop.declarations?.[0];
    if (!declaracion || declaracion.getSourceFile() !== fuente) continue; // las heredadas de React Aria no
    const tipo = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, declaracion));
    const partes = tipo.isUnion() ? tipo.types : [tipo];
    // Solo las uniones de textos: el resto (ReactNode, funciones) se lee mejor como lo escribe react-docgen.
    if (partes.every((t) => t.isStringLiteral())) tipos.set(prop.name, partes.map((t) => `'${t.value}'`).join(' | '));
  }
  return tipos;
}

function tipoLegible(t) {
  if (!t) return '';
  if (t.name === 'union' && t.elements) return t.elements.map(tipoLegible).join(' | ');
  if (t.name === 'literal') return t.value;
  return t.raw ?? t.name;
}

async function leerComponente(nombre) {
  const base = path.join(COMPONENTES, nombre, nombre);
  const cargar = async (sufijo, exportacion) => {
    const ruta = `${base}${sufijo}`;
    if (!existsSync(ruta)) throw new Error(`Falta ${nombre}${sufijo}: la documentación del paquete sale de ahí`);
    const mod = await import(pathToFileURL(ruta).href);
    if (!mod[exportacion]) throw new Error(`${nombre}${sufijo} no exporta \`${exportacion}\``);
    return mod[exportacion];
  };
  const ficha = await cargar('.ficha.ts', 'ficha');
  const accesibilidad = await cargar('.accesibilidad.ts', 'accesibilidad');
  if (ficha.componente !== nombre) throw new Error(`${nombre}.ficha.ts dice componente «${ficha.componente}»`);
  return { ficha, accesibilidad, ...propsDe(nombre) };
}

function paginaComponente(c) {
  const { ficha, accesibilidad: a, props, hereda } = c;
  const s = [];
  s.push(
    cabeceraYaml({
      componente: ficha.componente,
      nombre: ficha.nombre,
      paquete: paquete.name,
      version: paquete.version,
      figma: ficha.figma,
      patron_apg: a.patron?.nombre ?? null,
    }),
  );
  s.push(`# ${ficha.nombre} (\`${ficha.componente}\`)\n\n${ficha.descripcion}`);
  s.push(`## Importar\n\n${codigo('tsx', `import { ${ficha.componente} } from '${paquete.name}';`)}`);

  const filas = props.map((p) => [
    `\`${p.nombre}\`${p.obligatoria ? ' (obligatoria)' : ''}`,
    `\`${p.tipo}\``,
    p.porDefecto ? `\`${p.porDefecto}\`` : '',
    p.descripcion ?? '',
  ]);
  let textoProps = tabla(['Prop', 'Tipo', 'Por defecto', 'Descripción'], filas);
  if (hereda && a.baseReactAria) {
    textoProps += `\n\nAdemás acepta las props de [\`${a.baseReactAria.componente}\` de React Aria](${a.baseReactAria.url}) (\`${hereda.tipo}\`), salvo ${hereda.omite.map((o) => `\`${o}\``).join(', ')}: el aspecto lo ponen las variantes y los tokens.`;
  }
  s.push(`## Props\n\n${textoProps}`);

  s.push(
    `## Variantes\n\n${ficha.variantes.resumen}\n\n${lista(
      ficha.variantes.lista.map((v) => `**${v.nombre}**${v.explicacion ? `: ${v.explicacion}` : ''}`),
    )}`,
  );
  s.push(`## Anatomía\n\n${lista(ficha.anatomia.map((p) => `**${p.nombre}**: ${p.explicacion}`))}`);
  s.push(`## Uso\n\n### Haz\n\n${lista(ficha.uso.haz)}\n\n### No hagas\n\n${lista(ficha.uso.noHagas)}`);
  s.push(`## Ejemplo\n\n${codigo('tsx', ficha.ejemplo)}`);
  s.push(paginaAccesibilidad(a));
  s.push(`---\n\nDiseño en Figma: ${ficha.figma}`);
  return `${s.join('\n\n')}\n`;
}

function paginaAccesibilidad(a) {
  const s = ['## Accesibilidad'];
  s.push(
    a.patron
      ? `Sigue el patrón [${a.patron.nombre}](${a.patron.url}) de la APG (WAI-ARIA Authoring Practices).`
      : `No sigue ningún patrón de la APG: ${a.sinPatron}`,
  );
  if (a.practicas.length)
    s.push(`Prácticas de la APG que aplica: ${a.practicas.map((p) => `[${p}](https://www.w3.org/WAI/ARIA/apg/practices/${p}/)`).join(', ')}.`);
  s.push(
    a.baseReactAria
      ? `Se construye sobre [\`${a.baseReactAria.componente}\` de React Aria](${a.baseReactAria.url}).`
      : 'Se construye con HTML nativo, sin React Aria.',
  );
  s.push(
    a.teclado.length
      ? `### Teclado\n\n${tabla(['Tecla', 'Qué pasa'], a.teclado.map((t) => [t.teclas, t.accion]))}`
      : '### Teclado\n\nNo recibe foco: no es interactiva.',
  );
  s.push(`### ARIA\n\n${tabla(['Elemento', 'Rol o atributo', 'Nota'], a.aria.map((f) => [f.elemento, `\`${f.atributo}\``, f.nota]))}`);
  if (a.lector.length)
    s.push(
      `### Lector de pantalla\n\nLo que anuncia en cada momento (lector virtual de Guidepup, comprobado en los tests):\n\n${tabla(
        ['Momento', 'Anuncio'],
        a.lector.map((l) => [l.momento, `«${l.anuncio}»`]),
      )}`,
    );
  s.push(`### WCAG 2.2\n\n${lista(a.wcag.map((w) => `${w} ${CRITERIOS_WCAG[w] ?? ''}`.trim()))}`);
  if (a.desviaciones.length)
    s.push(`### Desviaciones de la APG\n\n${lista(a.desviaciones.map((d) => `**${d.que}** ${d.motivo} (Aprobada: ${d.aprobada}.)`))}`);
  if (a.pruebasManuales.length) s.push(`### Pruebas manuales\n\n${lista(a.pruebasManuales)}`);
  return s.join('\n\n');
}

/* ---------- Fundamentos: MDX de Storybook a Markdown ---------- */

const sinColor = (n) => n.replace(/^Color\//, '');
const rolesDeGrupo = (grupo) => tokens.roles.filter((r) => r.grupo === grupo);
const tablaRoles = (roles) =>
  tabla(
    ['Rol (Figma)', 'Variable CSS', 'Uso', 'Contraste mínimo'],
    roles.map((r) => [sinColor(r.nombre), `\`${r.css}\``, r.uso ?? '', r.contraste ? `${r.contraste.minimo}:1 sobre ${r.contraste.sobre}` : '']),
  );
const tablaMedidas = (grupo) =>
  tabla(
    ['Medida (Figma)', 'Variable CSS', 'Valor', 'Uso'],
    tokens.medidas
      .filter((m) => m.grupo === grupo)
      .map((m) => [m.nombre, `\`${m.css}\``, m.unidad === 'rem' ? `${m.px / tokens.baseRem}rem (${m.px} px)` : `${m.px} px`, m.uso ?? '']),
  );

/** Cada bloque JSX de las páginas de Fundamentos, pasado a Markdown. Un bloque nuevo sin traducción hace fallar el generador. */
const BLOQUES = {
  Roles: ({ grupo }) => tablaRoles(rolesDeGrupo(grupo)),
  OtrosRoles: () => tablaRoles(tokens.roles.filter((r) => r.grupo === null)),
  Familias: () =>
    tabla(['Familia (Figma)', 'Variable CSS', 'Fuente'], tokens.familias.map((f) => [f.nombre, `\`${f.css}\``, `${f.valor}, ${f.respaldo}`])),
  EstilosTexto: () =>
    tabla(['Estilo (Figma)', 'Clase', 'Uso'], tokens.estilosTexto.map((e) => [e.nombre, `\`.${e.clase}\``, e.uso])),
  TablaMedidas: ({ grupo }) => tablaMedidas(grupo),
  EscalaEspacio: () => tablaMedidas('Espacio'),
  Radios: () => tablaMedidas('Radio'),
  Bordes: () => tablaMedidas('Borde'),
  ObjetivoMinimo: () => tablaMedidas('Objetivo mínimo'),
  // Demostraciones visuales y avisos internos: no aportan nada en texto.
  DemoFoco: () => '',
  Paleta: () => '',
  Resumen: () => '',
  Pendientes: () => '',
  Portada: () => null,
  Meta: () => '',
};

function fundamentoAMarkdown(archivo) {
  const mdx = readFileSync(archivo, 'utf8');
  let pagina = true;
  const md = mdx
    .replace(/^import .*$\n?/gm, '')
    .replace(/^<([A-Z]\w*)([^>]*?)\/>$/gm, (_, nombre, atributos) => {
      const traducir = BLOQUES[nombre];
      if (!traducir) throw new Error(`${path.basename(archivo)}: el bloque <${nombre} /> no tiene traducción a Markdown en BLOQUES`);
      const props = Object.fromEntries([...atributos.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
      const texto = traducir(props);
      if (texto === null) pagina = false;
      return texto ?? '';
    })
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!pagina) return null;
  if (/<[A-Z]\w*[\s>]/.test(md)) throw new Error(`${path.basename(archivo)}: queda JSX sin traducir a Markdown`);
  const titulo = md.match(/^# (.+)$/m)?.[1];
  if (!titulo) throw new Error(`${path.basename(archivo)} no tiene título «# …»`);
  const resumen = md.split('\n\n').find((p) => p && !p.startsWith('#')) ?? '';
  return { titulo, slug: slug(titulo), resumen, md: `${cabeceraYaml({ paquete: paquete.name, version: paquete.version })}\n\n${md}\n` };
}

/* ---------- Montaje ---------- */

export async function generar() {
  const readme = seccionReadme();
  const componentes = await Promise.all(carpetasDeComponente().map(leerComponente));
  const fundamentos = readdirSync(FUNDAMENTOS)
    .filter((f) => f.endsWith('.mdx'))
    .sort()
    .map((f) => fundamentoAMarkdown(path.join(FUNDAMENTOS, f)))
    .filter(Boolean);

  const archivos = new Map();
  const titulo = `Axolotl Design System (${paquete.name} ${paquete.version})`;

  for (const c of componentes) archivos.set(`componentes/${c.ficha.componente}.md`, paginaComponente(c));
  for (const f of fundamentos) archivos.set(`fundamentos/${f.slug}.md`, f.md);

  const indice = [
    `# ${titulo}`,
    `> ${paquete.description} Esta es la documentación de la versión ${paquete.version}, la que está instalada: prefiérela a lo que recuerdes de otras versiones.`,
    readme.cuerpo,
    `## Componentes\n\n${lista(componentes.map((c) => `[${c.ficha.nombre} (\`${c.ficha.componente}\`)](componentes/${c.ficha.componente}.md): ${c.ficha.descripcion}`))}`,
    `## Fundamentos\n\n${lista(fundamentos.map((f) => `[${f.titulo}](fundamentos/${f.slug}.md): ${f.resumen.split('\n')[0]}`))}`,
    `## Opcional\n\n${lista([
      '[manifest.json](manifest.json): lo mismo, estructurado en JSON (formato `axolotl-docs/1`): props, variantes, contratos de accesibilidad y tokens.',
      '[llms-full.txt](llms-full.txt): toda la documentación en un solo archivo.',
    ])}`,
  ].join('\n\n');
  archivos.set('llms.txt', `${indice}\n`);

  archivos.set(
    'llms-full.txt',
    `${[indice, ...[...archivos].filter(([k]) => k.endsWith('.md')).map(([, v]) => v.replace(/^---\n[\s\S]*?\n---\n\n/, ''))].join('\n\n---\n\n')}\n`,
  );

  const manifest = {
    formato: FORMATO,
    paquete: paquete.name,
    version: paquete.version,
    figma: tokens.figma,
    indice: 'llms.txt',
    reglas: readme.reglas,
    componentes: componentes.map((c) => ({
      componente: c.ficha.componente,
      nombre: c.ficha.nombre,
      descripcion: c.ficha.descripcion,
      doc: `componentes/${c.ficha.componente}.md`,
      importar: `import { ${c.ficha.componente} } from '${paquete.name}';`,
      figma: c.ficha.figma,
      props: c.props,
      hereda: c.hereda && c.accesibilidad.baseReactAria ? { ...c.hereda, ...c.accesibilidad.baseReactAria } : null,
      variantes: c.ficha.variantes,
      anatomia: c.ficha.anatomia.map(({ nombre, explicacion }) => ({ nombre, explicacion })),
      uso: c.ficha.uso,
      ejemplo: c.ficha.ejemplo,
      accesibilidad: c.accesibilidad,
    })),
    fundamentos: fundamentos.map((f) => ({ titulo: f.titulo, doc: `fundamentos/${f.slug}.md` })),
    tokens: {
      nota: 'Los componentes y el código que los usa solo usan roles, medidas y estilos de texto. La paleta (Primitivos) está en tokens.css pero no se usa directamente.',
      roles: tokens.roles.map(({ nombre, css, grupo, uso, contraste }) => ({ nombre, css, grupo, uso, contraste })),
      medidas: tokens.medidas.map(({ nombre, css, px, grupo, uso }) => ({ nombre, css, px, grupo, uso })),
      familias: tokens.familias.map(({ nombre, css, valor, respaldo }) => ({ nombre, css, valor, respaldo })),
      estilosTexto: tokens.estilosTexto.map(({ nombre, clase, uso }) => ({ nombre, clase, uso })),
    },
  };
  archivos.set('manifest.json', `${JSON.stringify(manifest, null, 2)}\n`);

  // Bloque para el AGENTS.md del proyecto que instala: un índice comprimido, siempre en contexto
  // (lo pasivo funciona mejor que esperar a que el agente decida buscar). `{{RAIZ}}` lo cambia
  // `npx axolotl-ds agents-md` por la ruta real a docs/ desde ese AGENTS.md.
  const bloque = [
    `[${titulo} · documentación]|raíz: {{RAIZ}}`,
    `|IMPORTANTE: antes de escribir interfaz con ${paquete.name}, lee el .md de cada componente que vayas a usar. Es la documentación de la versión instalada: prefiérela a lo que recuerdes.`,
    `|reglas: ${readme.reglas.map((r) => r.replaceAll('`', '')).join(' · ')}`,
    `|empezar: llms.txt`,
    `|componentes:{${componentes.map((c) => `${c.ficha.componente}.md`).join(',')}}`,
    `|fundamentos:{${fundamentos.map((f) => `${f.slug}.md`).join(',')}}`,
    ...componentes.map((c) => `|${c.ficha.componente}: ${c.ficha.descripcion}`),
  ].join('\n');
  archivos.set('agents-md.md', `${bloque}\n`);

  return archivos;
}

/**
 * Formato de Agent Skills (agentskills.io) con las reglas de TanStack Intent, que las descubre en node_modules:
 * `name` igual a la carpeta, en [a-z0-9-] y hasta 64 caracteres; `description` hasta 1024; `metadata` solo
 * con textos (Intent lee `library` y `library_version`); como mucho 500 líneas.
 */
function comprobarSkill(nombre, texto) {
  const donde = `agentes/skills/${nombre}/SKILL.md`;
  const cabecera = texto.match(/^---\n([\s\S]*?)\n---\n/)?.[1];
  if (!cabecera) throw new Error(`${donde}: falta la cabecera YAML`);
  const campo = (c) => cabecera.match(new RegExp(`^${c}: (.*)$`, 'm'))?.[1]?.trim();
  if (campo('name') !== nombre) throw new Error(`${donde}: name tiene que ser «${nombre}», como la carpeta`);
  if (!/^[a-z0-9-]{1,64}$/.test(nombre)) throw new Error(`${donde}: el nombre solo admite a-z, 0-9 y guiones (64 como mucho)`);
  const descripcion = campo('description');
  if (!descripcion || descripcion.length > 1024) throw new Error(`${donde}: description vacía o de más de 1024 caracteres`);
  if (campo('metadata') !== '' && campo('metadata') !== undefined) throw new Error(`${donde}: metadata tiene que ser un bloque de claves`);
  const metadatos = Object.fromEntries([...cabecera.matchAll(/^ {2}(\w+): "(.*)"$/gm)].map((m) => [m[1], m[2]]));
  if (metadatos.library !== paquete.name || metadatos.library_version !== paquete.version) {
    throw new Error(`${donde}: metadata necesita library: "{{paquete}}" y library_version: "{{version}}", entre comillas`);
  }
  if (texto.split('\n').length > 500) throw new Error(`${donde}: más de 500 líneas`);
}

/** Las Agent Skills que viajan en el paquete, con {{paquete}} y {{version}} ya puestos. */
export function generarSkills() {
  const skills = new Map();
  for (const nombre of readdirSync(PLANTILLAS_SKILLS)) {
    const texto = readFileSync(path.join(PLANTILLAS_SKILLS, nombre, 'SKILL.md'), 'utf8')
      .replaceAll('{{paquete}}', paquete.name)
      .replaceAll('{{version}}', paquete.version);
    comprobarSkill(nombre, texto);
    skills.set(`${nombre}/SKILL.md`, texto);
  }
  return skills;
}

/* ---------- Escritura ---------- */

async function main() {
  const archivos = await generar();
  const skills = generarSkills();
  for (const [carpeta, contenido] of [
    [SALIDA, archivos],
    [SALIDA_SKILLS, skills],
  ]) {
    rmSync(carpeta, { recursive: true, force: true });
    for (const [ruta, texto] of contenido) {
      const abs = path.join(carpeta, ruta);
      mkdirSync(path.dirname(abs), { recursive: true });
      writeFileSync(abs, texto);
    }
  }
  console.log(`docs/: ${archivos.size} archivos y skills/: ${skills.size} para ${paquete.name} ${paquete.version}.`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
