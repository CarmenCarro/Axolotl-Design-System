// Inspección de solo lectura del Axolotl Design System, antes de crear una componente.
// Uso: pega este código en `use_figma` y cambia NOMBRE por el nombre de la componente en Figma.
// Devuelve las páginas, si la componente ya existe, dónde va la página nueva, la Plantilla
// de ficha, las variables agrupadas y los estilos de texto.

const NOMBRE = 'Nombre de la componente';
const REFERENCIA = { pagina: 'Plantillas', ficha: 'Plantilla de ficha', fichaId: '2020:3' };

const paginas = figma.root.children.map((p, i) => ({ i, id: p.id, nombre: p.name }));
const existente = paginas.find((p) => p.nombre === `↳ ${NOMBRE}`) ?? null;
const ultimaFlecha = [...paginas].reverse().find((p) => p.nombre.startsWith('↳ '));
const plantillas = paginas.find((p) => p.nombre === 'Plantillas');

// La plantilla: primero por id y, si no está, por nombre dentro de su página.
let ficha = await figma.getNodeByIdAsync(REFERENCIA.fichaId);
if (!ficha || ficha.type !== 'FRAME' || ficha.name !== REFERENCIA.ficha) {
  const pagRef = figma.root.children.find((p) => p.name === REFERENCIA.pagina);
  ficha = null;
  if (pagRef) {
    await figma.setCurrentPageAsync(pagRef);
    ficha = pagRef.children.find((n) => n.type === 'FRAME' && n.name === REFERENCIA.ficha) ?? null;
  }
}
const apartados = ficha && 'children' in ficha ? ficha.children.map((c) => ({ id: c.id, nombre: c.name })) : null;

// Variables, agrupadas por los dos primeros niveles (tres en Color/UI).
const colecciones = [];
for (const c of await figma.variables.getLocalVariableCollectionsAsync()) {
  const grupos = {};
  for (const id of c.variableIds) {
    const v = await figma.variables.getVariableByIdAsync(id);
    if (!v) continue;
    const partes = v.name.split('/');
    const g = partes.slice(0, v.name.startsWith('Color/UI/') ? 3 : 2).join('/');
    grupos[g] = (grupos[g] ?? 0) + 1;
  }
  colecciones.push({ nombre: c.name, modos: c.modes.map((m) => m.name), total: c.variableIds.length, grupos });
}

const estilosTexto = (await figma.getLocalTextStylesAsync()).map((s) => s.name);

return {
  paginas,
  yaExiste: existente,
  insertarPaginaEnIndice: ultimaFlecha ? ultimaFlecha.i + 1 : plantillas?.i ?? null,
  plantilla: ficha ? { id: ficha.id, apartados } : 'NO ENCONTRADA',
  colecciones,
  estilosTexto,
};
