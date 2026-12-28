#!/bin/bash
set -euo pipefail
S=$(cd "$(dirname "$0")" && pwd)
source "$S/entorno.sh"
export NODE_PATH=${NODE_PATH:-$S/../node_modules:$PWD/node_modules}
export PYTHON=${PYTHON:-python3}
if [[ "$PYTHON" = python3 && -x "$S/../.venv/bin/python" ]]; then export PYTHON="$S/../.venv/bin/python"; fi
"$PYTHON" -c 'import numpy, PIL.ImageFont' 
F=${FFMPEG:-ffmpeg}
"$PYTHON" "$S/control_fx.py"
command -v "$F" >/dev/null || { echo "Instala FFmpeg o configura FFMPEG" >&2; exit 1; }
D=$(mktemp -d /tmp/viral-rpp.XXXXXXXX)
export TEMP_RPP="$D"
trap 'rm -rf "$D"' EXIT
mkdir -p sonido
if [[ "${1:-}" == --sin-locucion ]]; then
 dur=${2:?Indica duración en segundos}
 "$PYTHON" -c 'import sys,json;d=float(sys.argv[1]);sys.exit(0 if 4.913<d<float("inf") and not json.load(open("plan.json")).get("soloVoz") else "Duración o plan incompatible con la pieza sin voz")' "$dur"
 "$F" -v error -f lavfi -i anullsrc=r=44100:cl=mono -t "$dur" -y sonido/Voz.wav
else
 "$F" -v error -i "$1" -ac 1 -ar 44100 -y sonido/Voz.wav
fi
L=$("$PYTHON" -c 'import wave;w=wave.open("sonido/Voz.wav");print(w.getnframes()/44100)')
node "$S/editorial.cjs" "$L" --validar-camara
"$PYTHON" "$S/subs.py" "$L"
flags=(-O3 -ffast-math -std=c++17)
if [[ "$(uname -s)" = Darwin && -z "${RPP_PORTABLE:-}" ]]; then
 flags+=(-fblocks -DRPP_DISPATCH)
elif [[ "$(uname -s)" = Linux ]] && command -v g++ >/dev/null && [[ -z "${CXX:-}" ]]; then
 CXX=g++
 flags+=(-fopenmp)
 export OMP_NUM_THREADS=${OMP_NUM_THREADS:-6}
fi
"${CXX:-c++}" "${flags[@]}" "$S/camara.cpp" -o "$D/camara"
node "$S/arte.cjs"
formato=$("$PYTHON" -c 'import json;print(json.load(open("plan.json")).get("formato","vertical"))')
case "$formato" in
 vertical) W=${ANCHO:-1080}; H=$((W*16/9)) ;;
 horizontal) W=${ANCHO:-1920}; H=$((W*9/16)) ;;
 *) echo 'Formato desconocido' >&2; exit 1 ;;
esac
raw=(-v error -f rawvideo -pix_fmt rgba -s "${W}x${H}" -r 30 -i -)
PORTADA=1 node "$S/editorial.cjs" "$L"
"$D/camara" "$D" "$W" "$H" | "$F" "${raw[@]}" -frames:v 1 -q:v 2 -y portada.jpg
node "$S/editorial.cjs" "$L"
"$D/camara" "$D" "$W" "$H" | "$F" "${raw[@]}" -vf 'scale=out_color_matrix=bt709,format=yuv420p' -c:v libx264 -preset veryfast -crf 17 -bf 0 -video_track_timescale 44100 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -y "$D/imagen.mp4"
mux(){
 "$F" -v error -i "$D/imagen.mp4" -i "$1" -map 0:v -map 1:a -c:v copy -c:a "$2" -ar 44100 -b:a 224k -video_track_timescale 44100 -y "$D/temp.mp4"
 "$PYTHON" "$S/duracion.py" "$D/temp.mp4" "$3"
}
if [[ "$1" == --sin-locucion ]]; then
 : # Solo se entrega la mezcla visual con FX
elif [[ "$1" == *.mp3 ]] && "$F" -hide_banner -i "$1" -f null - 2>&1 | grep 'Audio: mp3.*44100 Hz' >/dev/null; then
 mux "$1" copy solo-voz.mp4
else
 mux "$1" aac solo-voz.mp4
fi
if "$PYTHON" -c 'import json,sys;sys.exit(json.load(open("plan.json")).get("soloVoz") is not True)'; then exit 0; fi
"$PYTHON" "$S/mezcla.py"
mux sonido/Mezcla.wav aac final.mp4

"$PYTHON" "$S/control_fx.py" "$F" final.mp4
