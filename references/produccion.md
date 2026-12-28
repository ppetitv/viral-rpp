# Producción local

Define S como ruta absoluta de la carpeta scripts del skill. Ejecuta desde una carpeta de versión nueva, con rutas entre comillas. No guardes insumos ni resultados dentro del skill.

## Terry

Usa la voz ulJB4yAMefhHYn0FWgGy. Modelo de partida eleven_multilingual_v2, idioma es. El editor configura en su Terminal con `python3 "$S/voz.py" configurar` una sola vez por usuario. Entrada oculta. Guarda texto plano privado en ~/.config/viral-rpp/elevenlabs.key con permisos 600. ELEVENLABS_API_KEY tiene prioridad. Nunca pedir claves por chat ni copiarlas al proyecto. Para rotar repite configurar. Usa una cuenta habilitada para Terry y para publicación comercial de RPP. Configura permisos de síntesis y límite de créditos desde ElevenLabs.

- `python3 "$S/voz.py" estado` indica presencia local, sin comprobar saldo ni acceso.
- Escribe solo el texto aprobado en guion.txt. Ejecuta `python3 "$S/voz.py" generar guion.txt`. Agrega --simular para preparar sin consumo. La llamada envía el texto a ElevenLabs y guarda MP3 y JSON de alineación. Usa alignment.characters y character_start_times_seconds para segmentar y escucha las pausas. Si faltan marcas, alinea con la grabación.
- Para cambios de interpretación usa --tono dinamico, periodistico o conversacional. Para otra lectura del mismo texto usa --toma 2 y siguientes. Guarda en el proyecto cuál se aprobó. Si se corta la conexión comprueba historial antes de repetir. Evita duplicar cargos. No expongas tokens en diagnósticos.

## Montaje

Usa Bash en macOS o Linux. En Windows prepara las dependencias dentro de WSL con Linux y usa rutas de ese entorno. El flujo no está diseñado para PowerShell nativo. Se necesita Node moderno con Array.findLastIndex, @napi-rs/canvas, FFmpeg con libx264 y AAC, ffprobe, Python 3 con NumPy y Pillow con FreeType y fuentes variables, y compilador C++17. Usa Clang con libdispatch en macOS y g++ con OpenMP en Linux. Para usar el modo C++ estándar configura RPP_PORTABLE=1 y CXX=c++. Si falta el módulo gráfico usa `npm install --prefix . @napi-rs/canvas@1.2.1` en la carpeta del proyecto. Ajusta NODE_PATH, PYTHON y FFMPEG si hace falta.

### Tipografía y marca

scripts/tipografia.py busca Helvetica Neue Condensed Black por nombre de familia y variante, incluida la colección de macOS. RPP_HELVETICA permite indicar la ruta absoluta a un TTF, OTF o TTC local autorizado. No distribuir Helvetica con el paquete. Si no está disponible usa Roboto Condensed Black de assets/fonts sin descargar archivos. Inter Tight 650 siempre procede del paquete. Respeta las licencias OFL incluidas. Para homogeneizar equipos con y sin Helvetica se puede forzar Roboto Condensed con RPP_FORCE_FALLBACK=1. Adjunta tipografia.json a los editables. Ver un MP4 ya producido no requiere fuentes instaladas. Respeta la marca plana incluso si se añaden filtros al montaje posterior.

### Editorial Collage V7.3.1

Crea plan.json con espacial en true para ambas proporciones. Ejemplo para 12 s con dos estaciones de cámara. Reemplaza archivos, tiempos, títulos, efectos y posiciones según el guion.

```json
{"formato":"vertical","espacial":true,"portada":0.45,"escenas":[
 {"inicio":0,"titulo":"TAPA BIEN","capas":[["ciudad.png",760,140,-1050,5500],["papel-rasgado.png",200,-110,-1250,5200,-12],["sombra.png",30,410,-15,790],["balde.png",0,70,0,620],["tapa.png",0,-110,15,620,0,0,0,0,{"sombra":8,"claves":[[0,0,-500,-10,1,0],[0.15,0,-330,-6,1,1],[0.6,0,0,0,1,1]]}],["hojas.png",750,40,530,480]],"fx":[{"desde":2.1,"tipo":"tapa","intencion":"Encaje de la tapa"}]},
 {"inicio":3.5,"titulo":"BEBEDERO","capas":[["sombra.png",0,280,-15,760],["bebedero.png",0,0,0,610]],"fx":[{"desde":0.65,"tipo":"agua","intencion":"Movimiento del agua","duracion":0.52}]}
]}
```

Trabaja por separado en vertical (1080 × 1920) y horizontal (1920 × 1080). Previsualiza con ANCHO=270 o 480 respectivamente. Los centros sucesivos distan 1500 o 2360 píxeles. Cada capa usa [archivo PNG transparente, x, y, profundidad, ancho, giro, desplazamientoX, desplazamientoY, giroAdicional, opciones]. El origen local es el centro. Positivos hacia derecha, abajo y cámara. El motor ordena por profundidad. Evita recortes abruptos en los bordes del paisaje. Extiende los fondos compartidos hasta cubrir el recorrido. arte es opcional y solo sirve para un fondo limpio lejano. Incluye al menos una capa por escena.

