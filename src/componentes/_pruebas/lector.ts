// Pruebas con lector de pantalla para los `play` de las historias.
//
// Usa el lector virtual de Guidepup (@guidepup/virtual-screen-reader): calcula, desde el DOM del
// navegador, lo que anunciaría un lector (rol, nombre, estado, descripción, regiones vivas) al moverse
// el foco o el cursor de lectura. No es VoiceOver ni NVDA: sus frases van en inglés y con su propio
// orden. Por eso las pruebas manuales del contrato siguen haciendo falta.
//
// Cada paso (una tecla o un movimiento del cursor de lectura) queda en una transcripción que se envía
// a la pestaña «Lector de pantalla» de Storybook (.storybook/lector/).
import { Virtual } from '@guidepup/virtual-screen-reader';
import { addons } from 'storybook/preview-api';
import { expect } from 'storybook/test';

/** Evento del canal de Storybook con la transcripción de la historia. Lo escucha el panel. */
export const EVENTO_LECTOR = 'axolotl/lector/transcripcion';

export type Comprobacion = { esperado: string; cumple: boolean };

export type Paso = {
  /** Qué hizo la persona: «Tab», «Intro», «Leer siguiente». */
  accion: string;
  /** Lo que anunció el lector después, en orden. */
  frases: string[];
  /** Lo que la historia esperaba oír en este paso. */
  comprobaciones: Comprobacion[];
};

/**
 * - `play`: el `play` de la historia está usando el lector.
 * - `escucha`: el `play` terminó y el lector sigue escuchando lo que hagas en el lienzo.
 * - `parado`: la historia no usa el lector, o ya se paró.
 */
export type EstadoLector = 'play' | 'escucha' | 'parado';

export type Transcripcion = { storyId: string; pasos: Paso[]; estado: EstadoLector };

/** Nombre de cada tecla como en el contrato y en la Ficha de Figma. */
const NOMBRES_TECLA: Record<string, string> = {
  Enter: 'Intro',
  ' ': 'Espacio',
  Escape: 'Esc',
  ArrowDown: 'Flecha abajo',
  ArrowUp: 'Flecha arriba',
  ArrowLeft: 'Flecha izquierda',
  ArrowRight: 'Flecha derecha',
  Home: 'Inicio',
  End: 'Fin',
  PageUp: 'RePág',
  PageDown: 'AvPág',
  Backspace: 'Retroceso',
  Delete: 'Suprimir',
};

function nombreTecla(e: KeyboardEvent) {
  const base = NOMBRES_TECLA[e.key] ?? e.key;
  return e.shiftKey && e.key !== 'Shift' ? `Mayús + ${base}` : base;
}

/**
 * El lector virtual vigila el DOM con un MutationObserver para anunciar las regiones vivas. Cuando
 * React Aria quita un popover, a veces llegan cambios de nodos que ya no están en la página y la
 * librería falla al calcular su nombre. Este observador descarta esos cambios: un nodo fuera de la
 * página no se anuncia.
 */
class ObservadorSoloConectados extends MutationObserver {
  constructor(callback: MutationCallback) {
    super((cambios, observador) => {
      const conectados = cambios.filter((c) => c.target.isConnected);
      if (conectados.length) callback(conectados, observador);
    });
  }
}

let historiaActual = '';
let activo: Lector | null = null;

function publicar(t: Transcripcion) {
  try {
    addons.getChannel().emit(EVENTO_LECTOR, t);
  } catch {
    // Sin canal (por ejemplo, fuera de Storybook) no hay panel al que avisar.
  }
}

/**
 * Espera a que el lector deje de hablar y el foco se quede quieto: tres lecturas seguidas (150 ms) sin
 * frases nuevas ni cambio de foco, o dos segundos. Los popovers de React Aria devuelven el foco al
 * cerrarse, después de su animación.
 */
async function asentar(virtual: Virtual) {
  let frasesAntes = -1;
  let focoAntes: Element | null = null;
  let quietas = 0;
  for (let i = 0; i < 40 && quietas < 3; i++) {
    await new Promise((r) => setTimeout(r, 50));
    const frases = (await virtual.spokenPhraseLog()).length;
    const foco = document.activeElement;
    quietas = frases === frasesAntes && foco === focoAntes ? quietas + 1 : 0;
    frasesAntes = frases;
    focoAntes = foco;
  }
}

export class Lector {
  #virtual = new Virtual();
  #leidas = 0;
  #pasos: Paso[] = [];
  #estado: EstadoLector = 'play';
  #quitarEscucha: (() => void) | null = null;
  #cola: Promise<unknown> = Promise.resolve();

