// Pruebas de las reglas de la puerta de accesibilidad (scripts/verificar-accesibilidad.mjs).
//
// Parten de la plantilla del Botón de la skill crear-componente-storybook, que tiene que pasar.
// Cada prueba rompe una sola regla en una copia y comprueba que el verificador la detecta
// con un mensaje claro. Así se demuestra que ninguna regla deja pasar un fallo en silencio.
//
// Uso: npm run test:reglas

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, describe, test } from 'node:test';

const RAIZ = path.resolve(import.meta.dirname, '..');
const VERIFICADOR = path.join(RAIZ, 'scripts', 'verificar-accesibilidad.mjs');
const PLANTILLA = path.join(RAIZ, '.claude', 'skills', 'crear-componente-storybook', 'plantillas', 'Boton');

const temporales = [];
after(() => {
  for (const dir of temporales) rmSync(dir, { recursive: true, force: true });
});

/**
 * Copia la plantilla, aplica los cambios y devuelve la carpeta de la componente.
 * Con `enComponentes`, la copia va a src/componentes/_reglas-* para que se apliquen
 * las reglas que solo valen ahí (como la opacidad en Stylelint).
 */
function copia(cambios = {}, { enComponentes = false } = {}) {
  const base = enComponentes
    ? mkdtempSync(path.join(RAIZ, 'src', 'componentes', '_reglas-'))
    : mkdtempSync(path.join(tmpdir(), 'axolotl-a11y-'));
  temporales.push(base);
  const dir = path.join(base, 'Boton');
  cpSync(PLANTILLA, dir, { recursive: true });
  for (const [archivo, cambio] of Object.entries(cambios)) {
    const ruta = path.join(dir, archivo);
    if (cambio === null) {
      unlinkSync(ruta);
      continue;
    }
    const antes = readFileSync(ruta, 'utf8');
    const despues = typeof cambio === 'function' ? cambio(antes) : cambio;
    // Si la sustitución no cambia nada, la prueba no probaría nada: falla aquí.
    assert.notEqual(despues, antes, `El cambio en ${archivo} no ha modificado el archivo`);
    writeFileSync(ruta, despues);
  }
  return dir;
}

/** Sustituye un texto que tiene que existir. */
const sustituye = (de, a) => (texto) => {
  assert.ok(texto.includes(de), `No se encuentra «${de}»`);
  return texto.replace(de, a);
};

function verifica(dir) {
  const r = spawnSync(process.execPath, [VERIFICADOR, dir], { encoding: 'utf8' });
  return { codigo: r.status, salida: r.stdout + r.stderr };
}

/** La copia tiene que fallar y el mensaje tiene que nombrar el problema. */
function fallaCon(cambios, mensaje, opciones) {
  const { codigo, salida } = verifica(copia(cambios, opciones));
  assert.equal(codigo, 1, `Debería fallar y ha salido con ${codigo}:\n${salida}`);
  assert.match(salida, mensaje);
}

const CONTRATO = 'Boton.accesibilidad.ts';
const HISTORIAS = 'Boton.stories.tsx';
const MDX = 'Boton.mdx';
const CSS = 'Boton.css';
const FICHA = 'Boton.ficha.ts';

describe('La plantilla de referencia', () => {
  test('pasa todas las reglas', () => {
    const { codigo, salida } = verifica(copia());
    assert.equal(codigo, 0, salida);
    assert.match(salida, /✓/);
  });

  test('una componente no interactiva y sin patrón APG pasa si lo justifica', () => {
    const dir = copia({
      [CONTRATO]: (t) =>
        t
          .replace(/patron: \{[\s\S]*?\},\n  practicas/, "patron: null,\n  sinPatron: 'Es una etiqueta: no recibe foco.',\n  practicas")
          .replace(/teclado: \[[\s\S]*?\],\n  aria/, 'teclado: [],\n  aria')
          .replace('interactiva: true', 'interactiva: false')
          .replace("practicas: ['names-and-descriptions']", "practicas: ['structural-roles']"),
    });
    const { codigo, salida } = verifica(dir);
    assert.equal(codigo, 0, salida);
  });

  test('los comentarios del CSS no cuentan como valores en crudo', () => {
    const dir = copia({ [CSS]: (t) => `/* Antes era #7B1FA2 y 12px */\n${t}` });
    const { codigo, salida } = verifica(dir);
    assert.equal(codigo, 0, salida);
  });
});

describe('Archivos de la componente', () => {
  for (const ext of ['.tsx', '.css', '.stories.tsx', '.mdx', '.accesibilidad.ts', '.ficha.ts']) {
    test(`falla si falta Boton${ext}`, () => {
      fallaCon({ [`Boton${ext}`]: null }, new RegExp(`Falta Boton${ext.replace('.', '\\.')}`));
    });
  }
});