Elige rotulo [x,y,ancho,ángulo] para ubicar el titular. En horizontal, si omites rotulo el motor desplaza el grupo principal 275 px a la derecha (profundidades de −200 a menos de 450). Para controlar todas las posiciones explícitamente declara rotulo. Ajusta los segundos de movimiento y el encuadre según la locución.

La cámara interpola trayectorias entre escenas. Para dirigirla usa camara con puntos [fracción del plano, x local, y, z, zoom, inclinación, giro horizontal, alabeo]. Usa zoom positivo, ángulos pequeños y tiempos estrictamente crecientes. Por ejemplo [[0.12,-80,-60,120,1,0,0,0],[0.78,65,90,-210,1,0,0,0]]. Reserva medio segundo para enlazar con el cierre y los últimos 4,913 s para la placa. En montaje espacial, toda clave explícita debe quedar estrictamente antes del inicio de la transición (`duración total − 4,913 − 0,38 s`). Por ejemplo, con 12 s de audio el límite es 6,707 s. El productor lo valida antes de compilar/renderizar e identifica plano, clave, segundo y límite si invade esa transición. También puedes comprobarlo desde la carpeta de la versión con `node "$S/editorial.cjs" 12 --validar-camara` (sustituye 12 por la duración real de la locución). Adelanta la clave sin modificar la placa; los ajustes automáticos de planos breves se conservan. Usa pantalla en true en las opciones de una capa solo para elementos ligados al encuadre, con salida completa antes del cambio de escena. desenfoque fija el desenfoque en píxeles. Los planes anteriores sin espacial conservan sus modos de montaje.

### Control por capa en V7.3.1

En escenas espaciales, el décimo campo opcional de cada capa es un objeto con sombra (desplazamiento en píxeles, 0 la desactiva) y claves. Cada clave contiene [fracción del plano, delta X, delta Y, giro adicional en grados, escala, opacidad]. Usa dos o más claves en orden creciente entre 0 y 1. La escala debe ser positiva y la opacidad va de 0 a 1. El motor interpola suavemente y mantiene los extremos. Los cambios se suman al desplazamiento y giro generales. Para un giro con pivote, centra el eje en un lienzo transparente. Para ocultar una capa antes o después del gesto, añade claves con opacidad cero. Ajusta las claves a la duración de la frase y deja terminar la última acción antes del enlace al cierre.

Para clips en movimiento, compón el metraje real a tiempo original sobre el render mediante FFmpeg con máscaras y movimiento, conservando subtítulos, logo y placa en primer plano. El motor base lee imágenes. Copia scripts y assets al proyecto para añadir capas o acciones complejas. Conserva el cierre y el índice temporal final.

Escribe sub.json con filas [inicioEnSegundos, línea1, línea2Opcional]. Ejemplo [[0.1,"¿Cuánto consumes?"],[2.3],[3.5,"Revisa tu recibo."]]. Las filas sin texto indican pausa. Incluye el cierre hablado. Si hay música y efectos específicos mezcla previamente en sonido/base.wav estéreo PCM 16 bit 44100 Hz a nivel de fondo. En su ausencia se genera la base de servicio.

### Efectos por acción

Incluye fx en cada escena nueva. Cada evento indica desde en segundos respecto al inicio de la escena, tipo, intención, duración en segundos, nivel relativo (0 a 3) y pan (−1 izquierda, 1 derecha). También se admite fx en la raíz con tiempo absoluto en lugar de desde, por ejemplo para el cierre. Evita duplicar eventos entre ambos niveles.

```json
{"inicio":3.98,"titulo":"VACÍA","fx":[{"desde":0.24,"tipo":"agua","intencion":"Seguir el chorro al inclinar el plato","duracion":0.56,"nivel":0.85,"pan":0.2},{"desde":0.96,"tipo":"cepillo","intencion":"Marcar las pasadas sobre la cerámica","duracion":0.78}]}
```

El mezclador sintetiza gota, agua, cepillo, tela, spray, tapa, apoyo, tic, clic, acento, papel, paso (barrido de cámara) zumbido, pisada, agarre y hojas. Usa silencio con intención explícita para una pausa. Para otro material usa tipo archivo con archivo WAV PCM 16 bit a 44100 Hz y duración explícita. Sin eventos los planes antiguos conservan el patrón anterior. Si sonido/base.wav contiene solo música, indica baseIncluyeFX en false en la raíz para sumar los efectos. Por defecto la base externa ya incluye efectos. Revisa sonido/Cues.json, sonido/Efectos.wav y sonido/Mezcla.wav. Comprueba que los acentos coincidan con el contacto y que se entienda cada palabra.

Ejecuta `ANCHO=270 bash "$S/producir.sh" "voz.mp3"` en una copia de trabajo para revisar composición y luego `bash "$S/producir.sh" "voz.mp3"` a tamaño completo. El montaje usa el audio como reloj. Con MP3 de 44,1 kHz se copia la pista de voz directamente. Para otras entradas revisa el redondeo al convertir la frecuencia.