  async iniciar() {
    // Todo el documento: los popovers de React Aria se pintan fuera del lienzo de la historia.
    await this.#virtual.start({
      container: document.body,
      window: { document, MutationObserver: ObservadorSoloConectados },
    });
    await asentar(this.#virtual);
    // La primera frase es siempre «document»: no es parte de la componente.
    this.#leidas = (await this.#virtual.spokenPhraseLog()).length;
  }

  /** Hace la acción y apunta lo que anuncia el lector después. Devuelve esas frases. */
  async paso(accion: string, hacer: () => unknown | Promise<unknown>): Promise<string[]> {
    const focoAntes = document.activeElement;
    await hacer();
    await asentar(this.#virtual);
    // Si la ventana no tiene el foco (en Storybook, mientras miras el panel), Chrome mueve el foco pero
    // no lanza `focusin`, y el lector no se entera. Se lo avisamos con el mismo evento.
    const foco = document.activeElement;
    if (!document.hasFocus() && foco && foco !== focoAntes && foco !== document.body) {
      const nuevas = (await this.#virtual.spokenPhraseLog()).length > this.#leidas;
      if (!nuevas) {
        foco.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        await asentar(this.#virtual);
      }
    }
    const log = await this.#virtual.spokenPhraseLog();
    const frases = log.slice(this.#leidas);
    this.#leidas = log.length;
    this.#pasos.push({ accion, frases, comprobaciones: [] });
    this.#publicar();
    return frases;
  }

  /** Mueve el cursor de lectura al siguiente elemento, como Control + Opción + Flecha derecha en VoiceOver. */
  leerSiguiente() {
    return this.paso('Leer siguiente', () => this.#virtual.next());
  }

  /**
   * Comprueba que, en el último paso, el lector anunció exactamente esta frase. Copia la frase de la
   * fila `lector` del contrato: el verificador comprueba que coinciden.
   */
  async expectAnuncio(esperado: string) {
    const ultimo = this.#pasos.at(-1);
    if (!ultimo) throw new Error('expectAnuncio: antes hay que dar un paso (lector.paso o lector.leerSiguiente)');
    const cumple = ultimo.frases.includes(esperado);
    ultimo.comprobaciones.push({ esperado, cumple });
    this.#publicar();
    await expect(
      ultimo.frases,
      `Tras «${ultimo.accion}» el lector no anunció «${esperado}». Anunció: ${JSON.stringify(ultimo.frases)}`,
    ).toContain(esperado);
  }

  /** Comprueba que, en el último paso, ninguna frase contiene este texto (por ejemplo, un icono decorativo). */
  async expectSinAnuncio(texto: string) {
    const ultimo = this.#pasos.at(-1);
    if (!ultimo) throw new Error('expectSinAnuncio: antes hay que dar un paso');
    const cumple = !ultimo.frases.some((f) => f.includes(texto));
    ultimo.comprobaciones.push({ esperado: `sin «${texto}»`, cumple });
    this.#publicar();
    await expect(cumple, `Tras «${ultimo.accion}» el lector anunció «${texto}», que no debería oírse`).toBe(true);
  }

  /**
   * Tras el `play`, sigue escuchando: cada tecla o clic que hagas en el lienzo se apunta como un paso,
   * con lo que anunciaría el lector. Solo en la interfaz de Storybook, no en los tests.
   */
  escuchar() {
    this.#estado = 'escucha';
    this.#publicar();
    const apuntar = (accion: string) => {
      this.#cola = this.#cola.then(async () => {
        await asentar(this.#virtual);
        const log = await this.#virtual.spokenPhraseLog();
        const frases = log.slice(this.#leidas);
        this.#leidas = log.length;
        if (frases.length === 0) return;
        this.#pasos.push({ accion, frases, comprobaciones: [] });
        this.#publicar();
      });
    };
    const alSoltarTecla = (e: KeyboardEvent) => {
      if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) apuntar(nombreTecla(e));
    };
    const alSoltarPuntero = () => apuntar('Clic');
    document.addEventListener('keyup', alSoltarTecla, true);
    document.addEventListener('pointerup', alSoltarPuntero, true);
    this.#quitarEscucha = () => {
      document.removeEventListener('keyup', alSoltarTecla, true);
      document.removeEventListener('pointerup', alSoltarPuntero, true);
    };
  }

  async parar() {
    if (this.#estado === 'parado') return;
    this.#quitarEscucha?.();
    await this.#cola;
    this.#estado = 'parado';
    await this.#virtual.stop();
    this.#publicar();
  }

  #publicar() {
    publicar({ storyId: historiaActual, pasos: structuredClone(this.#pasos), estado: this.#estado });
  }
}

/** Arranca el lector virtual para la historia. Se para solo al acabar (o al fallar) la historia. */
export async function iniciarLector(): Promise<Lector> {
  await activo?.parar();
  activo = new Lector();
  await activo.iniciar();
  return activo;
}

/**
 * Para el lector de la historia anterior y apunta la nueva. Lo llama el `beforeEach` del addon
 * (.storybook/lector/preview.ts): devuelve la limpieza, que para el lector al cambiar de historia.
 */
export async function prepararHistoria(storyId: string) {
  await activo?.parar();
  activo = null;
  historiaActual = storyId;
  publicar({ storyId, pasos: [], estado: 'parado' });
  return async () => {
    await activo?.parar();
    activo = null;
  };
}

/**
 * Al acabar el `play`. En los tests para el lector. En la interfaz lo deja escuchando (y lo arranca si
 * la historia no lo usaba), para que la pestaña muestre lo que se anuncia mientras pruebas a mano.
 */
export async function terminarHistoria({ escuchar }: { escuchar: boolean }) {
  if (!escuchar) {
    await activo?.parar();
    activo = null;
    return;
  }
  if (!activo) {
    activo = new Lector();
    await activo.iniciar();
  }
  activo.escuchar();
}
