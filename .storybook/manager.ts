// La interfaz de Storybook (barra lateral y barra de herramientas) sigue al
// selector «Modo de color» de la barra, igual que la documentación y las historias.
import { addons } from 'storybook/manager-api';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { themes } from 'storybook/theming';
// Pestaña «Lector de pantalla» del panel de Storybook.
import './lector/manager';

type Globals = { theme?: 'claro' | 'oscuro' };

function aplicarTema(globals?: Globals) {
  const tema = globals?.theme === 'oscuro' ? themes.dark : themes.light;
  if (addons.getConfig().theme !== tema) addons.setConfig({ theme: tema });
}

addons.register('axolotl/tema', (api) => {
  api.on(SET_GLOBALS, ({ globals }: { globals: Globals }) => aplicarTema(globals));
  api.on(GLOBALS_UPDATED, ({ globals }: { globals: Globals }) => aplicarTema(globals));
});
