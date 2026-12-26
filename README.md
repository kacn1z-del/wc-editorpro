# WC Legal

Editor de documentos para abogados en Costa Rica: la base de Word, con machotes, cláusulas, casos, agenda de plazos, comparación de contratos y apoyo para lenguas indígenas. Es una página que funciona sin internet y se puede instalar en el teléfono.

- `index.html` y `sw.js`: lo que se publica. **No se editan a mano**; los genera `npm run build`.
- `legal/src/`: el código. `despacho.js` tiene casos, agenda, machotes propios y respaldo.
- `legal/src/formato.js`: formato como en Word (fuente, párrafo, listas, tabulador), hojas separadas y teclado del teléfono.
- `legal/src/pdf.js`: PDF hecho en el aparato. `legal/src/regla.js`: regla y márgenes.
- `legal/src/word.js`: hojas, notas al pie por hoja, columnas y cambios marcados al escribir.
- `legal/src/objetos.js`: figuras (QR, gráficos, organigramas, ecuaciones, firma), columnas, cuadros, portada, citas APA, CSV, RTF y EPUB.
- `legal/src/calculos.js`: calculadoras. **Las cifras cambian cada año**: `CIFRAS` y `MINIMOS` se revisan en enero contra Hacienda, la CCSS y el MTSS.
- `legal/src/apoyo.js`: análisis del texto, tareas, presentación, aspecto y datos de Costa Rica.
- `legal/src/inicio.js`: pantalla de inicio y galería "Nuevo". Con `#doc` al final de la dirección se abre directo el último documento.
- `legal/src/resto.js` y `legal/src/oficina.js`: stickers, viñetas, citas, sobre, portapapeles, frases, zoom, vocabulario, audio a texto y machotes de oficina.
- `legal/src/sala.js`: edición entre varias personas, cifrada, sobre la base de datos en vivo de Firebase. Las reglas deben permitir leer y escribir en `docs/$sala`, sin permitir leer `docs`.
- `legal/src/mundo.js`: idioma del editor (no se inventa vocabulario), himno en bribri, imágenes con IA y código de integridad.
- `legal/src/animo.js`: mensaje del día de Sibö. Solo usa palabras que están en el diccionario.
- `legal/src/office.js`: puente con Matriz Contable (misma dirección web). Lee `mcr_libros` sin escribir en ella y usa la base `kcn_office`; también lee archivos .xlsx.
- `legal/src/candado.js` y `cierre.js`: guardado en el aparato, contraseña que lo cifra, código de recuperación y respaldo con contraseña.
- `legal/src/flota.js`: imágenes con texto al lado, barrita al seleccionar y menú del botón derecho.
- `legal/src/expediente.js`: une documentos, PDF y fotos en un solo PDF con portada, índice y folios.
- `legal/src/cobros.js`: honorarios, gastos y pagos por caso, estado de cuenta, recibos y paso a Matriz.
- `legal/src/encuaderna.js`: PDF para encuadernar, cuadernillo y copias compaginadas.
- `legal/src/partes.js`: encabezado distinto por partes, letra capital y panel de títulos.
- `legal/src/sibo.js`: la conversación con Sibö, igual que en Matriz y con su mismo servidor.
- `legal/src/cuenta.js`: la misma cuenta de Matriz, mes de prueba y planes (`COBRO` apagado: nada se bloquea). `pagar/` es la página de pago con PayPal.
- `legal/src/nube.js`: copia en la nube, cifrada en el aparato. Necesita las reglas de `legal/nube.rules` en Firebase.
- `legal/src/protocolo.js`: control de escrituras (números, tomos y folios) e índice por quincena.
- `legal/src/tachar.js`: versión del documento sin los datos marcados, tachar un PDF de afuera y PDF con contraseña (AES-256).
- `legal/src/tiempo.js`: cronómetro y tiempo por caso, y aviso de conflicto de interés.
- `legal/src/formularios.js`: estilos propios, campos para llenar (controles de contenido de Word) y formulario con el texto fijo.
- `legal/src/pestanas.js` y `recorte.js`: varios documentos abiertos; recortar, girar y ajustar imágenes.
- `legal/src/ortografia.js` e `indices.js`: corrector propio; índices de figuras, tablas y leyes citadas.
- `legal/src/secciones.js`: ordenar secciones, partir palabras y buscar por formato.
- `legal/src/apps.js`: lo que usan las apps de iPhone, Android (`apps/movil/`) y Windows (`apps/windows/`).
- `marca/logo.png`: el logo. De ahí salen `iconos/`, `legal/src/logo.webp` y los iconos de `apps/`.
- `terminos/`: reglas de uso. Las piden las tiendas por el contenido de otras personas y por la inteligencia artificial.
- `legal/src/reporta.js`: reportar respuestas de la IA, aportes al diccionario y documentos compartidos.
- `privacidad/`: política de privacidad de WC Legal. Es la dirección que piden las tiendas. Si cambia lo que sale del aparato, hay que cambiarla.
- `vercel.json` y `legal/publica.js`: lo que se sirve en Vercel (solo la página, sin el código de las apps).
- `legal/src/mudanza.js`: pasa todo de la dirección vieja (GitHub Pages) a `legal.kenychinchilla.com`. La página se sirve en las dos; la unión con Matriz solo existe en la vieja.
- `legal/src/masword.js`: fuente avanzada, texto ↔ tabla, alto de filas, texto de otro archivo, fecha que cambia, propiedades y revisión antes de enviar.
- `legal/src/word2.js`: bordes por celda, títulos numerados, imágenes libres, PDF de algunas páginas y columnas.
- `legal/src/word3.js`: estilos de letra, márgenes de libro, marca con imagen, dos vistas, todas las páginas, etiquetas y sobres en serie.
- `legal/src/word4.js`: fórmulas de tabla, índice alfabético, reglas al combinar, efectos de imagen, saltar entre objetos y plantillas .dotx.
- `legal/src/teclas.js`: teclado propio del teléfono con las letras de las lenguas indígenas, igual al de Matriz.
- `legal/src/word5.js`: títulos 4 a 6, forma de las notas, datos en el encabezado y numeraciones propias.
- `legal/src/rtf.js`: guardar en RTF.
- `legal/src/word6.js`: texto vertical, márgenes y diagonal de celdas, fórmulas con celdas, orden de imágenes y temas.
- `legal/src/word7.js`: partes protegidas y menciones en los comentarios.
- `legal/src/word8.js`: accesibilidad, combinar revisiones, saltar filas al combinar y lectura fácil.
- `legal/src/word9.js`: grupos de imágenes, figuras por capítulo, ajustar la tabla, contorno y sombra.
- `legal/src/cifra.js`: abrir y guardar Word con contraseña.
- `legal/src/word10.js`: encabezado en tres partes, opciones de pegado, viñetas propias y copiar formato fijo.
- `legal/src/word11.js`: más de tablas, limpiar y reemplazar, juntar, dividir y buscar documentos, PDF con marcas y por hoja, diagramas y fondo de imágenes.
- `legal/src/word12.js`: seleccionar y mover, datos y espacios, más de tablas e imágenes, quitar y cambiar en todo, revisar en bloque.
- `legal/src/word13.js`: ver el formato, cambiar textos iguales, dibujo a mano, mi barra, marcar como final, no revisar ortografía y PDF/A.
- `legal/src/word14.js`: papelera, formato para documentos nuevos, PDF y cuenta de lo seleccionado, atajos propios, hoja oscura y opciones del índice.
- `legal/src/word15.js`: proteger el documento, dos documentos lado a lado, revisar enlaces, guardar imágenes, firma guardada, lectura con opciones y estilos de cita.
- `legal/src/odt.js`: guardar en OpenDocument.
- `legal/src/membrete.js`: membrete con logo, pie y número de página; comentarios con respuestas; sumas de tablas que se actualizan solas.
- `legal/src/wcarte.js`: WC Arte, texto artístico con estilos y formas.
- `legal/src/tablas.js`: unir y separar celdas en las dos direcciones, filas y columnas, diseños, encabezado repetido y suma.
- `legal/src/tabulaciones.js`: tabulaciones con puntos, raya o guiones, y listas de precios.
- `legal/src/mas.js`: figuras numeradas, marcadores, combinar con una lista, mensajes, guion, examen, macros y D-101 (`TRAMOS` se revisa cada año, igual que `CIFRAS`).
- `legal/src/archivos.js`: abrir PDF, texto de fotos, cámara e imagen del documento. Usa `lib/`.
- `legal/src/ia.js`: asistente opcional con la clave de Groq de cada persona. Es lo único que manda texto a internet, y solo al tocar Enviar.
- `legal/src/mensajes.js`: correos, WhatsApp, redes, y los machotes de contratación pública y académicos.
- `lib/`: pdf.js y Tesseract con el español (licencia Apache 2.0). Se descargan la primera vez que se usan y quedan guardados. `pdf-lib` (licencia MIT) une los expedientes.
- `lib/orto-es.js`: diccionario es_CR de RLA-ES, sin cambios (licencia MPL 1.1).
- `legal/vendor/`: JSZip y qrcode-generator (licencia MIT).
- `legal/diccionario.js`: copia el diccionario de Matriz y revisa que Matriz, la página y WC Legal lo tengan igual.
- `legal/src/dicom.js`: aportes de la comunidad, los mismos de Matriz y de la página.
- `legal/src/diccionario.txt`: diccionario de seis lenguas, copiado de Matriz Contable con `legal/diccionario.js`. No se edita a mano. Es gratuito: no debe quedar detrás de un pago. Las fuentes conocidas están en la pantalla Diccionario; falta documentar el resto y confirmar los permisos.
- `wc-diccionario.json`: las mismas palabras en el formato que descarga el editor anterior. No cambiarlo de lugar.
- `anterior/`: WC EditorPro, el editor que estaba antes aquí.

```
npm run build   # después de cambiar legal/src
npm test        # pruebas en navegador (requiere playwright)
```

Los machotes de `legal/src/plantillas.js` son puntos de partida: un abogado debe revisarlos antes de usarlos.
