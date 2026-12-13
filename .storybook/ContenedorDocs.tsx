// Página de documentación que sigue al selector «Modo de color» de la barra.
import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks';
import { useEffect, useState } from 'react';
import { GLOBALS_UPDATED } from 'storybook/internal/core-events';
import { themes } from 'storybook/theming';
import { TEMAS, type Tema } from './temas';


/** Tema global elegido en la barra (no el de cada historia). */
function leerTema(context: DocsContainerProps['context']): Tema {
  const globals = (context as unknown as { store?: { userGlobals?: { get?: () => { theme?: Tema } } } })
    .store?.userGlobals?.get?.();
  return globals?.theme ?? 'claro';
}

/**
 * Página de documentación con el tema de la barra: el fondo, los textos, el código y
 * la tabla de Controls cambian a oscuro, no solo los ejemplos. También pone data-theme
 * en el documento, para las páginas sin historias (Fundamentos).
 */
export function ContenedorDocs(props: DocsContainerProps) {
  const [tema, setTema] = useState<Tema>(() => leerTema(props.context));

  useEffect(() => {
    const canal = props.context.channel;
    const alCambiar = ({ globals }: { globals: { theme?: Tema } }) => setTema(globals.theme ?? 'claro');
    canal.on(GLOBALS_UPDATED, alCambiar);
    return () => canal.off(GLOBALS_UPDATED, alCambiar);
  }, [props.context]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', TEMAS[tema] ?? TEMAS.claro);
  }, [tema]);

  return <DocsContainer {...props} theme={tema === 'oscuro' ? themes.dark : themes.light} />;
}
