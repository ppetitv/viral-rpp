# Cargar desde Bash, también desde carpetas de producción externas.
base_rpp=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
export NODE_PATH="$base_rpp/node_modules${NODE_PATH:+:$NODE_PATH}"
if [[ -x "$base_rpp/.venv/bin/python" ]]; then export PYTHON="$base_rpp/.venv/bin/python"; fi
rpp_bin(){
 local exe="$1" file="$base_rpp/node_modules/@$1-installer/$(node -p 'process.platform+"-"+process.arch')/$1"
 if command -v "$exe" >/dev/null; then command -v "$exe"
 elif [[ -f "$file" ]]; then
  [[ -x "$file" ]] || chmod u+x "$file"
  printf '%s\n' "$file"
 else printf '%s\n' "$exe"; fi
}
export FFMPEG=${FFMPEG:-$(rpp_bin ffmpeg)}
export FFPROBE=${FFPROBE:-$(rpp_bin ffprobe)}
