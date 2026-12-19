# Locución en Viral RPP

Define S como la ruta absoluta a scripts. Trabaja en una carpeta nueva por versión. Consulta [producción](produccion.md) para preparar guion.txt, configurar Terry y obtener las marcas de tiempo. Si solo se pide el guion, detente en esa etapa.

## A · ElevenLabs en el navegador

**Computer Use puede consumir más tokens de GPT y tardar más que la API directa.** La generación consume también créditos de ElevenLabs. El costo varía según las acciones y los reintentos. Evita prometer importes. Verifica que el navegador esté disponible y que el texto esté autorizado para enviarse al servicio. El editor inicia sesión en su cuenta y resuelve cualquier verificación. No solicites credenciales en el chat.

Una vez elegida la ruta, abre [Text to Speech](https://elevenlabs.io/app/speech-synthesis/text-to-speech), comprueba la cuenta, el saldo y [Terry](https://elevenlabs.io/voices/ulJB4yAMefhHYn0FWgGy). Pega solo el guion hablado aprobado, revisa el consumo indicado y genera una vez. Ante una interrupción revisa el historial antes de repetir. Descarga y escucha el archivo, mide su duración y alinea las frases. No compres créditos ni sustituyas la voz. Si falta el acceso, ofrece otra ruta. El navegador no evita los límites de la cuenta.

## B · Muestra local para revisión

La calidad puede ser inferior a ElevenLabs. Se utiliza una voz española instalada de macOS con say, o espeak-ng si está disponible en Linux o WSL. No se imita la voz de Terry. Si falta el motor, explica la limitación y ofrece instalarlo o cambiar de ruta. Comprueba los derechos de la voz antes de publicar. Usa una carpeta de versión nueva para evitar sobrescrituras.

```bash
source "$S/entorno.sh"
python3 "$S/alternativas.py" muestra guion.txt
```

Escucha muestra-local.wav, de hasta cinco segundos. En Director espera aprobación antes de generar la lectura completa con `python3 "$S/alternativas.py" local guion.txt`. En Automático comprueba primero la muestra. Revisa que voz-local.wav no esté vacío, tenga voz audible y conserve el texto. Permite reemplazar el borrador por Terry y reajustar los tiempos.

## C · API de ElevenLabs

Configura la clave con entrada oculta desde una terminal del editor. No la solicites en el chat, no la imprimas y no la guardes en el proyecto. La variable ELEVENLABS_API_KEY tiene prioridad sobre el archivo local.

```bash
python3 "$S/voz.py" configurar
python3 "$S/voz.py" estado
python3 "$S/voz.py" generar guion.txt --simular
```

Estado y simulación no validan saldo ni hacen síntesis. Para producir usa la [guía técnica](produccion.md). La API tiene nivel gratuito, pero excluye las voces de Voice Library en ese nivel. Para Terry verifica un plan de pago compatible, acceso a la voz y uso comercial. Consulta [ElevenAPI](https://elevenlabs.io/pricing/api) y [licencias de los planes](https://elevenlabs.io/pricing). El diagnóstico debe separar autenticación, permisos, voz, cuota y fallos temporales. Nunca reintentes automáticamente una llamada incierta.

## D · Audio del editor

Solicita el archivo si falta. Verifica integridad, escucha, transcribe y mide. Una grabación definitiva tiene prioridad sobre preferencias. El cierre se resuelve en imagen si no figura en la grabación.

## E · Versión visual

Deja la columna de locución como «Sin locución». Ajusta duración a la lectura, prepara textos en sub.json y conserva el diseño sonoro y el cierre visual. Usa una carpeta nueva y el plan de FX habitual. Ejemplo de 30 segundos

```bash
bash "$S/producir.sh" --sin-locucion 30
```

El motor crea una referencia silenciosa para sincronizar y entrega final.mp4 con FX, sin exportar una copia de solo voz. Nunca marques soloVoz en este caso.

## Preferencia individual

Consulta `python3 "$S/alternativas.py" preferencia`. Solo si el usuario lo pide, ejecuta `python3 "$S/alternativas.py" guardar local`, reemplazando local por navegador, api, archivo o sin-voz según corresponda. El archivo ~/.config/viral-rpp/preferencia-voz.txt contiene únicamente el método. Usa `python3 "$S/alternativas.py" olvidar` para volver al comportamiento predeterminado. Recordar un método no concede permiso permanente de gasto.
