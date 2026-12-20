import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { expectAnilloDeFoco, expectDecorativos, expectObjetivoMinimo } from '../_pruebas/accesibilidad';
import { iniciarLector } from '../_pruebas/lector';
import { Boton } from '../Boton';
import { GrupoRadio, Radio } from './GrupoRadio';

// Los textos de los ejemplos de la página ↳ Opción de Figma.
const MOTIVOS = [
  { value: 'compania', texto: 'Compañía y afecto: busco un compañero de vida.' },
  { value: 'proteccion', texto: 'Protección y seguridad para el hogar o el negocio.' },
  { value: 'familia', texto: 'Integrar un nuevo miembro a la familia y enseñar responsabilidad.' },
  { value: 'rescate', texto: 'Dar una segunda oportunidad a un animal rescatado.' },
  { value: 'otro', texto: 'Otro motivo.' },
];

const VIVIENDAS = [
  { value: 'casa-exterior', texto: 'Casa con espacio exterior propio.' },
  { value: 'casa', texto: 'Casa sin espacio exterior propio.' },
  { value: 'departamento-exterior', texto: 'Departamento con balcón, terraza o espacio exterior.' },
  { value: 'departamento', texto: 'Departamento sin espacio exterior.' },
  { value: 'otra', texto: 'Otro tipo de vivienda.' },
];

const PREGUNTA = '1. ¿Cuál es el motivo principal para adoptar?';
const AYUDA = 'Elige solo una opción.';
const ERROR = 'Elige el motivo principal para adoptar.';

const meta = preview.meta({
  component: GrupoRadio,
  // Cualquier violación de axe hace fallar el test, en claro y en oscuro.
  parameters: { a11y: { test: 'error' } },
  args: {
    etiqueta: PREGUNTA,
    ayuda: AYUDA,
    onChange: fn(),
    children: MOTIVOS.map((m) => (
      <Radio key={m.value} value={m.value}>
        {m.texto}
      </Radio>
    )),
  },
});

const radio = (canvas: { getByRole: (r: string, o: object) => HTMLElement }, i: number) =>
  canvas.getByRole('radio', { name: MOTIVOS[i].texto });

/* ---------- Variantes de Figma: Marcado No y Sí, y Deshabilitado ---------- */

export const Normal = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radiogroup', { name: PREGUNTA })).toBeInTheDocument();
    for (const i of [0, 1, 2, 3, 4]) await expect(radio(canvas, i)).not.toBeChecked();
  },
});

export const Marcado = meta.story({
  args: { defaultValue: 'compania' },
  play: async ({ canvas }) => {
    await expect(radio(canvas, 0)).toBeChecked();
  },
});

export const Deshabilitado = meta.story({
  args: { defaultValue: 'compania', isDisabled: true },
  play: async ({ canvas }) => {
    for (const i of [0, 1, 2, 3, 4]) await expect(radio(canvas, i)).toBeDisabled();
  },
});

export const ErrorGrupo = meta.story({
  name: 'Error',
  args: { error: ERROR },
  // El error se une al grupo (aria-describedby), tras la ayuda, y lo marca como no válido.
  play: async ({ canvas }) => {
    const grupo = canvas.getByRole('radiogroup', { name: PREGUNTA });
    await expect(grupo).toHaveAttribute('aria-invalid', 'true');
    await expect(grupo).toHaveAccessibleDescription(`${AYUDA} ${ERROR}`);
  },
});

/* ---------- Los dos ejemplos de la página de Figma ---------- */

export const EjemploError = meta.story({
  name: 'Ejemplo: pregunta con error',
  render: () => <PreguntaError />,
});

export const EjemploRespondida = meta.story({
  name: 'Ejemplo: pregunta respondida',
  render: () => <PreguntaRespondida />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: VIVIENDAS[2].texto })).toBeChecked();
  },
});

/* ---------- Teclado: una historia por fila del contrato ---------- */

export const Foco = meta.story({
  args: { defaultValue: 'compania' },
  // Anillo en el control del radio con foco (WCAG 2.4.7).
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.tab();
    await expect(radio(canvas, 0)).toHaveFocus();
    await expectAnilloDeFoco(canvasElement.querySelector('.radio-ds[data-focus-visible] .radio-ds__control') as Element, radio(canvas, 0));
  },
});

export const TecladoTab = meta.story({
  name: 'Teclado: Tab',
  args: { defaultValue: 'familia' },
  // Tabindex itinerante: Tab entra una vez, por el radio marcado, y otra vez Tab sale del grupo.
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'start', gap: 'var(--espacio-4)' }}>
      <GrupoRadio {...args} />
      <Boton variante="neutro">Continuar</Boton>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(radio(canvas, 2)).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Continuar' })).toHaveFocus();
  },
});

