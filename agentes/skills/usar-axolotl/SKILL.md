---
name: usar-axolotl
description: Monta pantallas y formularios con la librería de componentes {{paquete}} {{version}} (sistema de diseño Axolotl, React accesible). Úsala cuando vayas a crear o cambiar interfaz en un proyecto que tiene {{paquete}} instalado, para elegir los componentes, respetar sus tokens y cumplir su contrato de accesibilidad.
metadata:
  library: "{{paquete}}"
  library_version: "{{version}}"
---

# Usar Axolotl ({{paquete}} {{version}})

La documentación de esta versión está en `../../docs/`, junto a esta skill, dentro del paquete instalado. Esta skill no repite nada de ella: solo dice en qué orden leerla y qué comprobar.

## Pasos

1. Lee `../../docs/llms.txt`: cómo cargar los estilos, las reglas y la lista de componentes. Si el proyecto aún no importa `tokens.css`, `base.css`, `estilos.css` y `fuentes`, añádelos una vez en la entrada de la aplicación.
2. Por cada pieza de la pantalla, busca en la lista un componente que la cubra. Antes de escribir HTML propio, lee la descripción: dice también cuándo usar otro («Si lleva a otra página, usa Enlace»).
3. Lee entera la página `../../docs/componentes/<Componente>.md` de cada componente que vayas a usar: props, variantes, «Haz / No hagas» y contrato de accesibilidad. Usa solo las props que documenta.
4. Para lo que no cubre ningún componente (la disposición, una tarjeta), usa solo tokens: roles de color, medidas y clases de estilos de texto de `../../docs/fundamentos/`. Nada de valores en crudo ni de la paleta.
5. Antes de terminar, repasa cada componente con su página:
   - Cumples sus «No hagas» (por ejemplo, una sola acción Principal por pantalla).
   - Le das lo que el contrato pide a quien lo usa: el texto visible como nombre, un `aria-label` cuando el contrato lo dice, la etiqueta de un campo.
   - Las teclas de su tabla de Teclado siguen funcionando: no las tapes con manejadores propios.

Si la documentación y lo que recuerdas de Axolotl no coinciden, manda la documentación: es la de la versión instalada.
