// Bloques de la página de especificación de cada componente (Nombre.mdx).
// Siguen los cinco apartados de la Ficha del componente de Figma y pintan solo con tokens.
import { Canvas, Markdown, Subheading } from '@storybook/addon-docs/blocks';
import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CRITERIOS_WCAG, type ContratoAccesibilidad } from './accesibilidad';
import type { FichaComponente } from './contrato-ficha';
import './ficha.css';

function Raiz({ children }: { children: ReactNode }) {
  return <div className="sb-unstyled ficha">{children}</div>;
}

/* ---------- 1. Cabecera ---------- */

export function CabeceraFicha({
  nombre,
  descripcion,
  estado = 'Estable · 1.0',
  figma,
}: {
  /** Nombre de la componente en Figma: «Botón». */
  nombre: string;
  /** Una o dos frases: qué hace y cuándo usar otra componente. */
  descripcion: string;
  /** Madurez y versión, como el chip de la Ficha: «Estable · 1.0», «Borrador · 0.1». */
  estado?: string;
  /** Enlace a la página `↳ Nombre` de Figma. */
  figma: string;
}) {
  return (
    <Raiz>
      <header className="ficha__cabecera">
        <p className="etiqueta ficha__acento">Componente</p>
        <div className="ficha__titulo">
          <h1 className="titulo-1">{nombre}</h1>
          <span className="etiqueta ficha__estado">{estado}</span>
        </div>
        <p className="cuerpo-base ficha__apoyo">{descripcion}</p>
        <p className="cuerpo-pequeno ficha__nota">
          El diseño está en Figma, que es la fuente de verdad:{' '}
          <a className="ficha__enlace" href={figma}>
            página «↳ {nombre}»
          </a>
          .
        </p>
      </header>
    </Raiz>
  );
}

/* ---------- 2. Variantes ---------- */

/**
 * Pinta las variantes de la Ficha (Nombre.ficha.ts): el resumen y, por cada variante, su título,
 * su explicación y el lienzo de su historia. Una variante sin historia se pinta con `ejemplos[nombre]`.
 */
export function Variantes({
  variantes,
  historias,
  ejemplos = {},
}: {
  variantes: FichaComponente['variantes'];
  /** El módulo de historias: `import * as BotonStories from './Boton.stories'`. */
  historias: Record<string, unknown>;
  /** Ejemplos propios para las variantes sin historia, por nombre: `{ Abierto: <SelectorAbierto /> }`. */
  ejemplos?: Record<string, ReactNode>;
}) {
  return (
    <>
      <Markdown>{variantes.resumen}</Markdown>
      {variantes.lista.map((v) => (
        <Fragment key={v.nombre}>
          {!v.sinTitulo && <Subheading>{v.nombre}</Subheading>}
          {v.explicacion && <Markdown>{v.explicacion}</Markdown>}
          {v.historia ? <Canvas of={historias[v.historia] as never} /> : ejemplos[v.nombre]}
        </Fragment>
      ))}
    </>
  );
}

/* ---------- 3. Anatomía ---------- */

/** Lado de la parte por el que sale la línea guía hacia su número. */
export type LadoSenal = 'arriba' | 'abajo' | 'izquierda' | 'derecha';

export type ParteAnatomia = {
  nombre: string;
  explicacion: string;
  /** Selector CSS de la parte dentro del ejemplo («.boton-ds__icono»). Sin él, la parte no se señala. */
  selector?: string;
  /** Por dónde sale la línea guía. Si no se dice, se alterna: arriba, abajo, arriba… */
  lado?: LadoSenal;
};

type Senal = { numero: number; lado: LadoSenal; x: number; y: number };

const LADOS_ALTERNOS: LadoSenal[] = ['arriba', 'abajo'];

/** Punto del borde de la parte por el que sale la línea, relativo al ejemplo. */
function anclaje(parte: DOMRect, ejemplo: DOMRect, lado: LadoSenal) {
  const x = parte.left - ejemplo.left;
  const y = parte.top - ejemplo.top;
  if (lado === 'arriba') return { x: x + parte.width / 2, y };
  if (lado === 'abajo') return { x: x + parte.width / 2, y: y + parte.height };
  if (lado === 'izquierda') return { x, y: y + parte.height / 2 };
  return { x: x + parte.width, y: y + parte.height / 2 };
}

