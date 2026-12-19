# Viral RPP

**De una nota de RPP al video para redes.** Este skill de Codex guía la revisión de fuentes, propone aperturas, prepara un guion con tiempos y produce videos con narración, subtítulos, efectos y cierre institucional.

![Cinco planos del monito de Miraflores, desde el primer plano hasta el cierre de RPP](docs/miraflores.jpg)

[Instalar](docs/instalacion.md) · [Probar sin créditos](#prueba-local) · [Guía de edición](docs/edicion.md) · [Producción técnica](references/produccion.md) · [Presentación interactiva](Viral-RPP-Presentacion.html)

> **Para conocer el flujo en cinco minutos**, descarga [la presentación HTML](Viral-RPP-Presentacion.html) con el botón de descarga de GitHub y abre el archivo en tu navegador. Incluye los dos videos y funciona sin conexión. GitHub puede omitir la vista previa por el tamaño del archivo.

## Instalación desde Codex

Copia esta línea en un chat con acceso a GitHub y al equipo local.

```text
Instala https://github.com/ppetitv/viral-rpp con bash instalar.sh y verifica la prueba de montaje.
```

Codex debe clonar el repositorio privado y ejecutar el [instalador](instalar.sh) desde su raíz. Este prepara Python, Canvas, FFmpeg y ffprobe, y genera un video de prueba sin créditos. Si solo pegas la URL, Codex podría preguntarte qué deseas hacer. Necesitas acceso al repositorio y aceptar los permisos de tu equipo cuando correspondan. [Requisitos, compatibilidad y recuperación](docs/instalacion.md).

## Primera historia en Codex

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

| Paso | Tu decisión | Resultado que debes revisar |
|---|---|---|
| 1. Origen | Nota, guion, tema o audio | Fuentes, fecha de corte y límites de verificación |
| 2. Configuración | Vertical u horizontal, Director o Automático y duración | Encuadre y tiempos |
| 3. Guion | Elegir una apertura o conservar el texto | Tiempos, locución, imagen, rótulos y sonido |
| 4. Material | Aportar archivos, buscar en rpp.pe o ilustrar | Créditos, permisos y recreaciones identificadas |
| 5. Voz | [Terry, voz local, audio propio o pieza visual](references/locucion.md) | Pronunciación, ritmo y duración real |
| 6. Montaje | Revisar la primera versión | Cámara, contraste, gestos, FX, subtítulos y cierre |
| 7. Entrega | Aprobar o pedir cambios por segundo | MP4 mezclado, versión de voz, portada, SRT y pistas |

**Director** permite aprobar guion y voz. **Automático** avanza sin esas pausas. Ningún modo publica en redes. El equipo editorial decide cuándo difundir el contenido.

## Cómo se escribe el guion

La [guía de escritura audiovisual](references/guion.md) muestra cómo elegir tres aperturas, enlazar la primera frase con la segunda y revisar el ritmo de lectura. Incluye ejemplos de dengue y Miraflores. Los textos literales y las grabaciones definitivas se conservan.

## Si falta la clave de ElevenLabs

Tras aprobar el guion, Viral RPP ofrece [cinco alternativas](references/locucion.md). Puedes usar el navegador, probar una voz local, configurar la API, aportar tu audio o continuar con texto y FX. **Computer Use puede consumir más tokens de GPT y tardar más que la API directa.** La generación web también consume créditos de ElevenLabs. Si ya entregaste un audio definitivo, se conserva sin pedir otra elección.

## Dos ejemplos para revisar

### Miraflores · V4

[Ver la V4 con audio · 36,005 s](references/monito-v4.mp4) · [Guion de diez planos](references/monito-v4.md) · [Cómo dirigir la narración](references/guion.md#miraflores-v4)

La primera pregunta se responde con la explicación de Serfor. A los 14 segundos, una palta mordisqueada sitúa al espectador dentro de la casa. En 00:22 cambia la pregunta. Escucha la pausa y observa cuándo aparecen la fecha y la respuesta. La V4 conserva la cámara y la animación articulada de la V3.3. El ejemplo corresponde al 18 de diciembre de 2026.

### Miraflores · V3.3 · Referencia sonora anterior

[Descargar el video de 34,273 s](references/monito-v33.mp4) · [Consultar la nota de origen](https://rpp.pe/lima/actualidad/que-se-sabe-del-paradero-del-monito-que-ingreso-a-viviendas-de-vecinos-de-miraflores-serfor-responde-noticia-1723413)

Escucha los apoyos sobre el cable en 00:06, observa la mirada y el agarre en 00:09 y sigue la cola entre las hojas en 00:24. Los registros periodísticos conservan sus gestos originales. La animación se aplica a los planos ilustrados.

### Prevención del dengue · V7.3.1

![Secuencia de prevención del dengue con macetas, agua y medidas de protección](docs/dengue.jpg)

[Descargar el video de 50,913 s](references/editorial-v731.mp4) · [Ver doce encuadres](references/editorial-v731.jpg)

Compara el cepillado en 00:04, el vaciado en 00:39 y el volteo en 00:44. La locución aportada fija el montaje. Los objetos se mueven en capas independientes y los efectos siguen los contactos.

Los dos MP4 son copias de proyección. Los ejemplos documentan decisiones editoriales de su fecha. Antes de reutilizar información comprueba su vigencia.

## Prueba local

Tras instalar las dependencias, desde la raíz del repositorio ejecuta

```bash
bash ejemplos/prueba.sh
```

En la carpeta nueva de `salida/`, abre `final.mp4`. Debes ver un recorte, un titular y el cierre, y escuchar tres efectos. La pista de narración de esta prueba es silenciosa. No se envía texto a ElevenLabs. El ejemplo usa una imagen plana para verificar el motor en ocho segundos. Una producción completa requiere preparar las capas de cada plano.

## Para el equipo de producción

- [Guía editorial, prompts y ejemplo de guion](docs/edicion.md)
- [Instalación, configuración de Terry y solución de problemas](docs/instalacion.md)
- [Definición del skill](SKILL.md) y [dirección de arte](references/editorial.md)
- [Plan de montaje y sonido](references/produccion.md), [control de color](references/color.md) y [JSON de prueba](ejemplos/plan.json)

Editorial Collage es el estilo disponible. El motor combina profundidad, microanimaciones y sonido híbrido. Genera cinco texturas locales sin iMovie. Las grabaciones específicas requieren archivos autorizados. La presentación y los videos muestran el acabado de referencia. El repositorio no contiene los proyectos de edición completos de estas piezas.

## Uso interno

La marca, el material periodístico, las voces y los ejemplos conservan sus derechos respectivos. El acceso al repositorio no autoriza su redistribución. Las fuentes incluyen sus licencias [Inter Tight](assets/fonts/InterTight-OFL.txt) y [Roboto Condensed](assets/fonts/RobotoCondensed-OFL.txt). Guarda cada producción fuera del repositorio y no subas claves, grabaciones de trabajo ni datos de fuentes protegidas.
