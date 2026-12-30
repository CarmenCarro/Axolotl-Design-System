// Bloques de la documentación de Fundamentos. Leen los datos de src/tokens/figma.json
// y pintan siempre con tokens (variables CSS), nunca con valores escritos a mano.
import type { CSSProperties, ReactNode } from 'react';
import {
  aRem,
  contraste,
  escalas,
  estilosTexto,
  familias,
  figma,
  hexDeRol,
  medidas,
  pendientesFigma,
  primitivos,
  rolPorNombre,
  roles,
  type Modo,
  type Rol,
} from '../../tokens';
import './fundamentos.css';

const MODOS: { modo: Modo; tema: 'light' | 'dark'; etiqueta: string }[] = [
  { modo: 'claro', tema: 'light', etiqueta: 'Claro' },
  { modo: 'oscuro', tema: 'dark', etiqueta: 'Oscuro' },
];

const sinColor = (nombre: string) => nombre.replace(/^Color\//, '');
const ratio = (n: number) => `${n.toFixed(1).replace('.', ',')}:1`;
const v = (css: string) => `var(${css})`;

function Raiz({ children }: { children: ReactNode }) {
  return <div className="sb-unstyled fnd">{children}</div>;
}

function Codigo({ children }: { children: ReactNode }) {
  return <code className="fnd__codigo">{children}</code>;
}

/* ---------- Color ---------- */

export function Paleta() {
  return (
    <Raiz>
      {escalas.map((escala) => {
        const pasos = primitivos.filter((p) => p.escala === escala);
        return (
          <section key={escala} className="fnd__escala">
            <h3 className="fnd__subtitulo titulo-3">
              {escala}
            </h3>
            <div className="fnd__rejilla fnd__rejilla--paleta">
              {pasos.map((p) => (
                <div key={p.css} className="fnd__muestra">
                  <div className="fnd__muestra-modos">
                    {MODOS.map(({ tema, etiqueta }) => (
                      <div
                        key={tema}
                        data-theme={tema}
                        className="fnd__muestra-color"
                        style={{ backgroundColor: v(p.css) }}
                        title={`${p.nombre} · ${etiqueta}`}
                      />
                    ))}
                  </div>
                  <span className="etiqueta">{sinColor(p.nombre)}</span>
                  <span className="cuerpo-pequeno fnd__apoyo">
                    {p.claro} · {p.oscuro}
                  </span>
                  <Codigo>{p.css}</Codigo>
                  {p.nota && <span className="cuerpo-pequeno fnd__apoyo">{p.nota}</span>}
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </Raiz>
  );
}

function ParContraste({ rol, modo, tema }: { rol: Rol; modo: Modo; tema: 'light' | 'dark' }) {
  const c = rol.contraste;
  if (!c) return null;
  const fondo = rolPorNombre(c.sobre);
  if (!fondo) return null;
  const valor = contraste(hexDeRol(rol, modo), hexDeRol(fondo, modo));
  const pasa = valor >= c.minimo;
  const esBorde = /Bordes|Borde$/.test(rol.nombre);
  const esFondoBoton = rol.nombre.includes('Botón/Fondo');
  // En los fondos de botón el texto va encima; en el resto, el rol va sobre su fondo.
  const estilo: CSSProperties = esFondoBoton
    ? { backgroundColor: v(rol.css), color: v(fondo.css) }
    : { backgroundColor: v(fondo.css), color: v(rol.css) };
  return (
    <div data-theme={tema} className="fnd__par" style={estilo}>
      {esBorde ? (
        <span className="fnd__par-borde" style={{ borderColor: v(rol.css) }} />
      ) : (
        <span className="titulo-3">Aa</span>
      )}
      <span className={`fnd__veredicto etiqueta ${pasa ? 'fnd__veredicto--ok' : 'fnd__veredicto--ko'}`}>
        {pasa ? '✓' : '✗'} {ratio(valor)}
      </span>
    </div>
  );
}

function TarjetaRol({ rol }: { rol: Rol }) {
  const fondo = rol.contraste ? rolPorNombre(rol.contraste.sobre) : undefined;
  return (
    <article className="fnd__tarjeta">
      <div className="fnd__muestra-modos">
        {MODOS.map(({ tema, etiqueta }) => (
          <div key={tema} data-theme={tema} className="fnd__rol-color" style={{ backgroundImage: `linear-gradient(${v(rol.css)}, ${v(rol.css)})` }}>
            <span className="fnd__rol-modo etiqueta">{etiqueta}</span>
          </div>
        ))}
      </div>
      <h4 className="fnd__tarjeta-titulo cuerpo-fuerte">{sinColor(rol.nombre)}</h4>
      <Codigo>{rol.css}</Codigo>
      <p className="cuerpo-pequeno fnd__apoyo">
        → {sinColor(rol.alias)}{rol.opacidad != null && ` al ${rol.opacidad} %`} · {hexDeRol(rol, 'claro')} claro ·{' '}
        {hexDeRol(rol, 'oscuro')} oscuro
      </p>
      {rol.uso && <p className="cuerpo-pequeno">{rol.uso}</p>}
      {rol.contraste && fondo && (
        <div className="fnd__contraste">
          <p className="cuerpo-pequeno fnd__apoyo">
            Contraste sobre {sinColor(fondo.nombre)} · mínimo {ratio(rol.contraste.minimo)}
          </p>
          <div className="fnd__pares">
            {MODOS.map(({ modo, tema }) => (
              <ParContraste key={modo} rol={rol} modo={modo} tema={tema} />
            ))}
          </div>
          <p className="cuerpo-pequeno fnd__apoyo">Página de Fundamentos de Figma: {rol.contraste.figma}</p>
        </div>
      )}
    </article>
  );
}

export function Roles({ grupo }: { grupo: string }) {
  return (
    <Raiz>
      <div className="fnd__rejilla fnd__rejilla--roles">
        {roles.filter((r) => r.grupo === grupo).map((r) => (
          <TarjetaRol key={r.css} rol={r} />
        ))}
      </div>
    </Raiz>
  );
}

/** Roles de Semanticos que la página de Fundamentos de Figma no enseña. */
export function OtrosRoles() {
  const resto = roles.filter((r) => r.grupo === null);
  const familiasRol = [...new Set(resto.map((r) => sinColor(r.nombre).split('/')[0]))];
  return (
    <Raiz>
      {familiasRol.map((f) => (
        <section key={f} className="fnd__escala">
          <h3 className="fnd__subtitulo titulo-3">{f}</h3>
          <div className="fnd__rejilla fnd__rejilla--roles">
            {resto.filter((r) => sinColor(r.nombre) === f || sinColor(r.nombre).startsWith(`${f}/`)).map((r) => (
              <TarjetaRol key={r.css} rol={r} />
            ))}
          </div>
        </section>
      ))}
    </Raiz>
  );
}

/* ---------- Tipografía ---------- */

export function Familias() {
  return (
    <Raiz>
      <div className="fnd__rejilla fnd__rejilla--roles">
        {familias.map((f) => (
          <article key={f.css} className="fnd__tarjeta">
            <p className="fnd__familia" style={{ fontFamily: v(f.css) }}>
              Aa Bb Cc 123
            </p>
            <h4 className="fnd__tarjeta-titulo cuerpo-fuerte">{f.nombre}</h4>
            <p className="cuerpo-pequeno">{f.valor}</p>
            <Codigo>{f.css}</Codigo>
          </article>
        ))}
      </div>
    </Raiz>
  );
}

const pxDe = (css: string) => medidas.find((m) => m.css === css)?.px;

export function EstilosTexto({ ejemplo = 'Blanca es tranquila, cariñosa y convive con niños y gatos.' }: { ejemplo?: string }) {
  return (
    <Raiz>
      <div className="fnd__lista">
        {estilosTexto.map((e) => {
          const fam = familias.find((f) => f.css === e.familia);
          const tam = pxDe(e.tamano);
          const int = pxDe(e.interlineado);
          const peso = pxDe(e.peso);
          return (
            <article key={e.clase} className="fnd__fila">
              <div className="fnd__fila-datos">
                <h4 className="fnd__tarjeta-titulo cuerpo-fuerte">{e.nombre}</h4>
                <p className="cuerpo-pequeno fnd__apoyo">
                  {fam?.valor} {peso} · {tam}/{int} px{e.subrayado ? ' · subrayado' : ''}
                </p>
                <p className="cuerpo-pequeno">{e.uso}</p>
                <Codigo>.{e.clase}</Codigo>
              </div>
              <p className={`fnd__fila-ejemplo ${e.clase}`}>
                {e.nombre.startsWith('Título') ? 'Cada uno tiene una historia distinta' : ejemplo}
              </p>
            </article>
          );
        })}
      </div>
    </Raiz>
  );
}

/* ---------- Medidas ---------- */

export function TablaMedidas({ grupo }: { grupo: string }) {
  return (
    <Raiz>
      <table className="fnd__tabla cuerpo-pequeno">
        <thead>
          <tr>
            <th>Variable en Figma</th>
            <th>Token CSS</th>
            <th>Valor</th>
            <th>Figma</th>
          </tr>
        </thead>
        <tbody>
          {medidas.filter((m) => m.grupo === grupo).map((m) => (
            <tr key={m.css}>
              <td>{m.nombre}</td>
              <td><Codigo>{m.css}</Codigo></td>
              <td>{m.unidad === 'rem' ? aRem(m.px) : m.px}</td>
              <td>{m.unidad === 'rem' ? `${m.px} px` : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Raiz>
  );
}

export function EscalaEspacio() {
  return (
    <Raiz>
      <div className="fnd__lista">
        {medidas.filter((m) => m.grupo === 'Espacio').map((m) => (
          <div key={m.css} className="fnd__espacio">
            <span className="etiqueta fnd__espacio-nombre">{m.nombre}</span>
            <span className="cuerpo-pequeno fnd__apoyo fnd__espacio-valor">
              {aRem(m.px)} · {m.px} px
            </span>
            <span className="fnd__espacio-barra" style={{ width: v(m.css) }} />
          </div>
        ))}
      </div>
    </Raiz>
  );
}

export function Radios() {
  return (
    <Raiz>
      <div className="fnd__rejilla fnd__rejilla--roles">
        {medidas.filter((m) => m.grupo === 'Radio').map((m) => (
          <article key={m.css} className="fnd__tarjeta">
            <div className="fnd__radio" style={{ borderRadius: v(m.css) }} />
            <h4 className="fnd__tarjeta-titulo cuerpo-fuerte">{m.nombre}</h4>
            <p className="cuerpo-pequeno fnd__apoyo">{aRem(m.px)} · {m.px} px</p>
            {m.uso && <p className="cuerpo-pequeno">{m.uso}</p>}
            <Codigo>{m.css}</Codigo>
          </article>
        ))}
      </div>
    </Raiz>
  );
}

export function DemoFoco() {
  return (
    <Raiz>
      <div className="fnd__pares">
        {MODOS.map(({ tema, etiqueta }) => (
          <div key={tema} data-theme={tema} className="fnd__demo">
            <span className="etiqueta fnd__apoyo">{etiqueta}</span>
            <button type="button" className="fnd__boton boton">Conocer a Blanca</button>
          </div>
        ))}
      </div>
      <p className="cuerpo-pequeno fnd__apoyo">
        Pulsa Tab para llegar a los botones: el anillo solo aparece con el teclado.
      </p>
    </Raiz>
  );
}

export function ObjetivoMinimo() {
  const objetivo = medidas.find((m) => m.css === '--objetivo-minimo');
  const icono = medidas.find((m) => m.css === '--espacio-5');
  return (
    <Raiz>
      <div className="fnd__objetivo-demo">
        <div className="fnd__objetivo">
          <span className="fnd__objetivo-icono" />
        </div>
        <p className="cuerpo-pequeno">
          La zona pulsable (contorno discontinuo) mide <Codigo>--objetivo-minimo</Codigo>:{' '}
          {objetivo && `${aRem(objetivo.px)} · ${objetivo.px} px`}. El icono de dentro mide{' '}
          {icono && `${icono.px} px`}.
        </p>
      </div>
    </Raiz>
  );
}

export function Bordes() {
  return (
    <Raiz>
      <div className="fnd__rejilla fnd__rejilla--roles">
        {medidas.filter((m) => m.grupo === 'Borde').map((m) => (
          <article key={m.css} className="fnd__tarjeta">
            <div className="fnd__borde" style={{ borderWidth: v(m.css) }} />
            <h4 className="fnd__tarjeta-titulo cuerpo-fuerte">{m.nombre}</h4>
            <p className="cuerpo-pequeno fnd__apoyo">{aRem(m.px)} · {m.px} px</p>
            {m.uso && <p className="cuerpo-pequeno">{m.uso}</p>}
            <Codigo>{m.css}</Codigo>
          </article>
        ))}
      </div>
    </Raiz>
  );
}

/* ---------- Introducción ---------- */

export function Resumen() {
  const datos = [
    { titulo: 'Paleta', valor: primitivos.length, texto: 'colores, con valor claro y oscuro' },
    { titulo: 'Roles', valor: roles.length, texto: 'colores con significado' },
    { titulo: 'Medidas', valor: medidas.length, texto: 'espacios, radios, foco, bordes y tipo' },
    { titulo: 'Estilos de texto', valor: estilosTexto.length, texto: 'combinaciones de familia, tamaño y peso' },
  ];
  return (
    <Raiz>
      <div className="fnd__rejilla fnd__rejilla--roles">
        {datos.map((d) => (
          <article key={d.titulo} className="fnd__tarjeta">
            <p className="titulo-1 fnd__cifra">{d.valor}</p>
            <h4 className="fnd__tarjeta-titulo cuerpo-fuerte">{d.titulo}</h4>
            <p className="cuerpo-pequeno fnd__apoyo">{d.texto}</p>
          </article>
        ))}
      </div>
      <p className="cuerpo-pequeno fnd__apoyo">
        Sincronizado con <a href={figma.url}>{figma.archivo}</a> el {figma.sincronizado}.
      </p>
    </Raiz>
  );
}

export function Pendientes() {
  if (pendientesFigma.length === 0) {
    return (
      <Raiz>
        <p className="cuerpo-base fnd__apoyo">No hay ninguno: Figma y el código coinciden.</p>
      </Raiz>
    );
  }
  return (
    <Raiz>
      <ul className="fnd__pendientes">
        {pendientesFigma.map((p) => (
          <li key={p} className="cuerpo-base fnd__aviso">{p}</li>
        ))}
      </ul>
    </Raiz>
  );
}

/* ---------- Portada ---------- */

const SECCIONES = [
  {
    titulo: 'Fundamentos',
    texto: 'Color, tipografía, espacio y forma.',
    estado: 'En Storybook',
    enlace: '/?path=/docs/fundamentos-introducción--docs',
  },
  {
    titulo: 'Componentes',
    texto: '16 componentes con ficha de uso, accesibilidad y código.',
    estado: 'En Storybook',
    enlace: '/?path=/docs/componentes-aviso--especificación',
  },
  {
    titulo: 'Pantallas',
    texto: 'Galería, Detalle, Formulario en 3 pasos y Confirmación.',
    estado: 'En Figma · aún sin código',
  },
];

/** Portada de la documentación: refleja la página Portada de Figma. */
export function Portada() {
  const p = figma.portada;
  return (
    <Raiz>
      <header className="fnd__portada">
        <p className="etiqueta fnd__portada-marca">{p.marca}</p>
        <h1 className="titulo-1 fnd__portada-titulo">{p.titulo}</h1>
        <p className="cuerpo-base fnd__apoyo">{p.datos}</p>
      </header>
      <div className="fnd__rejilla fnd__rejilla--roles">
        {SECCIONES.map((s) => (
          <article key={s.titulo} className="fnd__tarjeta">
            <h2 className="titulo-3 fnd__tarjeta-titulo">
              {s.enlace ? (
                <a className="fnd__enlace" href={s.enlace} target="_top">{s.titulo}</a>
              ) : (
                s.titulo
              )}
            </h2>
            <p className="cuerpo-base">{s.texto}</p>
            <p className="etiqueta fnd__apoyo">{s.estado}</p>
          </article>
        ))}
      </div>
      <p className="cuerpo-pequeno fnd__apoyo fnd__portada-aviso">{p.aviso}</p>
      <p className="cuerpo-pequeno fnd__apoyo">
        Diseño en Figma: <a className="enlace fnd__enlace" href={figma.url}>{figma.archivo}</a>.
      </p>
    </Raiz>
  );
}