describe('Contrato: patrón APG', () => {
  test('falla si el patrón no enlaza a la APG', () => {
    fallaCon(
      { [CONTRATO]: sustituye('https://www.w3.org/WAI/ARIA/apg/patterns/button/', 'https://ejemplo.com/button/') },
      /no enlaza a la APG/,
    );
  });

  test('falla si no dice cuándo se consultó la APG', () => {
    fallaCon({ [CONTRATO]: sustituye("consultado: '2026-12-12'", "consultado: 'hoy'") }, /se consultó la APG/);
  });

  test('falla si no hay patrón y no se justifica', () => {
    fallaCon(
      { [CONTRATO]: (t) => t.replace(/patron: \{[\s\S]*?\},\n  practicas/, 'patron: null,\n  practicas') },
      /hace falta `sinPatron`/,
    );
  });

  test('falla si no hay patrón ni prácticas', () => {
    fallaCon(
      {
        [CONTRATO]: (t) =>
          t
            .replace(/patron: \{[\s\S]*?\},\n  practicas/, "patron: null,\n  sinPatron: 'Motivo.',\n  practicas")
            .replace("practicas: ['names-and-descriptions']", 'practicas: []'),
      },
      /al menos una práctica/,
    );
  });

  test('falla con una práctica de la APG que no existe', () => {
    fallaCon({ [CONTRATO]: sustituye("'names-and-descriptions'", "'nombres-bonitos'") }, /Práctica de la APG desconocida/);
  });
});

describe('Contrato: teclado, ARIA y WCAG', () => {
  test('falla si es interactiva y no tiene teclado', () => {
    fallaCon(
      { [CONTRATO]: (t) => t.replace(/teclado: \[[\s\S]*?\],\n  aria/, 'teclado: [],\n  aria') },
      /no tiene filas de teclado/,
    );
  });

  test('falla si no dice si es interactiva', () => {
    fallaCon({ [CONTRATO]: sustituye('interactiva: true,', '') }, /Falta `interactiva`/);
  });

  test('falla si no tiene roles, estados ni propiedades', () => {
    fallaCon(
      { [CONTRATO]: (t) => t.replace(/aria: \[[\s\S]*?\],\n  wcag/, 'aria: [],\n  wcag') },
      /no tiene roles, estados ni propiedades/,
    );
  });

  test('falla si no cita criterios WCAG', () => {
    fallaCon({ [CONTRATO]: (t) => t.replace(/wcag: \[[^\]]*\]/, 'wcag: []') }, /no cita criterios WCAG/);
  });

  test('falla con un criterio WCAG mal escrito', () => {
    fallaCon({ [CONTRATO]: sustituye("'2.1.1'", "'2.1'") }, /Criterio WCAG mal escrito: 2\.1/);
  });

  test('falla con una desviación sin aprobar', () => {
    fallaCon(
      {
        [CONTRATO]: sustituye(
          'desviaciones: []',
          "desviaciones: [{ que: 'Sin Intro', motivo: 'React Aria no lo hace.', aprobada: '' }]",
        ),
      },
      /Desviación sin motivo o sin aprobación: Sin Intro/,
    );
  });

  test('falla si no hay pruebas manuales', () => {
    fallaCon(
      { [CONTRATO]: (t) => t.replace(/pruebasManuales: \[[\s\S]*?\],\n\}/, 'pruebasManuales: [],\n}') },
      /pruebas manuales/,
    );
  });
});

