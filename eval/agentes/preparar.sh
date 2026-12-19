#!/bin/zsh
# Prepara un proyecto consumidor limpio con @axolotl-ds/react instalado desde un .tgz.
# Uso: preparar.sh <condición A|B|C> <carpeta> <ruta al .tgz de npm pack>
#   A: el paquete con su documentación y `npx axolotl-ds agents-md` (índice en AGENTS.md)
#   B: el paquete con su documentación, sin AGENTS.md: el agente tiene que encontrarla solo
#   C: el paquete sin documentación (docs/ y skills/ borrados): como estaba antes de este cambio
# La carpeta tiene que estar fuera de este repositorio, para que el agente no lea su AGENTS.md.
set -e
c=$1; dir=$2; tgz=$3
EVAL="$(cd "$(dirname "$0")" && pwd)"
rm -rf "$dir"; mkdir -p "$dir"
cp -R "$EVAL/proyecto/." "$dir/"
cd "$dir"
npm install --no-audit --no-fund --silent "$tgz" react@19 react-dom@19 typescript@5 @types/react@19 @types/react-dom@19
case $c in
  A) npx axolotl-ds agents-md >/dev/null ;;
  B) ;;
  C) rm -rf node_modules/@axolotl-ds/react/docs node_modules/@axolotl-ds/react/skills
     node -e 'const fs=require("fs");const f="node_modules/@axolotl-ds/react/package.json";const p=JSON.parse(fs.readFileSync(f));delete p.agents;fs.writeFileSync(f,JSON.stringify(p,null,2));const r="node_modules/@axolotl-ds/react/README.md";fs.writeFileSync(r,fs.readFileSync(r,"utf8").replace(/^## Usar la librería en otro proyecto\n[\s\S]*?(?=^## )/m,""))' ;;
  *) echo "Condición desconocida: $c"; exit 1 ;;
esac
git init -q && git add -A . ':!node_modules' && git -c user.name=eval -c user.email=eval@example.invalid commit -qm inicio
echo "listo $c en $dir"
