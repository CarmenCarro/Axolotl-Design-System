# Evaluación de la documentación del paquete para agentes (2026-12-18)

Pregunta: un agente que trabaja en **otro proyecto** con `@axolotl-ds/react` instalado, ¿usa mejor la librería gracias a la documentación que viaja en el paquete?

## Montaje

- Un proyecto consumidor vacío (`proyecto/`), fuera de este repositorio para que el agente no lea su `AGENTS.md`, con `@axolotl-ds/react 0.1.0` instalado desde `npm pack` (`preparar.sh`).
- Tres condiciones:
  - **A, documentación + índice:** el paquete con `docs/` y `skills/`, y `npx axolotl-ds agents-md` ejecutado (índice en el `AGENTS.md` del proyecto).
  - **B, solo documentación:** el paquete con `docs/` y `skills/`, sin `AGENTS.md`. El agente tiene que encontrarla.
  - **C, sin documentación:** `docs/`, `skills/`, el campo `agents` y la sección del README borrados. Es el paquete tal como sería sin este cambio: le quedan los tipos (`.d.ts`) con sus JSDoc.
- `claude -p` sin nadie al otro lado, con Haiku y sin la configuración ni los MCP de la usuaria (`lanzar.sh`).
- Puntuación automática (`puntuar.mjs`): seis comprobaciones comunes (compila, importa la librería, carga tokens y estilos, sin controles HTML propios, solo tokens, sin la paleta) y otras por tarea.
- Dos tareas:
  - **Solicitud** (2 ejecuciones por condición): un formulario cuyo encargo lo dice casi todo («teléfono (opcional)», «enlace a otro sitio»).
  - **Galería** (3 ejecuciones por condición): tarjetas de axolotes con una acción «conocerle» y un filtro. Deja decisiones que solo resuelven bien la Ficha y el contrato: la variante del botón repetido, su `aria-label`, el orden de la tarjeta, la lista con nombre, los valores completos y la opción neutra del filtro.

## Resultados

### Solicitud (de 13)

| | A | B | C |
|---|---|---|---|
| Ejecución 1 | 12 | 12 | 12 |
| Ejecución 2 | 12 | 12 | 12 |

Las seis fallan solo «solo tokens», por un ancho máximo de contenido (`40rem`) para el que no hay token. Cuando el encargo lo dice todo, los tipos y sus JSDoc bastan.

### Galería (de 12)

| | A | B | C |
|---|---|---|---|
| Ejecución 1 | 10 | 10 | 8 |
| Ejecución 2 | 11 | 10 | 8 |
| Ejecución 3 | 11 | 11 | 8 |
| **Media** | **10,7** | **10,3** | **8,0** |
| Coste medio (USD) | 0,026 | 0,028 | 0,025 |

| Comprobación (de dónde sale) | A | B | C |
|---|---|---|---|
| Botón Neutro en la lista (Botón › Haz) | 3/3 | 3/3 | 0/3 |
| Lista de etiquetas con nombre (Etiqueta › Haz) | 3/3 | 3/3 | 0/3 |
| `aria-label` en el botón repetido (Botón › contrato ARIA) | 2/3 | 1/3 | 0/3 |
| Estado antes que las etiquetas, valores completos, opción «Todos» | 3/3 | 3/3 | 3/3 |
| Solo tokens | 0/3 | 0/3 | 0/3 |

Sin documentación, las tres ejecuciones de C usan el botón Secundario, dejan las etiquetas en una lista sin nombre y repiten «Conocerle» sin decir a quién.

## Conclusiones

1. **La documentación del paquete mejora el resultado justo donde los tipos no llegan**: el «Haz / No hagas» y el contrato de accesibilidad. En la galería, de 8 a 10,3 sin índice y a 10,7 con él, sin coste extra.
2. **Los agentes la encuentran solos.** En B, las tres ejecuciones abrieron `docs/` sin que nada se lo dijera: miran el paquete y la ven. El índice en `AGENTS.md` (A) añade un poco, sobre todo en el `aria-label`.
3. **Los JSDoc de las props hacen mucho.** Como C ya los tiene, en encargos muy dirigidos no hay diferencia. Merece la pena seguir escribiendo bien los JSDoc: también salen en la documentación generada.
4. **Hueco del sistema, no de la documentación:** todas las ejecuciones escriben a mano un ancho de rejilla o de contenido (`16rem`, `40rem`) porque no hay token para eso. Habría que pedir en Figma tokens de maquetación (ancho de contenido y ancho mínimo de tarjeta).
5. **El `aria-label` del botón repetido es lo que menos se sigue** (3 de 6 con documentación). Está en una nota de la tabla ARIA del contrato. Se podría subir también al «Haz» del Botón en Figma.

## Límites

- Pocas ejecuciones (15) y una sola tarea que discrimina: indica una dirección, no una medida precisa.
- Solo Haiku. Un modelo mayor probablemente necesita menos ayuda.
- La puntuación es automática y busca patrones en el código. Revisé a mano los fallos y corregí un falso negativo («Energía {a.energia}» sí es un valor completo) antes de dar los resultados.
- «Leyó la documentación» cuenta los intentos: en C, un agente intentó leer un `docs/` que no existía.

## Reproducir

```bash
npm pack --pack-destination /tmp/pack
eval/agentes/preparar.sh A /tmp/eval/GA1 /tmp/pack/axolotl-ds-react-0.1.0.tgz
eval/agentes/lanzar.sh galeria /tmp/eval/GA1 /tmp/eval/GA1.jsonl haiku
node eval/agentes/puntuar.mjs galeria /tmp/eval/GA1 /tmp/eval/GA1.jsonl
```

Los registros de las ejecuciones no están en el repositorio: se generan fuera, en la carpeta que se pase.
