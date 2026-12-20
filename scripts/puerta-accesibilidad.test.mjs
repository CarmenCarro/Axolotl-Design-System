// Prueba de punta a punta: las reglas de accesibilidad paran de verdad una componente rota.
//
// Copia la plantilla del Botón de la skill crear-componente-storybook en varias carpetas
// temporales de src/componentes (_puerta-*), mete un fallo de accesibilidad real en cada una
// y pasa los tests de Storybook (axe + play) sobre todas a la vez. Comprueba que:
//
// - la copia sin cambios pasa;
// - cada copia rota falla exactamente en la historia y por el motivo esperados, también las que
//   solo ve el lector de pantalla (un anuncio que no es el del contrato).
//
// Tarda alrededor de un minuto, porque arranca Vitest con el navegador. Borra las copias al acabar.
// Uso: npm run test:puerta

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';

const RAIZ = path.resolve(import.meta.dirname, '..');
const PLANTILLA = path.join(RAIZ, '.claude', 'skills', 'crear-componente-storybook', 'plantillas', 'Boton');
const COMPONENTES = path.join(RAIZ, 'src', 'componentes');

/** Cada caso rompe una regla y dice dónde y cómo tiene que fallar. */
const CASOS = {
  bien: { cambios: {} },
  contraste: {
    descripcion: 'texto Secundario casi del color del fondo (WCAG 1.4.3)',
    cambios: {
      'Boton.css': [
        /(\.boton-ds--secundario \{[^}]*?)color: var\(--color-texto-neutra-acento\);/,
        '$1color: var(--color-fondos-neutro-sutil);',
      ],
    },
    a11y: { secundario: 'color-contrast', 'matriz-variantes': 'color-contrast', 'modo-oscuro': 'color-contrast' },
  },
  nombre: {
    descripcion: 'botón sin nombre accesible (WCAG 4.1.2)',
    cambios: {
      'Boton.stories.tsx': [
        "export const Principal = meta.story({ args: { variante: 'principal' } });",
        "export const Principal = meta.story({ args: { variante: 'principal', children: '' } });",
      ],
    },
    a11y: { principal: 'button-name' },
  },
  teclado: {
    descripcion: 'botón fuera del orden de tabulación (WCAG 2.1.1)',
    cambios: { 'Boton.tsx': ['<Button {...props}', '<Button {...props} excludeFromTabOrder'] },
    // El lector virtual tampoco llega con Tab: también fallan sus historias de foco.
    play: ['foco', 'teclado-mayus-tab', 'teclado-intro', 'teclado-espacio', 'lector-foco', 'lector-con-icono'],
  },
  'foco-oculto': {
    descripcion: 'anillo de foco quitado (WCAG 2.4.7)',
    cambios: {
      'Boton.css': ['outline: var(--foco-ancho) solid var(--color-bordes-foco);', 'outline: none;'],
    },
    play: ['foco'],
  },
  'foco-sin-hueco': {
    descripcion: 'anillo de foco con el hueco transparente, distinto del de Figma',
    cambios: {
      'Boton.css': ['  box-shadow: 0 0 0 var(--foco-separacion) var(--color-fondos-neutro-base);\n', ''],
    },
    play: ['foco'],
  },
  anuncio: {
    descripcion: 'botón que se anuncia como conmutador sin serlo (WCAG 4.1.2), que axe deja pasar',
    // aria-pressed es válido en un botón, así que axe no ve nada; el lector anuncia «not pressed».
    cambios: { 'Boton.tsx': ['<Button {...props}', '<Button {...props} aria-pressed={false}'] },
    play: ['lector-foco', 'lector-con-icono', 'lector-deshabilitado'],
  },
  'icono-visible': {
    descripcion: 'icono propio sin aria-hidden (WCAG 1.1.1), que ni axe ni el lector virtual ven',
    // Un svg sin nombre no lo anuncia Guidepup, pero VoiceOver o NVDA pueden decir «imagen».
    cambios: {
      'Boton.tsx': ['<span className="boton-ds__icono" aria-hidden="true">', '<span className="boton-ds__icono">'],
      'Boton.stories.tsx': [
        "args: { children: 'Enviar solicitud', iconoIzquierdo: <Icono nombre=\"heart\" />, iconoDerecho: <Icono nombre=\"chevron-right\" /> },",
        "args: { children: 'Enviar solicitud', iconoIzquierdo: <svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"10\" /></svg>, iconoDerecho: <Icono nombre=\"chevron-right\" /> },",
      ],
    },
    play: ['lector-con-icono'],
  },
  objetivo: {
    descripcion: 'botón más bajo que --objetivo-minimo (WCAG 2.5.8)',
    // Hay que quitar también el padding vertical: con él, el botón ya pasa de 44 px sin min-block-size.
    cambios: {
      'Boton.css': [
        'min-block-size: var(--objetivo-minimo);\n  /* 48 px de alto: el borde de 2 px va dentro del relleno (espacio/3 arriba y abajo, espacio/5 a los lados), como en Figma. */\n  padding-block: calc(var(--espacio-3) - var(--borde-ancho-fuerte));',
        'min-block-size: var(--espacio-6);\n  padding-block: 0;',
      ],
    },
    play: ['matriz-variantes'],
  },
};