export function Anatomia({
  ejemplo,
  partes,
}: {
  /** Una instancia realista con todas las partes visibles. */
  ejemplo: ReactNode;
  /** Partes de izquierda a derecha y de dentro afuera, como en la Ficha. */
  partes: ParteAnatomia[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [senales, setSenales] = useState<Senal[]>([]);
  // Solo se vuelve a medir si cambian los selectores o los lados, no en cada render.
  const clave = JSON.stringify(partes.map((p) => [p.selector ?? null, p.lado ?? null]));

  useLayoutEffect(() => {
    const caja = ref.current;
    if (!caja) return;
    const medir = () => {
      const r = caja.getBoundingClientRect();
      const nuevas: Senal[] = [];
      (JSON.parse(clave) as [string | null, LadoSenal | null][]).forEach(([selector, ladoElegido], i) => {
        if (!selector) return;
        const el = caja.querySelector(selector);
        if (!el) return;
        const lado = ladoElegido ?? LADOS_ALTERNOS[i % 2];
        nuevas.push({ numero: i + 1, lado, ...anclaje(el.getBoundingClientRect(), r, lado) });
      });
      setSenales(nuevas);
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(caja);
    void document.fonts?.ready.then(medir);
    return () => observador.disconnect();
  }, [clave]);

  return (
    <Raiz>
      <div className="ficha__anatomia">
        <div className="ficha__lienzo">
          <div className="ficha__ejemplo" ref={ref}>
            {ejemplo}
            {senales.map((s) => (
              <span
                key={s.numero}
                className={`ficha__senal ficha__senal--${s.lado}`}
                aria-hidden="true"
                // tokens-permitido: posición medida en el DOM, no es una medida de diseño
                style={{ '--senal-x': `${s.x}px`, '--senal-y': `${s.y}px` } as CSSProperties}
              >
                <span className="ficha__senal-linea" />
                <span className="etiqueta ficha__numero ficha__senal-numero">{s.numero}</span>
              </span>
            ))}
          </div>
        </div>
        <ol className="ficha__leyenda">
          {partes.map((p, i) => (
            <li key={p.nombre} className="ficha__parte">
              <span className="etiqueta ficha__numero" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <p className="cuerpo-fuerte">{p.nombre}</p>
                <p className="cuerpo-pequeno ficha__apoyo">{p.explicacion}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Raiz>
  );
}

/* ---------- 4. Uso ---------- */

export function HazNoHagas({ haz, noHagas }: { haz: string[]; noHagas: string[] }) {
  return (
    <Raiz>
      <div className="ficha__uso">
        <section className="ficha__tarjeta-uso ficha__tarjeta-uso--haz" aria-labelledby="ficha-haz">
          <h3 id="ficha-haz" className="titulo-3">
            <span aria-hidden="true">✓ </span>Haz
          </h3>
          <ul className="cuerpo-base">
            {haz.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
        <section className="ficha__tarjeta-uso ficha__tarjeta-uso--no" aria-labelledby="ficha-no-hagas">
          <h3 id="ficha-no-hagas" className="titulo-3">
            <span aria-hidden="true">✕ </span>No hagas
          </h3>
          <ul className="cuerpo-base">
            {noHagas.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      </div>
    </Raiz>
  );
}

/* ---------- 5. Accesibilidad ---------- */

const URL_PRACTICAS = 'https://www.w3.org/WAI/ARIA/apg/practices/';

/** Pinta el contrato de accesibilidad: patrón APG, teclado, ARIA, lector de pantalla, WCAG, desviaciones y pruebas manuales. */
export function Accesibilidad({ contrato }: { contrato: ContratoAccesibilidad }) {
  const { patron, sinPatron, practicas, baseReactAria, interactiva, teclado, aria, lector, wcag, desviaciones, pruebasManuales } =
    contrato;
  return (
    <Raiz>
      <div className="ficha__guia">
        <section className="ficha__tarjeta" aria-labelledby="ficha-patron">
          <h3 id="ficha-patron" className="titulo-3">
            Patrón de la APG
          </h3>
          {patron ? (
            <p className="cuerpo-base">
              Sigue el patrón{' '}
              <a className="ficha__enlace" href={patron.url}>
                {patron.nombre}
              </a>{' '}
              de las WAI-ARIA Authoring Practices (consultado el {patron.consultado}).
            </p>
          ) : (
            <p className="cuerpo-base">Ningún patrón de la APG aplica. {sinPatron}</p>
          )}
          {practicas.length > 0 && (
            <p className="cuerpo-pequeno ficha__apoyo">
              Prácticas:{' '}
              {practicas.map((p, i) => (
                <span key={p}>
                  {i > 0 && ' · '}
                  <a className="ficha__enlace" href={`${URL_PRACTICAS}${p}/`}>
                    {p}
                  </a>
                </span>
              ))}
            </p>
          )}
          <p className="cuerpo-pequeno ficha__apoyo">
            {baseReactAria ? (
              <>
                Base:{' '}
                <a className="ficha__enlace" href={baseReactAria.url}>
                  {baseReactAria.componente}
                </a>{' '}
                de React Aria.
              </>
            ) : (
              'Base: HTML nativo, sin React Aria.'
            )}
          </p>
        </section>

        <section className="ficha__tarjeta" aria-labelledby="ficha-teclado">
          <h3 id="ficha-teclado" className="titulo-3">
            Teclado
          </h3>
          {interactiva ? (
            <table className="ficha__tabla cuerpo-base">
              <thead>
                <tr>
                  <th scope="col">Tecla</th>
                  <th scope="col">Qué hace</th>
                  <th scope="col">Historia que lo prueba</th>
                </tr>
              </thead>
              <tbody>
                {teclado.map((f) => (
                  <tr key={f.teclas}>
                    <td>
                      <kbd className="etiqueta ficha__tecla">{f.teclas}</kbd>
                    </td>
                    <td>{f.accion}</td>
                    <td>
                      <code className="ficha__codigo">{f.historia}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="cuerpo-base">No recibe foco: no es interactiva.</p>
          )}
        </section>

        <section className="ficha__tarjeta" aria-labelledby="ficha-aria">
          <h3 id="ficha-aria" className="titulo-3">
            Roles, estados y propiedades
          </h3>
          <table className="ficha__tabla cuerpo-base">
            <thead>
              <tr>
                <th scope="col">Elemento</th>
                <th scope="col">Atributo</th>
                <th scope="col">Nota</th>
              </tr>
            </thead>
            <tbody>
              {aria.map((f) => (
                <tr key={`${f.elemento}-${f.atributo}`}>
                  <td>{f.elemento}</td>
                  <td>
                    <code className="ficha__codigo">{f.atributo}</code>
                  </td>
                  <td>{f.nota}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="ficha__tarjeta" aria-labelledby="ficha-lector">
          <h3 id="ficha-lector" className="titulo-3">
            Lector de pantalla
          </h3>
          <p className="cuerpo-pequeno ficha__apoyo">
            Lo que anuncia el lector virtual de Guidepup, en inglés y con su orden. Cada fila la comprueba una historia; la
            transcripción completa está en la pestaña «Lector de pantalla» de cada historia.
          </p>
          <table className="ficha__tabla cuerpo-base">
            <thead>
              <tr>
                <th scope="col">Momento</th>
                <th scope="col">Anuncio</th>
                <th scope="col">Historia que lo prueba</th>
              </tr>
            </thead>
            <tbody>
              {lector.map((f) => (
                <tr key={`${f.historia}-${f.anuncio}`}>
                  <td>{f.momento}</td>
                  <td>
                    <code className="ficha__codigo">{f.anuncio}</code>
                  </td>
                  <td>
                    <code className="ficha__codigo">{f.historia}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="ficha__tarjeta" aria-labelledby="ficha-wcag">
          <h3 id="ficha-wcag" className="titulo-3">
            Criterios WCAG 2.2
          </h3>
          <ul className="cuerpo-base">
            {wcag.map((c) => (
              <li key={c}>
                {c} {CRITERIOS_WCAG[c] ?? ''}
              </li>
            ))}
          </ul>
        </section>

        {desviaciones.length > 0 && (
          <section className="ficha__tarjeta ficha__tarjeta--aviso" aria-labelledby="ficha-desviaciones">
            <h3 id="ficha-desviaciones" className="titulo-3">
              Diferencias con la APG
            </h3>
            <ul className="cuerpo-base">
              {desviaciones.map((d) => (
                <li key={d.que}>
                  <strong>{d.que}</strong> {d.motivo} <span className="ficha__apoyo">(Aprobada: {d.aprobada}.)</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="ficha__tarjeta" aria-labelledby="ficha-manuales">
          <h3 id="ficha-manuales" className="titulo-3">
            Pruebas manuales
          </h3>
          <p className="cuerpo-pequeno ficha__apoyo">
            El lector virtual no es VoiceOver ni NVDA. Esto se comprueba a mano, con lectores reales, antes de cada versión.
          </p>
          <ul className="cuerpo-base">
            {pruebasManuales.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>
      </div>
    </Raiz>
  );
}
