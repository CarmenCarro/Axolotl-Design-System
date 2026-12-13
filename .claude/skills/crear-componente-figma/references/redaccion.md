# Cómo se escriben los textos de la ficha

Se escribe en español, con frases cortas, en segunda persona y en presente. Los ejemplos salen del producto: ejemplares en adopción, «Blanca», «Conocerle», «Enviar solicitud». Las comillas son latinas «…».

## Cabecera

- **Descripción:** una o dos frases. La primera dice qué hace la componente con un verbo («Lanza una acción en la página: …»). La segunda dice cuándo usar otra componente en su lugar («Si lleva a otra página sin hacer nada más, usa Enlace.»).

## Variantes

- **Resumen:** cuenta las variantes y los estados con letra («Tres variantes y cuatro estados.») y nombra las otras propiedades, explicando las que no sean obvias entre paréntesis.

## Anatomía

- **Cada parte:** dice si es opcional, para qué sirve y qué token o estilo usa. Ejemplo: «Un verbo que dice qué pasa: «Enviar solicitud», «Conocerle». Estilo Botón.»

## Uso

- **Haz:** tres reglas en positivo, cada una con un ejemplo real entre comillas.
- **No hagas:** tres errores típicos, en imperativo negativo («No pongas…», «No uses…»). Si existe una alternativa, nómbrala («usa Enlace»).
- No repitas en Uso lo que ya dice Accesibilidad.

## Accesibilidad y código

- **Nombre accesible:** de dónde sale el nombre (el texto visible, una `label`, `aria-label`) y qué hacer si la componente se repite. Cita el criterio WCAG con su número: 2.5.3 Etiqueta en el nombre, 1.1.1 Contenido no textual, 4.1.2 Nombre, función y valor.
- **Teclado:** una fila por tecla, con lo que hace: «Tab: lleva el foco al botón.», «Intro o Espacio: lo activa.», «Flechas: …». Para el foco, cita 2.1.1 y 2.4.7.
- **Estados:** lista los estados y cuenta cómo se ve el foco: «anillo de 3 px (Bordes/Foco) separado 2 px». Indica cuándo se usa Deshabilitado y que el contraste pasa 4,5:1 (1.4.3) y 3:1 en elementos no textuales (1.4.11).
- **En código:** escribe `import { X } from './ui'` y un ejemplo JSX realista. Debajo, en una línea: «<Base> de React Aria. Props: …». Si no hay base: «Componente de presentación (span).». Las props y sus valores tienen que coincidir con la fila del Índice.