const carpeta = (caso) => path.join(COMPONENTES, `_puerta-${caso}`);

function limpiar() {
  for (const caso of Object.keys(CASOS)) rmSync(carpeta(caso), { recursive: true, force: true });
}

let informe;

before(() => {
  limpiar();
  for (const [caso, { cambios }] of Object.entries(CASOS)) {
    cpSync(PLANTILLA, carpeta(caso), { recursive: true });
    for (const [archivo, [de, a]] of Object.entries(cambios)) {
      const ruta = path.join(carpeta(caso), archivo);
      const antes = readFileSync(ruta, 'utf8');
      const despues = antes.replace(de, a);
      assert.notEqual(despues, antes, `Caso ${caso}: el cambio en ${archivo} no ha modificado nada`);
      writeFileSync(ruta, despues);
    }
  }

  const r = spawnSync(
    'npx',
    ['storybook', 'tools', 'test', 'run', ...Object.keys(CASOS).map((c) => path.relative(RAIZ, carpeta(c))), '--json'],
    { cwd: RAIZ, encoding: 'utf8', timeout: 10 * 60 * 1000, maxBuffer: 64 * 1024 * 1024 },
  );
  const inicio = r.stdout.indexOf('{');
  assert.ok(inicio >= 0, `Storybook no ha devuelto JSON:\n${r.stdout}\n${r.stderr}`);
  informe = JSON.parse(r.stdout.slice(inicio)).result;
  // Hay copias rotas: la ejecución tiene que acabar en fallo.
  assert.equal(r.status, 1, 'Con componentes rotas, los tests de Storybook tendrían que fallar');
});

after(limpiar);
process.on('exit', limpiar);

/** Estados de las historias de un caso: { historia: { play, a11y, violaciones } }. */
function historias(caso) {
  const prefijo = `puerta-${caso}-boton--`;
  const res = {};
  const de = (id) => (res[id.split('--')[1]] ??= { play: null, a11y: null, violaciones: [] });
  for (const s of informe.componentTestStatuses) if (s.storyId.includes(prefijo)) de(s.storyId).play = s.value;
  for (const s of informe.a11yStatuses) if (s.storyId.includes(prefijo)) de(s.storyId).a11y = s.value;
  for (const [id, informes] of Object.entries(informe.a11yReports ?? {})) {
    if (!id.includes(prefijo)) continue;
    for (const i of informes) de(id).violaciones.push(...(i.violations ?? []).map((v) => v.id));
  }
  return res;
}

const BIEN = 'status-value:success';
const MAL = 'status-value:error';

describe('Puerta de accesibilidad en Storybook', () => {
  test('la plantilla sin cambios pasa axe y todos los play', () => {
    const h = historias('bien');
    assert.ok(Object.keys(h).length >= 10, `Faltan historias: ${Object.keys(h)}`);
    for (const [nombre, estado] of Object.entries(h)) {
      assert.equal(estado.play, BIEN, `${nombre}: play`);
      assert.equal(estado.a11y, BIEN, `${nombre}: axe (${estado.violaciones})`);
    }
  });

  for (const [caso, { descripcion, a11y = {}, play = [] }] of Object.entries(CASOS)) {
    if (caso === 'bien') continue;
    test(`para una componente con ${descripcion}`, () => {
      const h = historias(caso);
      for (const [historia, regla] of Object.entries(a11y)) {
        assert.equal(h[historia]?.a11y, MAL, `${historia}: axe tendría que fallar`);
        assert.ok(h[historia].violaciones.includes(regla), `${historia}: falta la violación ${regla} (${h[historia].violaciones})`);
      }
      for (const historia of play) {
        assert.equal(h[historia]?.play, MAL, `${historia}: el play tendría que fallar`);
      }
      // Lo demás sigue en verde: el fallo se detecta donde toca, no por casualidad.
      for (const [historia, estado] of Object.entries(h)) {
        // Si falla el play, Storybook no llega a pasar axe en esa historia.
        if (!(historia in a11y) && !play.includes(historia)) assert.equal(estado.a11y, BIEN, `${historia}: axe no tendría que fallar (${estado.violaciones})`);
        if (!play.includes(historia)) assert.equal(estado.play, BIEN, `${historia}: el play no tendría que fallar`);
      }
    });
  }
});
