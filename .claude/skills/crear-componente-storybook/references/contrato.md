# El contrato de accesibilidad

Archivo `src/componentes/<Nombre>/<Nombre>.accesibilidad.ts`. Exporta `accesibilidad`, con `satisfies ContratoAccesibilidad` (tipo en `src/componentes/_docs/accesibilidad.ts`). Ejemplo: [../plantillas/Boton/Boton.accesibilidad.ts](../plantillas/Boton/Boton.accesibilidad.ts).

Es la **única fuente** de la accesibilidad de la componente:

- La página de especificación lo pinta con `<Accesibilidad contrato={accesibilidad} />`.
- `scripts/verificar-accesibilidad.mjs` comprueba que cada fila de teclado y cada fila del lector tienen su historia.

No escribas el teclado ni el ARIA a mano en el MDX: se desincronizan.

## Campos

| Campo | Qué va | Reglas |
|---|---|---|
| `patron` | `{ nombre, url, consultado }` | `url` empieza por `https://www.w3.org/WAI/ARIA/apg/patterns/` y acaba en `/`. `consultado` es la fecha (AAAA-MM-DD) en que escribiste o revisaste el contrato contra la APG. `null` si no hay patrón. |
| `sinPatron` | Por qué no hay patrón | Obligatorio si `patron` es `null`. Ejemplo: «Es una etiqueta de texto: no recibe foco ni tiene estados.» |
| `practicas` | Slugs de prácticas de la APG | Al menos una si no hay patrón. |
| `baseReactAria` | `{ componente, url }` o `null` | El del Índice de Figma. |
| `interactiva` | `true` o `false` | `false` solo si no recibe foco. |
| `teclado` | `{ teclas, accion, historia }[]` | Una fila por tecla o combinación de la APG. `teclas` como en Figma: «Tab», «Intro o Espacio», «Flecha abajo o Flecha derecha». `accion` en presente: «Mueve el foco a la opción siguiente y la selecciona.». `historia`: el nombre exportado de la historia que lo prueba. |
| `aria` | `{ elemento, atributo, nota }[]` | Una fila por rol, estado o propiedad de la APG, más el nombre accesible y los iconos ocultos. |
| `lector` | `{ momento, anuncio, historia }[]` | Lo que tiene que oírse en cada momento clave, planificado desde la APG con [lector.md](lector.md): al llegar con Tab, al abrir, al elegir, con error, deshabilitado. También en las no interactivas (se leen con el cursor del lector). `momento` en presente y con lo que se oye en palabras: «Llega con Tab: oye el nombre y que está cerrado.». `anuncio`: la frase **exacta** de la pestaña «Lector de pantalla», en inglés como la da Guidepup («button, Enviar solicitud»). `historia`: la que la comprueba con `lector.expectAnuncio`. Si la frase no es la que debería oírse, es un fallo de la componente: no la copies, arréglala o pregunta. |
| `wcag` | `['2.1.1', …]` | Siempre 4.1.2. Si es interactiva: 2.1.1, 2.4.7 y 2.5.8. Con texto: 1.4.3. Con bordes, iconos o foco: 1.4.11. Con etiqueta visible: 2.5.3. Con mensajes: 4.1.3. Con errores: 3.3.1. |
| `desviaciones` | `{ que, motivo, aprobada, exime? }[]` | Todo lo que no sigue la APG o una regla de Axolotl. `aprobada`: «Nombre, AAAA-MM-DD». Con `exime: 'objetivo-minimo'`, el verificador deja de exigir `expectObjetivoMinimo` (solo para objetivos en línea, como el Enlace; WCAG 2.5.8 los exime). Vacío si no hay. |
| `pruebasManuales` | Frases | Lo que solo se comprueba a mano: qué anuncia VoiceOver + Safari y NVDA + Firefox (en español, con su orden), y el zoom al 200 %. El lector virtual no los sustituye. |
