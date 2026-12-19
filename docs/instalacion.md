# Instalar Viral RPP

[Volver al inicio](../README.md) · [Guía para editores](edicion.md)

Para revisar los ejemplos basta con descargar el HTML y abrirlo en un navegador. Para trabajar con el skill necesitas Codex y acceso de lectura al repositorio privado. Usa una terminal Bash. En Windows ejecuta los comandos dentro de Ubuntu en WSL y abre el proyecto desde el mismo entorno que utiliza Codex.

## Opción recomendada · Un mensaje

```text
Instala https://github.com/ppetitv/viral-rpp con bash instalar.sh y verifica la prueba de montaje.
```

El acceso es privado. Inicia sesión en GitHub con una cuenta autorizada. Git y Bash deben estar disponibles para clonar y ejecutar el instalador. Si Git no está disponible, descarga el ZIP desde GitHub, descomprímelo y pide a Codex que ejecute `bash instalar.sh` en esa carpeta.

El asistente trabaja en un clon temporal. El instalador crea `~/.agents/skills/viral-rpp`, prepara un entorno Python privado, descarga NumPy, Pillow y los paquetes npm fijados en package-lock.json. Prefiere FFmpeg y ffprobe del sistema y ofrece binarios locales para arquitecturas compatibles. Revisa el compilador y genera una prueba de ocho segundos. El resultado esperado es «3 eventos verificados» y la ruta de final.mp4. Abre un chat nuevo y escribe `$viral-rpp`. Si hace falta reinicia Codex.

- **macOS** usa herramientas de línea de comandos de Apple y Homebrew si faltan Python o Node. Si faltan las herramientas de Apple, completa la ventana de instalación y reintenta.
- **Debian, Ubuntu y WSL** usan apt para paquetes ausentes. El sistema puede pedir contraseña local. En distribuciones antiguas puede hacer falta una versión más reciente de Node o Python.
- **Otras distribuciones** deben proporcionar los requisitos mediante su gestor local. El script indica qué falta.
- **Instalación anterior**. Si detecta una copia previa desde otra ruta, se detiene para preservarla. No se guardan claves ni se configura ElevenLabs automáticamente.
- **Diagnóstico**. Si falla una instalación nueva, revisa la ruta de respaldo indicada y corrige el error antes de reintentar. Para probar en una carpeta alternativa usa `VIRAL_RPP_DEST="/ruta/absoluta/viral-rpp" bash instalar.sh`. Esa ruta no se registra sola en Codex.

## Alternativa manual

### 1. Instalar herramientas de producción

El montaje usa Node.js 20 o posterior con npm, Python 3.11 o posterior con entornos virtuales, FFmpeg con H.264 y AAC, ffprobe, Git y un compilador C++17. Necesitas acceso a internet para instalar paquetes, consultar fuentes o utilizar servicios de voz e imagen.

**macOS** con Homebrew. Si ya tienes las herramientas de línea de comandos de Apple puedes omitir la primera línea.

```bash
xcode-select --install
brew install git node python ffmpeg
```

