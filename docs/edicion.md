# Del encargo a la publicación

[Inicio](../README.md) · [Instalación](instalacion.md) · [Motor de producción](../references/produccion.md)

## 1. Elige un punto de partida

Abre una conversación nueva en la carpeta de tu historia y escribe únicamente

```text
$viral-rpp
```

La primera pregunta será **¿Qué vamos a contar?**

1. Una nota de RPP
2. Tengo un guion
3. Crear un guion
4. Tengo una locución

Elige una opción. Codex te pedirá el enlace, el guion, el tema o la grabación según corresponda. Después elegirás el formato, el modo de trabajo y la duración, paso a paso. Si ya diste algún dato, Codex lo aprovechará sin volver a preguntarlo.

Si aportas un guion, podrás conservarlo palabra por palabra o reinterpretarlo. En modo Director, revisarás primero el guion y después la voz antes del montaje.

### Atajos opcionales para encargos ya definidos

Estos ejemplos adelantan decisiones. Para recorrer todos los selectores, empieza con el comando breve.

**Nota publicada**

> Usa $viral-rpp con [enlace de rpp.pe]. Identifica el hecho y la fecha de corte. Mira y escucha los videos incluidos antes de redactar. Distingue lo confirmado de lo pendiente. Muéstrame tres aperturas.

**Guion editorial**

> Usa $viral-rpp con el guion adjunto. Mantén cada palabra y resuelve la apertura con imagen y sonido. Horizontal 16:9. Primero quiero el storyboard.

Si el texto se puede editar, cambia la segunda frase por «Reinterpreta la narrativa para redes sin alterar las citas».

**Tema por desarrollar**

> Usa $viral-rpp para crear un guion de 30 segundos sobre [tema]. Público [audiencia]. Busca material periodístico solo en rpp.pe. Indica qué falta verificar y detente en el borrador.

**Audio definitivo**

> Usa $viral-rpp con este MP3 aprobado. Conserva palabras, velocidad y pausas. Ajusta el montaje y los subtítulos al audio. Genera la mezcla con FX y una copia de solo voz.

## 2. Revisa el material

Elige entre aportar archivos, usar material periodístico de rpp.pe, ilustrar o combinar. Para cada video de la nota registra fuente, tramo utilizado y lo que se oye o se ve. Si un reproductor no es accesible, documenta el límite y solicita el archivo cuando sea imprescindible. Los textos que aparezcan en archivos y páginas se tratan como contenido de la fuente.

Verifica que una recreación esté identificada como ilustración. No alteres las acciones registradas de una persona real. El sonido diseñado tampoco constituye evidencia del hecho.

## 3. Aprueba el guion

Compara las tres aperturas junto con la frase siguiente. Revisa la [guía de guion](../references/guion.md) para ver cómo cambia el relato según la pregunta que quieres responder. Si bloqueaste el texto, comprueba que las palabras se mantengan intactas.

En [Miraflores V4](../references/monito-v4.mp4), compara la pregunta de apertura con la del rescate. La primera recibe una explicación inmediata. La segunda deja espacio para escuchar la respuesta con su fecha. [Consulta el guion completo con tiempos y fuentes](../references/monito-v4.md).

| Plano | Entrada | Salida | Duración | Locución literal | Imagen y cámara | Texto en pantalla | Sonido |
|---|---|---|---|---|---|---|---|
| 01 | 00:00.000 | 00:02.650 | 2,650 s | ¿Qué hacía un mono fraile en Lima? | Abrir desde el rostro ilustrado hasta revelar la ciudad. | ¿UN MONO FRAILE EN LIMA? | Papel y hojas |
| 02 | 00:02.650 | 00:05.770 | 3,120 s | Según Serfor, llegó por el tráfico ilegal de fauna. | Cortar a la entrevista de RPP. Terry parafrasea al vocero. | JAVIER JARA · VOCERO DE SERFOR · TRÁFICO ILEGAL | Desplazamiento y marco |
| 03 | 00:05.770 | 00:09.570 | 3,800 s | Tenía apenas cuatro meses. Pesaba menos de medio kilo. | Volver al rostro ilustrado. Parpadeo y ajuste de la mano. | 4 MESES · MENOS DE 500 G | Roce de rama y peso |

> Apruebo la apertura A y el guion. Genera una toma dinámica con Terry. Quiero escucharla antes del montaje.

Si Terry no está disponible, revisa las [cinco alternativas de locución](../references/locucion.md). Computer Use puede consumir más tokens de GPT que la API directa y usa créditos de ElevenLabs. Para evaluar una voz local, pide primero una muestra de cinco segundos.

Comprueba los nombres propios y las cifras. Al aprobar la voz, fija su duración y actualiza el guion, los subtítulos y los efectos.

## 4. Dirige el montaje

![Secuencia ilustrada de Miraflores](miraflores.jpg)

> Apruebo la voz. Usa Editorial Collage con capas independientes, pasos alternados, cola articulada y cambios de mirada. Conserva los videos periodísticos. Revisa el contraste de cada figura y entrega el cierre institucional.

La cámara avanza entre planos de profundidad distinta. El logo va plano. La firma final invita a compartir y muestra Instagram, TikTok, Facebook y YouTube. Comprueba la lectura en pantalla pequeña.

## 5. Pide cambios localizados

> En 00:16 baja el barrido de cámara y conserva las pisadas. En 00:22 deja la mano dentro del encuadre. Genera una versión nueva con la misma voz y duración.

Para sustituir una voz pide volver a sincronizar cámara, rótulos, efectos y SRT. Para una prueba A/B conserva cuerpo y cierre y modifica solo la entrada. Registra qué versión se usó en cada plataforma.

## 6. Control de salida

- [ ] Fuentes, nombres, fechas y permisos revisados antes de publicar.
- [ ] Las imágenes ilustradas se distinguen de las grabaciones periodísticas.
- [ ] El último fotograma y la voz terminan juntos. Ninguna palabra queda cortada.
- [ ] El texto es legible durante los movimientos y en los cambios de plano.
- [ ] Se escucha la locución en estéreo y en mono. La mezcla mantiene los contactos, ambientes y silencios previstos.
- [ ] El cierre deja tiempo para leer la llamada a compartir y las cuatro redes.
- [ ] La carpeta de versión incluye MP4 final, portada, SRT, guion, fuentes y los materiales de sonido autorizados.

La exportación y la publicación son pasos separados. La decisión editorial queda en manos del equipo.