describe('Historias: cada tecla se prueba', () => {
  test('falla si es interactiva y el contrato no tiene la fila Mayús+Tab', () => {
    fallaCon(
      { [CONTRATO]: (t) => t.replace(/\n    \{ teclas: 'Mayús\+Tab'[^\n]*\n/, '\n') },
      /no tiene la fila «Mayús\+Tab»/,
    );
  });

  test('falla si la historia de Mayús+Tab no pulsa Mayús+Tab', () => {
    fallaCon(
      { [HISTORIAS]: sustituye('await userEvent.tab({ shift: true });', 'await userEvent.tab();') },
      /Teclado «Mayús\+Tab»: TecladoMayusTab no pulsa Mayús\+Tab/,
    );
  });

  test('falla si una tecla apunta a una historia que no existe', () => {
    fallaCon(
      { [CONTRATO]: sustituye("historia: 'TecladoEspacio'", "historia: 'TecladoInventado'") },
      /Teclado «Espacio»: no existe la historia TecladoInventado/,
    );
  });

  test('falla si la historia de una tecla no tiene play', () => {
    fallaCon(
      {
        [HISTORIAS]: (t) =>
          t.replace(
            /export const TecladoEspacio = meta\.story\(\{[\s\S]*?\n\}\);/,
            "export const TecladoEspacio = meta.story({ name: 'Teclado: Espacio' });",
          ),
      },
      /la historia TecladoEspacio no tiene play/,
    );
  });

  test('falla si la historia de una tecla no pulsa ninguna tecla', () => {
    fallaCon(
      {
        [HISTORIAS]: (t) =>
          t.replace(
            /export const TecladoEspacio = meta\.story\(\{[\s\S]*?\n\}\);/,
            `export const TecladoEspacio = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeVisible();
  },
});`,
          ),
      },
      /TecladoEspacio no pulsa ninguna tecla/,
    );
  });

  test('falla si ninguna historia comprueba el anillo de foco', () => {
    fallaCon(
      {
        [HISTORIAS]: (t) =>
          t.replace('    await expectAnilloDeFoco(boton);\n', '').replace('expectAnilloDeFoco, ', ''),
      },
      /ninguna historia comprueba el anillo de foco/,
    );
  });

  test('falla si ninguna historia comprueba el objetivo mínimo', () => {
    fallaCon(
      {
        [HISTORIAS]: (t) =>
          t
            .replace("    await expectObjetivoMinimo(canvas.getAllByRole('button'));\n", '')
            .replace(', expectObjetivoMinimo', ''),
      },
      /ninguna historia comprueba el objetivo mínimo/,
    );
  });

  test('pasa sin comprobar el objetivo mínimo si una desviación aprobada lo exime', () => {
    const dir = copia({
      [HISTORIAS]: (t) =>
        t
          .replace("    await expectObjetivoMinimo(canvas.getAllByRole('button'));\n", '')
          .replace(', expectObjetivoMinimo', ''),
      [CONTRATO]: sustituye(
        'desviaciones: []',
        "desviaciones: [{ que: 'Mide 32 px', motivo: 'Va en línea (2.5.8).', aprobada: 'Carmen, 2026-12-13', exime: 'objetivo-minimo' }]",
      ),
    });
    const { codigo, salida } = verifica(dir);
    assert.equal(codigo, 0, salida);
  });

  test('falla si la desviación que exime del objetivo mínimo no está aprobada', () => {
    fallaCon(
      {
        [HISTORIAS]: (t) =>
          t
            .replace("    await expectObjetivoMinimo(canvas.getAllByRole('button'));\n", '')
            .replace(', expectObjetivoMinimo', ''),
        [CONTRATO]: sustituye(
          'desviaciones: []',
          "desviaciones: [{ que: 'Mide 32 px', motivo: 'Va en línea (2.5.8).', aprobada: '', exime: 'objetivo-minimo' }]",
        ),
      },
      /ninguna historia comprueba el objetivo mínimo/,
    );
  });

  test("falla si axe no está en 'error'", () => {
    fallaCon({ [HISTORIAS]: sustituye("a11y: { test: 'error' }", "a11y: { test: 'todo' }") }, /a11y\.test = 'error'/);
  });

  test('falla si no hay historia en modo oscuro', () => {
    fallaCon({ [HISTORIAS]: sustituye("theme: 'oscuro'", "theme: 'claro'") }, /falta una historia en modo oscuro/);
  });
});

describe('Documentación', () => {
  test('falla si el MDX no está unido a las historias', () => {
    fallaCon({ [MDX]: sustituye('<Meta of={BotonStories}', '<Meta title="Botón"') }, /falta <Meta of=/);
  });

  test('falla si el MDX no pinta la Ficha', () => {
    fallaCon(
      { [MDX]: sustituye('<Variantes\n  variantes={ficha.variantes}\n  historias={BotonStories}\n/>', 'Variantes escritas a mano.') },
      /no pinta la Ficha/,
    );
  });

  test('falla si una variante de la Ficha apunta a una historia que no existe', () => {
    fallaCon({ [FICHA]: sustituye("historia: 'Neutro'", "historia: 'NoExiste'") }, /la variante «Neutro» apunta a la historia NoExiste/);
  });

  test("falla si el ejemplo de la Ficha no importa de '@axolotl-ds/react'", () => {
    fallaCon({ [FICHA]: sustituye("from '@axolotl-ds/react'", "from './componentes'") }, /el ejemplo tiene que importar de '@axolotl-ds\/react'/);
  });

  test('falla si la Ficha no tiene «No hagas»', () => {
    fallaCon({ [FICHA]: (t) => t.replace(/noHagas: \[[\s\S]*?\],/, 'noHagas: [],') }, /falta «Haz» o «No hagas»/);
  });

  test('falla si el MDX no pinta el contrato', () => {
    fallaCon(
      { [MDX]: sustituye('<Accesibilidad contrato={accesibilidad} />', 'Tabla de teclado escrita a mano.') },
      /no pinta el contrato/,
    );
  });
});

describe('CSS: solo tokens', () => {
  // Los mensajes salen de scripts/verificar-tokens.mjs (Stylelint).
  const casos = [
    ['un color hex', 'color: #7B1FA2;', /Color hex escrito a mano/],
    ['una función de color', 'color: rgb(123, 31, 162);', /Función de color escrita a mano \(rgb\)/],
    ['una medida en px', 'padding: 12px;', /Medida escrita a mano \(px\)/],
    ['una medida en rem', 'gap: 0.5rem;', /Medida escrita a mano \(rem\)/],
  ];
  for (const [nombre, declaracion, mensaje] of casos) {
    test(`falla con ${nombre}`, () => {
      fallaCon({ [CSS]: (t) => `${t}\n.boton-ds--extra {\n  ${declaracion}\n}\n` }, mensaje);
    });
  }

  test('falla con opacidad para el estado Deshabilitado (en src/componentes)', () => {
    fallaCon(
      { [CSS]: (t) => `${t}\n.boton-ds--extra {\n  opacity: 0.5;\n}\n` },
      /Opacidad en una componente/,
      { enComponentes: true },
    );
  });
});

describe('Lector de pantalla: cada anuncio se prueba', () => {
  test('falla si el contrato no dice qué anuncia el lector', () => {
    fallaCon(
      { [CONTRATO]: (t) => t.replace(/lector: \[[\s\S]*?\n {2}\],\n {2}wcag/, 'lector: [],\n  wcag') },
      /no dice qué anuncia el lector de pantalla/,
    );
  });

  test('falla si una fila apunta a una historia que no existe', () => {
    fallaCon(
      { [CONTRATO]: sustituye("historia: 'LectorFoco'", "historia: 'LectorInventado'") },
      /Lector «Llega con Tab: oye que es un botón y su nombre\.»: no existe la historia LectorInventado/,
    );
  });

  test('falla si la historia no arranca el lector', () => {
    fallaCon(
      { [HISTORIAS]: sustituye('    const lector = await iniciarLector();\n    await lector.paso', '    const lector = { paso: async () => {}, expectAnuncio: async () => {} };\n    await lector.paso') },
      /LectorFoco no arranca el lector/,
    );
  });

  test('falla si la historia comprueba otro anuncio que el del contrato', () => {
    fallaCon(
      { [HISTORIAS]: sustituye("expectAnuncio('button, Enviar solicitud')", "expectAnuncio('button, Enviar')") },
      /LectorFoco no comprueba el anuncio «button, Enviar solicitud»/,
    );
  });

  test('falla si cambia el anuncio del contrato y no la historia', () => {
    fallaCon(
      { [CONTRATO]: sustituye("anuncio: 'button, Enviar solicitud', historia: 'LectorConIcono'", "anuncio: 'button, Conocer a Blanca', historia: 'LectorConIcono'") },
      /LectorConIcono no comprueba el anuncio «button, Conocer a Blanca»/,
    );
  });
});

describe('Historias: lo decorativo no se oye', () => {
  test('falla si tiene iconos y ninguna historia usa lector.expectSinAnuncio', () => {
    fallaCon({ [HISTORIAS]: sustituye("    await lector.expectSinAnuncio('img');\n", '') }, /ninguna historia comprueba que no se oyen/);
  });

  test('falla si tiene iconos y ninguna historia usa expectDecorativos', () => {
    fallaCon({ [HISTORIAS]: (texto) => texto.replaceAll('    await expectDecorativos(canvasElement);\n', '') }, /ninguna historia comprueba que están ocultos/);
  });

  test('una componente sin iconos no las necesita', () => {
    const dir = copia({
      'Boton.tsx': (t) => t.replace(/\s*\{iconoIzquierdo && \([\s\S]*?\)\}/, '').replace(/\s*\{iconoDerecho && \([\s\S]*?\)\}/, '').replaceAll('aria-hidden', 'data-x'),
      [HISTORIAS]: (t) =>
        t.replace("    await lector.expectSinAnuncio('img');\n", '').replace('    await expectDecorativos(canvasElement);\n', ''),
    });
    const { codigo, salida } = verifica(dir);
    assert.equal(codigo, 0, salida);
  });
});
