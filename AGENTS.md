# Instalación de Viral RPP en Codex

Si el usuario pide instalar el skill o completar sus dependencias, ejecuta el flujo completo. Si solo comparte un enlace sin intención clara, pregunta si quiere instalarlo o consultar la documentación. No instales nada al pedir una revisión.

1. Comprueba acceso a ppetitv/viral-rpp. Trabaja desde un clon temporal de la rama main o una copia de confianza. Revisa instalar.sh, scripts/entorno.sh y los manifiestos antes de ejecutarlos. No pidas tokens por chat.
2. Comprueba si existe viral-rpp en ~/.agents/skills o en ${CODEX_HOME:-$HOME/.codex}/skills. Conserva cualquier copia existente. Si acabas de copiar el paquete completo mediante el instalador de skills, ejecuta instalar.sh desde esa misma copia. La presencia de SKILL.md por sí sola no verifica las dependencias.
3. Ejecuta `bash instalar.sh` desde la raíz. En Windows trabaja en WSL con Codex dentro de Linux. Respeta permisos de red, carpetas y administrador. Si falta una herramienta, usa el gestor de paquetes del equipo con autorización y reintenta. No instales gestores de terceros por descarga directa.
4. Comprueba salida exitosa, final.mp4, subtitulos.srt y sonido/Control-FX.json en la carpeta de prueba indicada. No uses ElevenLabs ni generes cargos en la prueba.
5. Informa la ruta, resultado y cualquier paso pendiente. Sugiere un nuevo chat con $viral-rpp. Si no aparece, reinicia Codex. Para uso editorial, abre una carpeta de trabajo externa al skill.
