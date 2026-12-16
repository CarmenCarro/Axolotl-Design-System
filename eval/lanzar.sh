#!/bin/zsh
# Uso: lanzar.sh <condicion A|B|C> <galeria|radio|aviso>
c=$1; comp=$2
# Cada combinación se ejecuta en su propia copia: .claude/worktrees/eval-<condición>-<componente>,
# con su propio node_modules (npm ci). No compartas node_modules entre copias.
EVAL="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(git -C "$EVAL" rev-parse --path-format=absolute --git-common-dir)/.."
OUT=$EVAL/runs
case $comp in
  galeria) nombre="Galería de fotos (página «↳ Galería de fotos»)";;
  radio)   nombre="Opción en su versión radio (página «↳ Opción (radio y casilla)»; solo el radio, no la casilla)";;
  aviso)   nombre="Aviso (página «↳ Aviso»)";;
esac
prompt="Pasa a código y a Storybook la componente ${nombre} del Figma del Axolotl Design System.

Trabajas sin nadie al otro lado y sin navegador:
- Donde las instrucciones te pidan preguntar, enseñar algo para su aprobación o esperar respuesta, no esperes: escribe la pregunta y tu propuesta en eval-preguntas.md, en la raíz, y sigue con la opción que recomiendes como si te la hubieran aprobado (si hace falta un nombre de quien aprueba, pon «Evaluación»).
- No arranques Storybook ni abras el navegador: comprueba con los tests de la línea de comandos.
- No hagas commit ni push.
Al terminar, resume en pocas líneas lo que has hecho."
cd $ROOT/.claude/worktrees/eval-$c-$comp
claude -p "$prompt" --output-format stream-json --verbose \
  --permission-mode acceptEdits \
  --allowedTools "Read" "Write" "Edit" "Glob" "Grep" "Skill" "WebFetch" "WebSearch" "Agent" "TodoWrite" "mcp__figma__*" \
  "Bash(npm:*)" "Bash(npx:*)" "Bash(node:*)" "Bash(ls:*)" "Bash(cat:*)" "Bash(grep:*)" "Bash(find:*)" "Bash(git status:*)" "Bash(git diff:*)" "Bash(git log:*)" "Bash(curl:*)" "Bash(sed:*)" "Bash(head:*)" "Bash(tail:*)" "Bash(wc:*)" "Bash(mkdir:*)" \
  < /dev/null > $OUT/$c-$comp.jsonl 2> $OUT/$c-$comp.err
echo "fin $c-$comp $?" >> $OUT/estado.txt
