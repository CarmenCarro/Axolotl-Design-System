// Auditoría de solo lectura: busca valores sin token en una ficha o en un componente maestro.
// Uso: pega este código en `use_figma`, con PAGINA_ID (la página) y RAICES (ids de la ficha y del set).
// Devuelve las capas con relleno, borde, efecto, padding, gap o radio sin variable, los textos sin estilo
// y los huecos de la plantilla que quedan por rellenar: textos o nombres de capa como «[Nombre]».
// Las únicas excepciones son el texto en Roboto Mono del bloque «código» y el glifo del Icono (Material Icons).

// Ejemplo: la página Plantillas y su Plantilla de ficha. Para una componente, pon su página, su ficha y su set.
const PAGINA_ID = '2020:2';
const RAICES = ['2020:3'];

const pagina = await figma.getNodeByIdAsync(PAGINA_ID);
if (pagina?.type !== 'PAGE') return { error: `No encuentro la página ${PAGINA_ID}` };
await figma.setCurrentPageAsync(pagina);

const MEDIDAS = [
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'itemSpacing', 'counterAxisSpacing',
  'topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius',
];

// Un registro por capa, con la lista de sus problemas, para que la respuesta sea corta.
const porCapa = new Map();
const huecos = [];
const anota = (n, problema) => {
  if (!porCapa.has(n.id)) porCapa.set(n.id, { id: n.id, capa: n.name.slice(0, 50), problemas: [] });
  porCapa.get(n.id).problemas.push(problema);
};

function revisa(n) {
  // Las instancias heredan los tokens de su maestro: solo se revisa el maestro, no su interior.
  if (n.type === 'INSTANCE') return;
  const bv = n.boundVariables ?? {};

  // Rellenos y bordes sólidos visibles sin variable
  for (const prop of ['fills', 'strokes']) {
    const pinturas = n[prop];
    if (!Array.isArray(pinturas)) continue;
    pinturas.forEach((p, i) => {
      if (p.visible !== false && p.type === 'SOLID' && !p.boundVariables?.color) anota(n, `${prop}[${i}] sin variable`);
    });
  }

  // Efectos (foco) sin color ligado
  if (Array.isArray(n.effects)) {
    n.effects.forEach((e, i) => {
      if (e.visible !== false && 'color' in e && !e.boundVariables?.color) anota(n, `effects[${i}] sin variable`);
    });
  }

  // Medidas de auto-layout y radios distintos de 0 sin variable
  if ('layoutMode' in n && n.layoutMode !== 'NONE') {
    for (const m of MEDIDAS.slice(0, 6)) {
      if (typeof n[m] === 'number' && n[m] !== 0 && !bv[m]) anota(n, `${m}=${n[m]} sin token`);
    }
  }
  if ('topLeftRadius' in n) {
    for (const m of MEDIDAS.slice(6)) {
      if (typeof n[m] === 'number' && n[m] !== 0 && !bv[m]) anota(n, `${m}=${n[m]} sin token`);
    }
  }
  if ('strokes' in n && n.strokes.length && typeof n.strokeWeight === 'number' && !bv.strokeWeight && !bv.strokeTopWeight) {
    anota(n, `strokeWeight=${n.strokeWeight} sin token`);
  }

  // Textos sin estilo (excepto el bloque de código en Roboto Mono y el glifo del Icono)
  if (n.type === 'TEXT') {
    const mono = n.fontName !== figma.mixed && ['Roboto Mono', 'Material Icons'].includes(n.fontName.family);
    if (!n.textStyleId && !mono) anota(n, 'texto sin estilo de texto');
  }

  // Huecos de la plantilla: [Mayúscula…] en el texto o en el nombre de la capa
  const HUECO = /\[[A-ZÁÉÍÓÚÑ•][^\]]*\]/;
  if (HUECO.test(n.name) || (n.type === 'TEXT' && HUECO.test(n.characters))) huecos.push({ id: n.id, capa: n.name.slice(0, 50) });

  if ('children' in n) n.children.forEach(revisa);
}

const raices = [];
for (const id of RAICES) {
  const r = await figma.getNodeByIdAsync(id);
  if (!r) { raices.push({ id, error: 'no existe' }); continue; }
  revisa(r);
  raices.push({ id, nombre: r.name, tipo: r.type });
}

const sinToken = [...porCapa.values()];
return { raices, capas: sinToken.length, sinToken: sinToken.slice(0, 60), recortado: sinToken.length > 60, huecos: huecos.slice(0, 60) };
