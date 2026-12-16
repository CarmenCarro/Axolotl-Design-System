// Pestaña «Lector de pantalla» del panel de Storybook, junto a Interactions y Accessibility.
// Pinta la transcripción que envía src/componentes/_pruebas/lector.ts: qué hizo la persona en cada
// paso, qué anunció el lector virtual y si coincide con lo que espera la historia.
// Los estilos usan el tema de Storybook: es su interfaz, donde no se cargan los tokens de Axolotl.
import React, { useState } from 'react';
import { Badge, EmptyTabContent, ScrollArea } from 'storybook/internal/components';
import { addons, types, useChannel, useStorybookApi, useStorybookState } from 'storybook/manager-api';
import { styled } from 'storybook/theming/emotion';
import type { Transcripcion } from '../../src/componentes/_pruebas/lector';

// Mismo valor que EVENTO_LECTOR en lector.ts. No se importa: ese módulo carga el lector en el lienzo.
const EVENTO_LECTOR = 'axolotl/lector/transcripcion';
const ADDON_ID = 'axolotl/lector';
const PANEL_ID = `${ADDON_ID}/panel`;

let ultima: Transcripcion | null = null;
const suscriptores = new Set<(t: Transcripcion | null) => void>();
function guardar(t: Transcripcion | null) {
  ultima = t;
  for (const s of suscriptores) s(t);
}

/** Transcripción de la historia abierta. Se guarda fuera del panel para no perderla al cambiar de pestaña. */
function useTranscripcion() {
  const { storyId } = useStorybookState();
  const [t, setT] = useState(ultima);
  React.useEffect(() => {
    suscriptores.add(setT);
    return () => void suscriptores.delete(setT);
  }, []);
  return t?.storyId === storyId ? t : null;
}

const Contenedor = styled.div(({ theme }) => ({
  padding: theme.layoutMargin,
  fontSize: theme.typography.size.s2,
  color: theme.color.defaultText,
}));

const Aviso = styled.p(({ theme }) => ({
  margin: 0,
  marginBlockEnd: theme.layoutMargin,
  color: theme.textMutedColor,
}));

const ListaPasos = styled.ol({ margin: 0, padding: 0, listStyle: 'none' });

const Fila = styled.li(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'max-content 1fr',
  gap: theme.layoutMargin,
  paddingBlock: theme.layoutMargin / 2,
  borderBlockEnd: `thin solid ${theme.appBorderColor}`,
}));

const Accion = styled.kbd(({ theme }) => ({
  justifySelf: 'start',
  fontFamily: theme.typography.fonts.base,
  fontWeight: theme.typography.weight.bold,
}));

const Frase = styled.q(({ theme }) => ({
  display: 'block',
  fontFamily: theme.typography.fonts.mono,
  quotes: '"«" "»"',
}));

const Comprobacion = styled.p<{ cumple: boolean }>(({ theme, cumple }) => ({
  margin: 0,
  marginBlockStart: theme.layoutMargin / 4,
  color: cumple ? theme.color.positiveText : theme.color.negativeText,
}));

const TituloConInsignia = styled.span(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.layoutMargin / 2,
}));

const ESTADO: Record<Transcripcion['estado'], string> = {
  play: 'El play de la historia está usando el lector.',
  escucha: 'Escuchando: usa el teclado o el ratón en la historia y aquí verás lo que se anuncia.',
  parado: 'Lector parado.',
};

function Panel() {
  const t = useTranscripcion();
  if (!t) {
    return <EmptyTabContent title="Sin transcripción" description="Abre una historia en la vista de historia para oír lo que anuncia." />;
  }
  return (
    <ScrollArea vertical>
      <Contenedor>
        <Aviso>
          Lector virtual (Guidepup): calcula lo que anunciaría un lector desde el árbol de accesibilidad. No es VoiceOver ni
          NVDA, y habla en inglés. {ESTADO[t.estado]}
        </Aviso>
        {t.pasos.length === 0 ? (
          <Aviso>Todavía no se ha anunciado nada.</Aviso>
        ) : (
          <ListaPasos aria-label="Transcripción del lector de pantalla">
            {t.pasos.map((paso, i) => (
              <Fila key={i}>
                <Accion>{paso.accion}</Accion>
                <div>
                  {paso.frases.length === 0 ? <Aviso>(silencio)</Aviso> : paso.frases.map((f, j) => <Frase key={j}>{f}</Frase>)}
                  {paso.comprobaciones.map((c, j) => (
                    <Comprobacion key={j} cumple={c.cumple}>
                      {c.cumple ? '✓ Se oye' : '✗ No se oye'} «{c.esperado}»
                    </Comprobacion>
                  ))}
                </div>
              </Fila>
            ))}
          </ListaPasos>
        )}
      </Contenedor>
    </ScrollArea>
  );
}

/** Título de la pestaña: con el número de comprobaciones que fallan, como Accessibility. */
function Titulo() {
  const t = useTranscripcion();
  const api = useStorybookApi();
  const fallos = t?.pasos.flatMap((p) => p.comprobaciones).filter((c) => !c.cumple).length ?? 0;
  const activa = api.getSelectedPanel() === PANEL_ID;
  return (
    <TituloConInsignia>
      Lector de pantalla
      {fallos > 0 && (
        <Badge compact status={activa ? 'active' : 'negative'}>
          {fallos}
        </Badge>
      )}
    </TituloConInsignia>
  );
}

/** Recibe las transcripciones aunque la pestaña esté cerrada. */
function Receptor() {
  useChannel({
    [EVENTO_LECTOR]: (t: Transcripcion) => guardar(t),
  });
  return null;
}

addons.register(ADDON_ID, () => {
  addons.add(PANEL_ID, {
    type: types.PANEL,
    title: () => (
      <>
        <Receptor />
        <Titulo />
      </>
    ),
    match: ({ viewMode }) => viewMode === 'story',
    render: ({ active }) => (active ? <Panel /> : null),
  });
});
