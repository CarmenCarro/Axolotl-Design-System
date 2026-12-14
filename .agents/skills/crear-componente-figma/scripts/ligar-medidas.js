// Liga a las variables de Medidas los padding, gap, radios, anchos de borde y altos mínimos
// escritos a mano en una página: sus componentes maestros y sus frames (ficha, Índice).
// Uso: pega este código en `use_figma` con PAGINA_ID. Lanza una llamada por página, de una en una.
// Las medidas sin token exacto van al más cercano (tabla de references/tokens-ficha.md).
// Un valor que no esté en la tabla no se toca: sale en `sinEquivalencia` y hay que decidirlo con la usuaria.

const PAGINA_ID = '208:1425';

// Valor en px → nombre de la variable, por tipo de medida.
const ESPACIO = { 2: 'espacio/1', 4: 'espacio/1', 6: 'espacio/2', 8: 'espacio/2', 10: 'espacio/3', 12: 'espacio/3',
  16: 'espacio/4', 20: 'espacio/5', 24: 'espacio/5', 32: 'espacio/6', 40: 'espacio/7', 48: 'espacio/7', 56: 'espacio/7',
  64: 'espacio/8', 80: 'espacio/8' };
const RADIO = { 4: 'radio/control', 6: 'radio/control', 8: 'radio/control', 12: 'radio/tarjeta', 999: 'radio/completo' };
const BORDE = { 1: 'borde/ancho', 2: 'borde/ancho-fuerte', 3: 'borde/ancho-fuerte' };
const ALTO = { 44: 'objetivo/minimo' };

const pagina = await figma.getNodeByIdAsync(PAGINA_ID);
if (pagina?.type !== 'PAGE') return { error: `No encuentro la página ${PAGINA_ID}` };
await figma.setCurrentPageAsync(pagina);

const variables = await figma.variables.getLocalVariablesAsync('FLOAT');
const porNombre = new Map(variables.map((v) => [v.name, v]));
const faltan = [...new Set([...Object.values(ESPACIO), ...Object.values(RADIO), ...Object.values(BORDE), ...Object.values(ALTO)])]
  .filter((n) => !porNombre.has(n));
if (faltan.length) return { error: 'Faltan variables', faltan };

const GRUPOS = [
  { tabla: ESPACIO, props: ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'itemSpacing', 'counterAxisSpacing'], soloAutoLayout: true },
  { tabla: RADIO, props: ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'] },
  { tabla: BORDE, props: ['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight'], conBorde: true },
  { tabla: ALTO, props: ['minHeight'] },
];

const cambiados = new Set();
const recuento = {};
const sinEquivalencia = [];

function liga(n) {
  // Las instancias heredan del maestro: no se tocan.
  if (n.type === 'INSTANCE') return;
  const bv = n.boundVariables ?? {};
  for (const g of GRUPOS) {
    if (g.soloAutoLayout && !('layoutMode' in n && n.layoutMode !== 'NONE')) continue;
    if (g.conBorde && !('strokes' in n && n.strokes.length)) continue;
    for (const p of g.props) {
      if (!(p in n) || typeof n[p] !== 'number' || n[p] === 0 || bv[p]) continue;
      const nombre = g.tabla[n[p]];
      if (!nombre) { sinEquivalencia.push({ id: n.id, capa: n.name.slice(0, 40), prop: p, valor: n[p] }); continue; }
      n.setBoundVariable(p, porNombre.get(nombre));
      cambiados.add(n.id);
      recuento[nombre] = (recuento[nombre] ?? 0) + 1;
    }
  }
  if ('children' in n) n.children.forEach(liga);
}

const raices = pagina.children.filter((n) => ['COMPONENT_SET', 'COMPONENT', 'FRAME'].includes(n.type));
raices.forEach(liga);

return {
  pagina: pagina.name,
  raices: raices.map((r) => ({ id: r.id, nombre: r.name })),
  mutatedNodeIds: [...cambiados],
  recuento,
  sinEquivalencia: sinEquivalencia.slice(0, 40),
};
