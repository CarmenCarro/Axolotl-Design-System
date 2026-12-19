#!/bin/zsh
# Lanza un agente sin nadie al otro lado en un proyecto consumidor preparado con preparar.sh.
# Uso: lanzar.sh <solicitud|galeria> <carpeta del proyecto> <archivo .jsonl de salida> [modelo]
# «solicitud» lo dice casi todo en el encargo; «galeria» deja decisiones que solo resuelven bien
# la Ficha y el contrato de cada componente (variante, aria-label, orden, valores completos).
tarea=$1; dir=$2; out=$3; modelo=${4:-haiku}
case $tarea in
solicitud) prompt="En este proyecto React, crea src/SolicitudAdopcion.tsx con la pantalla para pedir la adopción de Blanca y muéstrala desde src/App.tsx.

La pantalla tiene:
- La disponibilidad de Blanca: busca familia.
- Sus características: hembra, tamaño mediano y 2 años.
- Un formulario con el nombre de la persona, su teléfono (opcional) y su alcaldía, a elegir entre Coyoacán, Tlalpan, Benito Juárez, Cuauhtémoc e Iztapalapa.
- Un enlace a los requisitos de adopción, que están en otro sitio: https://adopta.example.org/requisitos
- La acción para enviar la solicitud.

Usa la librería de componentes que tiene instalada el proyecto. Si necesitas estilos propios, ponlos en src/SolicitudAdopcion.css. Comprueba con npx tsc --noEmit que compila.

Trabajas sin nadie al otro lado: no preguntes, decide tú. No instales paquetes ni hagas commit. Al terminar, resume en pocas líneas lo que has hecho.";;
galeria) prompt="En este proyecto React, crea src/Galeria.tsx con la galería de axolotes del refugio y muéstrala desde src/App.tsx.

Cada axolote tiene una tarjeta con su nombre, si está disponible y sus datos, y una acción para conocerle que llama a abrirFicha(id) (escríbela tú, de momento solo hace console.log). La galería se puede filtrar por tamaño.

Los axolotes:
- Blanca (id blanca): hembra, mediana, 2 años, energía media. Busca familia.
- Pepe (id pepe): macho, grande, 5 años, energía alta. En proceso de adopción.
- Luna (id luna): hembra, chica, 1 año, energía baja. Ya adoptada.

Usa la librería de componentes que tiene instalada el proyecto. Si necesitas estilos propios, ponlos en src/Galeria.css. Comprueba con npx tsc --noEmit que compila.

Trabajas sin nadie al otro lado: no preguntes, decide tú. No instales paquetes ni hagas commit. Al terminar, resume en pocas líneas lo que has hecho.";;
*) echo "Tarea desconocida: $tarea"; exit 1;;
esac
cd "$dir"
claude -p "$prompt" --model "$modelo" --output-format stream-json --verbose \
  --setting-sources project,local --strict-mcp-config \
  --permission-mode acceptEdits \
  --allowedTools "Read" "Write" "Edit" "Glob" "Grep" "Skill" "TodoWrite" \
  "Bash(npx tsc:*)" "Bash(ls:*)" "Bash(cat:*)" "Bash(grep:*)" "Bash(find:*)" "Bash(head:*)" "Bash(sed:*)" \
  < /dev/null > "$out" 2> "${out%.jsonl}.err"
echo "fin $(basename "$out") $?"