## Entrega

Aplica el [control de color de todos los estilos](color.md). En Editorial Collage lee también contraste.json, revisa los cruces y corrige las coincidencias de luminosidad. Inspecciona portada, inicio, movimientos, rótulos, sincronía, pausas, contraste, márgenes e iconos del cierre. Escucha voz y mezcla. Compara duraciones y pistas con ffprobe. Corrige fallos antes de entregar. Adjunta final.mp4 en 1080 × 1920 vertical o 1920 × 1080 horizontal, solo-voz.mp4, portada.jpg, subtitulos.srt, sonido/Voz.wav, guion cronometrado, storyboard, archivos editables y fuentes con fecha y enlaces. Redacta textos y títulos específicos para Instagram, TikTok, Facebook y YouTube. Identifica cualquier limitación o revisión pendiente.

## Validación de audio en todas las versiones

Desde el proyecto ejecuta python3 scripts/control_fx.py antes del montaje y python3 scripts/control_fx.py /ruta/a/ffmpeg final.mp4 después del último cambio. Usa la ruta del skill si no copiaste los scripts. producir.sh integra ambas pruebas. Para montajes propios conserva sonido/Voz.wav, Mezcla.wav y Efectos.wav alineados en PCM 16 bit 44100 Hz con mezcla y FX estéreo. Para base.wav con FX incluidos aporta el aislado real en sonido/FX-base.wav. Con base musical sin efectos indica baseIncluyeFX falso. Solo para una petición expresa de voz sola indica soloVoz verdadero en plan.json.

Cada escena requiere fx locales o eventos absolutos, con intencion. Distingue paso (barrido) de pisada (contacto). Ajusta gananciaFX y nivel por evento escuchando la mezcla. Control-FX.json registra segundo, intención y RMS en dBFS por ventana. Las medidas de energía y correlación detectan posibles omisiones, pero sonidos simultáneos pueden enmascararse. Escucha el archivo exportado y verifica que se distingan las acciones previstas sin tapar la voz.


## Acabado sonoro

En el motor estándar usa tipo archivo en entregas finales. Ejemplo de evento local con un WAV previamente editado y autorizado

```json
{"desde":0.26,"tipo":"archivo","archivo":"sonido/roce.wav","intencion":"Roce de la hoja al abrirse","duracion":0.48,"nivel":0.9,"pan":-0.12}
```

Los efectos básicos de maqueta de los ejemplos anteriores y la música de pulsos solo se habilitan con maqueta=true. Identifica la exportación como prueba. Para música autorizada usa base.wav sin efectos con baseIncluyeFX=false. Para edición personalizada conserva los stems, documenta fuentes y ejecuta control_fx.py sobre el MP4. Compara con y sin FX, escucha consonantes, silencios, repeticiones, perspectiva y cola de cada transición. Evita musicalizar cada gesto.

## Diseño sonoro híbrido V3.3

El mezclador necesita Python y NumPy. El control del MP4 requiere FFmpeg. Usa rutas relativas al proyecto. Las cinco texturas siguientes funcionan sin red, API ni aplicación de edición. Se admiten en el máster tras escucharlas. Los antiguos efectos de maqueta siguen restringidos a pruebas.

| Tipo | Aplicación | Tratamiento |
|---|---|---|
| aire | cámara o cola | barrido de bandas filtradas y paneo progresivo |
| cable | tensión de apoyo | resonancias amortiguadas y ligeramente irregulares |
| cuerpo | madera o entrada gráfica | refuerzo grave breve |
| follaje | cruce de hojas | ráfagas de fricción independientes |
| roce | contacto de superficies | textura breve de espectro más oscuro |

Ejemplo para fx de una escena. Ajusta los tiempos al contacto visible. El parámetro db fija el RMS de partida de cada textura antes del nivel y del bus.

```json
[{"desde":0.15,"tipo":"roce","duracion":0.14,"db":-32,"pan":-0.12,"intencion":"Contacto de la pata"},{"desde":0.18,"tipo":"cable","duracion":0.24,"db":-35,"pan":-0.12,"intencion":"Tensión amortiguada"}]
```

Para detalles reconocibles usa archivos WAV autorizados del proyecto, luego grabaciones públicas verificadas como CC0. Conserva URL, autor, licencia, fecha y edición. Verifica aparte la redistribución de pistas aisladas. Descarta voces identificables y grabaciones de procedencia incierta. Si falta un recurso específico, considera ElevenLabs SFX solo con acceso y gasto autorizados. No extraigas muestras del video de referencia ni uses bancos del sistema como requisito. El ambiente recreado no debe presentarse como evidencia.

En el cable alterna apoyos y deja silencios. Al acercarte a la rama mezcla la fricción con un cuerpo grave breve. Reduce capas durante testimonios. Reserva aire para cambios de perspectiva relevantes. Escucha primero los FX y después la mezcla completa, también en mono. Comprueba presencia sin tapar consonantes, transitorios sin saturar y salidas naturales. Ajusta los niveles a la voz de cada pieza.
