#!/usr/bin/env bash
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
source "$root/scripts/entorno.sh"
f=${FFMPEG:-ffmpeg}
mkdir -p "$root/salida"
dir=$(mktemp -d "$root/salida/prueba.XXXXXX")
cd "$dir"
echo "Prueba en $dir"
"$f" -v error -ss 10 -i "$root/references/monito-v33.mp4" -frames:v 1 -vf 'crop=360:320:(iw-360)/2:(ih-320)/2' muestra.png
"$f" -v error -f lavfi -i anullsrc=r=44100:cl=mono -t 8 -c:a pcm_s16le pista.wav
cp "$root"/ejemplos/{plan,sub}.json .
ANCHO=270 bash "$root/scripts/producir.sh" pista.wav
echo "Abre $dir/final.mp4"