**Ubuntu y WSL** con Ubuntu. Comprueba las versiones antes de seguir. Si el repositorio de tu distribución ofrece Node anterior a 20, instala una versión LTS compatible desde [Node.js](https://nodejs.org/).

```bash
sudo apt update
sudo apt install git build-essential python3 python3-venv ffmpeg nodejs npm
```

```bash
node --version
python3 --version
ffprobe -version
ffmpeg -encoders 2>/dev/null | grep -E 'libx264| aac '
c++ --version
```

### 2. Instalar el skill

Usa la cuenta de GitHub que tiene acceso. Esta instalación utiliza la carpeta de skills del equipo. Si ya existe una copia en esa ruta, revisa la sección de actualización antes de continuar.

```bash
mkdir -p "$HOME/.agents/skills"
git clone https://github.com/ppetitv/viral-rpp.git "$HOME/.agents/skills/viral-rpp"
cd "$HOME/.agents/skills/viral-rpp"
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm ci --ignore-scripts --no-audit --no-fund
bash ejemplos/prueba.sh
```

Si tu entorno usa otra carpeta para skills, adapta la ruta en todos los comandos. Abre una conversación nueva de Codex, selecciona Viral RPP o escribe `$viral-rpp`. Para una primera prueba pide únicamente el guion. Cada editor debe usar una carpeta de producción separada.

## 3. Configurar Terry cuando se requiera síntesis

Consulta las [cinco rutas de locución](../references/locucion.md) si no tienes clave. Computer Use puede consumir más tokens de GPT que la API, además de créditos de ElevenLabs.

Si aportas una locución final, omite este paso. Para generar voz desde texto, utiliza una clave propia con acceso a síntesis y a la voz [Terry](https://elevenlabs.io/voices/ulJB4yAMefhHYn0FWgGy). Usa el panel de tu cuenta de ElevenLabs para crear la clave. El inicio de sesión en el navegador por sí solo no configura el script.

```bash
S="$HOME/.agents/skills/viral-rpp/scripts"
python3 "$S/voz.py" configurar
python3 "$S/voz.py" estado
```

Pega la clave en la terminal con entrada oculta. Se guarda en texto plano con permisos privados en `~/.config/viral-rpp/elevenlabs.key`. Si el equipo inyecta `ELEVENLABS_API_KEY`, esta variable tiene prioridad. No pegues claves en Codex, guiones o incidencias. El comando de estado solo comprueba la presencia de una clave.

En la carpeta de la historia, crea `guion.txt` con la locución aprobada, sin acotaciones ni marcas de tiempo. Prueba el comando sin consumo.

```bash
python3 "$S/voz.py" generar guion.txt --tono periodistico --simular
```

Solo con el texto aprobado y presupuesto disponible, quita la opción de simulación. Esta llamada envía el texto a ElevenLabs y puede consumir créditos.

```bash
python3 "$S/voz.py" generar guion.txt --tono periodistico --toma 1
```

Los tonos son `normal`, `periodistico`, `dinamico` y `conversacional`. Conserva el MP3 y el JSON. Reutiliza la toma en las correcciones visuales.

## 4. Actualizar

```bash
cd "$HOME/.agents/skills/viral-rpp"
git status --short
```

Si instalaste automáticamente, la copia de ejecución no incluye Git. Pide a Codex que pruebe la versión nueva en una carpeta alternativa y preserve la anterior fuera de las carpetas de skills antes de reinstalar en la ruta definitiva. No muevas un entorno virtual para reutilizarlo.

Si es un clon limpio, ejecuta `git pull --ff-only`, vuelve a instalar las dependencias del paso 2 y repite la prueba. Si instalaste desde ZIP, conserva una copia de respaldo fuera del directorio de skills y clona en una ruta libre. No sobrescribas cambios locales.

## Diagnóstico

| Síntoma | Qué comprobar |
|---|---|
| GitHub devuelve 404 | Cuenta activa y acceso al repositorio privado |
| Codex no encuentra el skill | La carpeta contiene SKILL.md directamente y el entorno de Codex coincide con el de instalación |
| Falta canvas | Ejecuta npm install en el clon y en el sistema donde renderizas |
| Faltan Pillow o NumPy | Comprueba la carpeta .venv y la variable PYTHON |
| Error de FFmpeg | Revisa los codificadores o proporciona FFMPEG con la ruta al ejecutable |
| Tipografía diferente | Sin Helvetica Neue Condensed Black se usa Roboto Condensed Black. Comprueba tipografia.json |
| Error de voz | Comprueba permisos de síntesis, acceso a Terry, saldo y variables de entorno. No compartas la clave |
| Fallo del control FX | Revisa intención, tiempos, niveles y que el archivo final lleve la mezcla correcta |

La prueba local se ejecutó en macOS. Linux y WSL requieren validación en el equipo de destino. El render usa Bash y no funciona directamente en PowerShell.
