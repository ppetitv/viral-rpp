#!/usr/bin/env bash
set -euo pipefail
src=$(cd "$(dirname "$0")" && pwd -P)
dest=${VIRAL_RPP_DEST:-"$HOME/.agents/skills/viral-rpp"}
legacy="${CODEX_HOME:-$HOME/.codex}/skills/viral-rpp"
fail(){ echo "$*" >&2; exit 1; }
if [[ -z "${VIRAL_RPP_DEST:-}" && -e "$legacy" && ! -e "$dest" ]]; then dest="$legacy"; fi
[[ "$dest" = /* ]] || fail "Se requiere una ruta absoluta"
if [[ -e "$dest" || -L "$dest" ]]; then
 [[ -d "$dest" && "$(cd "$dest" && pwd -P)" == "$src" ]] || fail "Ya existe $dest. Se conserva intacto. Revisa la guía de actualización."
fi
pyok(){ "$1" -c 'import sys,venv,ensurepip; assert sys.version_info >= (3,11)' >/dev/null 2>&1; }
findpy(){
 for candidate in "${PYTHON:-python3}" python3 python3.14 python3.13 python3.12 python3.11 "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3"; do
  if pyok "$candidate"; then py=$(command -v "$candidate"); return 0; fi
 done
 return 1
}
nodeok(){ node -e 'process.exit(+process.versions.node.split(".")[0]>=20?0:1)' >/dev/null 2>&1 && command -v npm >/dev/null; }
case "$(uname -s)" in
 Darwin)
  xcode-select -p >/dev/null 2>&1 || fail "Se necesitan las herramientas de Apple. Ejecuta xcode-select --install y reintenta."
  deps=()
  findpy || deps+=(python)
  nodeok || deps+=(node)
  if ((${#deps[@]})); then
   command -v brew >/dev/null || fail "Instala con el gestor de tu equipo: ${deps[*]}"
   brew install "${deps[@]}"
  fi ;;
 Linux)
  deps=()
  findpy || deps+=(python3 python3-venv)
  nodeok || deps+=(nodejs npm)
  command -v "${CXX:-c++}" >/dev/null || deps+=(build-essential)
  if ((${#deps[@]})); then
   command -v apt-get >/dev/null || fail "Instala con el gestor de tu distribución: ${deps[*]}"
   admin=(); if [[ $(id -u) != 0 ]]; then admin=(sudo); fi
   "${admin[@]}" apt-get update
   "${admin[@]}" apt-get install -y "${deps[@]}"
  fi ;;
 *) fail "Usa macOS o Linux. En Windows abre Ubuntu en WSL." ;;
esac
command -v "${CXX:-c++}" >/dev/null || fail "Falta un compilador C++17"
findpy || fail "Falta Python 3.11+ con venv y ensurepip"
nodeok || fail "Instala Node.js LTS 20 o posterior con npm y reintenta."
new=0
cleanup(){
 if [[ "$new" == 1 && -d "$dest" ]]; then
  backup=$(mktemp -d "$(dirname "$(dirname "$dest")")/viral-incompleto.XXXXXX")
  mv "$dest" "$backup/"
  echo "Instalación incompleta conservada en $backup" >&2
 fi
}
trap cleanup EXIT
if [[ ! -d "$dest" ]]; then
 mkdir -p "$(dirname "$dest")"
 mkdir "$dest"
 new=1
 cd "$src"
 cp -R SKILL.md agents assets scripts references ejemplos instalar.sh requirements.txt package*.json "$dest/"
fi
cd "$dest"
export PYTHON="$dest/.venv/bin/python"
"$py" -m venv .venv
"$PYTHON" -m pip install --disable-pip-version-check -r requirements.txt
npm ci --no-audit --no-fund --ignore-scripts
export NODE_PATH="$dest/node_modules"
source scripts/entorno.sh
node -e 'require("@napi-rs/canvas").createCanvas(1,1)'
"$FFMPEG" -version >/dev/null
"$FFPROBE" -version >/dev/null
bash ejemplos/prueba.sh
new=0
echo "Viral RPP verificado en $dest. Abre un chat nuevo y escribe \$viral-rpp."