export const TecladoMayusTab = meta.story({
  name: 'Teclado: Mayús+Tab',
  args: { defaultValue: 'familia' },
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'start', gap: 'var(--espacio-4)' }}>
      <GrupoRadio {...args} />
      <Boton variante="neutro">Continuar</Boton>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Continuar' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(radio(canvas, 2)).toHaveFocus();
  },
});

export const TecladoFlechaAbajo = meta.story({
  name: 'Teclado: Flecha abajo',
  args: { defaultValue: 'rescate' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await expect(radio(canvas, 4)).toHaveFocus();
    await expect(radio(canvas, 4)).toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith('otro');
    // Desde el último, vuelve al primero. Flecha derecha hace lo mismo.
    await userEvent.keyboard('{ArrowRight}');
    await expect(radio(canvas, 0)).toBeChecked();
  },
});

export const TecladoFlechaArriba = meta.story({
  name: 'Teclado: Flecha arriba',
  args: { defaultValue: 'proteccion' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    await expect(radio(canvas, 0)).toHaveFocus();
    await expect(radio(canvas, 0)).toBeChecked();
    // Desde el primero, va al último. Flecha izquierda hace lo mismo.
    await userEvent.keyboard('{ArrowLeft}');
    await expect(radio(canvas, 4)).toBeChecked();
  },
});

export const TecladoEspacio = meta.story({
  name: 'Teclado: Espacio',
  // Sin nada marcado, Tab entra por el primero sin marcarlo; Espacio lo marca.
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(radio(canvas, 0)).toHaveFocus();
    await expect(radio(canvas, 0)).not.toBeChecked();
    await userEvent.keyboard(' ');
    await expect(radio(canvas, 0)).toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith('compania');
    // Un radio marcado no se desmarca.
    await userEvent.keyboard(' ');
    await expect(radio(canvas, 0)).toBeChecked();
  },
});

/* ---------- Lector de pantalla: una comprobación por fila `lector` del contrato ---------- */

export const LectorFoco = meta.story({
  name: 'Lector: foco',
  args: { defaultValue: 'compania' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('radio, Compañía y afecto: busco un compañero de vida., Elige solo una opción., checked, position 1, set size 5');
  },
});

export const LectorFlechas = meta.story({
  name: 'Lector: flechas',
  args: { defaultValue: 'compania' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Flecha abajo', () => userEvent.keyboard('{ArrowDown}'));
    await lector.expectAnuncio('radio, Protección y seguridad para el hogar o el negocio., Elige solo una opción., not checked, position 2, set size 5');
  },
});

export const LectorError = meta.story({
  name: 'Lector: error',
  args: { error: ERROR },
  play: async ({ canvasElement, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.expectAnuncio('radio, Compañía y afecto: busco un compañero de vida., Elige el motivo principal para adoptar. Elige solo una opción., not checked, position 1, set size 5');
    // El icono del error no se oye: ni como imagen en el lector ni fuera de un aria-hidden.
    await lector.expectSinAnuncio('img');
    await expectDecorativos(canvasElement);
  },
});

/* ---------- Revisión visual: la Matriz de la Ficha, en claro y en oscuro ---------- */

/** Ejemplo 1 de Figma: pregunta sin responder, con error. */
function PreguntaError() {
  return (
    <GrupoRadio etiqueta={PREGUNTA} ayuda={AYUDA} error={ERROR}>
      {MOTIVOS.map((m) => (
        <Radio key={m.value} value={m.value}>
          {m.texto}
        </Radio>
      ))}
    </GrupoRadio>
  );
}

/** Ejemplo 2 de Figma: pregunta respondida. */
function PreguntaRespondida({ isDisabled = false }: { isDisabled?: boolean }) {
  return (
    <GrupoRadio etiqueta="2. ¿En qué tipo de vivienda viviría Cejitas?" ayuda={AYUDA} defaultValue="departamento-exterior" isDisabled={isDisabled}>
      {VIVIENDAS.map((v) => (
        <Radio key={v.value} value={v.value}>
          {v.texto}
        </Radio>
      ))}
    </GrupoRadio>
  );
}

function Matriz() {
  return (
    <div style={{ display: 'grid', gap: 'var(--espacio-6)' }}>
      <PreguntaError />
      <PreguntaRespondida />
      <PreguntaRespondida isDisabled />
    </div>
  );
}

export const MatrizVariantes = meta.story({
  name: 'Matriz',
  render: () => <Matriz />,
  // WCAG 2.5.8: cada fila (control y texto) mide al menos --objetivo-minimo.
  play: async ({ canvasElement }) => {
    await expectObjetivoMinimo([...canvasElement.querySelectorAll('.radio-ds')]);
  },
});

export const ModoOscuro = meta.story({
  name: 'Modo oscuro',
  globals: { theme: 'oscuro' },
  // Fuera del menú lateral: el modo se cambia en la barra superior. Sigue en la página
  // de documentación y en los tests, que pasan axe en oscuro.
  tags: ['!dev'],
  render: () => <Matriz />,
});
