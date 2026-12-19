# Dirección de color de Viral RPP

## Color de la historia y color de marca

El amarillo RPP identifica la serie. La gráfica secundaria se apoya en neutros según el estilo. Los objetos, personas y lugares pueden tener cualquier color. No apliques una desaturación general ni elimines el verde. Al generar recortes pide colores plausibles para cada elemento y evita trasladar el color de un objeto a elementos sin relación.

Revisa una hoja de contacto a color de toda la pieza antes de aprobar el arte. Evalúa superficie, saturación y frecuencia de cada tono. Si el verde de un balde se repite en el círculo, flechas, rótulos y otros objetos independientes, neutraliza primero los adornos y varía los recursos ilustrados secundarios. Conserva el balde verde en sus reapariciones por continuidad. Aplica este criterio a cualquier tono y respeta colores con valor informativo. Que exista contraste local no basta para evitar una dominante de color a lo largo de la pieza.

## Contraste en movimiento

Antes de entregar revisa en miniatura y escala de grises el inicio, punto medio, acercamiento máximo y salida de cada plano y las transiciones. Inspecciona las siluetas que se cruzan, el fondo y los textos. Busca 4,5:1 para texto contra su soporte. No tapes manos, caras, etiquetas o zonas de acción. Si se pierde la forma o se confunden dos objetos, separa las posiciones o entradas, mueve el rótulo, alterna valores claros y oscuros o añade un contorno. Vuelve a renderizar y revisa. No uses solo el cambio de matiz para resolverlo.

## Revisión de cualquier pieza

Ejecuta `python3 "$S/color.py" final.mp4 --dir control-color` con el intérprete que tenga NumPy y con FFmpeg disponible. Inspecciona color.jpg y grises.jpg. En dominantes.json se indica la superficie media de los tonos saturados y el porcentaje de muestras donde cada uno ocupa al menos 5 % de la imagen. Dos muestras por segundo y un aviso a partir de 30 % del tiempo orientan la revisión. Son umbrales de trabajo que no sustituyen el criterio editorial. El análisis no distingue una camiseta de un fondo gráfico y puede omitir movimientos breves. Revisa por separado todo cruce rápido. 

Si hay repetición, identifica su motivo. Una camiseta o un paisaje pueden justificar la continuidad del color. Evita copiar ese color en gráficos de escenas independientes. No modifiques la evidencia visual documental para cumplir una métrica. Anota decisiones o excepciones editoriales en el storyboard. En futuras plantillas aplica esta misma regla desde los prompts de arte y revisa la pieza terminada.
