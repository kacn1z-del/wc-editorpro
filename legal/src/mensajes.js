/* Mensajes listos para llenar. a = asunto (solo correos). Se agregan a PLANTILLAS los machotes académicos y de contratación pública. */
const MENSAJES = [
  { g: 'Correos', n: 'Solicitud formal', i: '📨', a: 'Solicitud de [ASUNTO]', x: `Estimado(a) [NOMBRE]:

Reciba un cordial saludo. Por este medio le solicito respetuosamente [LO QUE SOLICITA].

El motivo de esta solicitud es [MOTIVO].

Quedo atento(a) a su respuesta, y a su disposición si necesita más información.

Atentamente,
[MI NOMBRE]` },
  { g: 'Correos', n: 'Seguimiento', i: '🔁', a: 'Seguimiento: [ASUNTO]', x: `Estimado(a) [NOMBRE]:

Le escribo para dar seguimiento a [ASUNTO], que le envié el [FECHA].

¿Me podría indicar en qué estado se encuentra? Si hace falta algún documento, con gusto se lo hago llegar.

Gracias por su atención.

[MI NOMBRE]` },
  { g: 'Correos', n: 'Agradecimiento', i: '🙏', a: 'Agradecimiento', x: `Estimado(a) [NOMBRE]:

Le agradezco [MOTIVO DEL AGRADECIMIENTO]. Su apoyo fue muy valioso para nosotros.

Quedamos a sus órdenes.

Saludos cordiales,
[MI NOMBRE]` },
  { g: 'Correos', n: 'Disculpa', i: '🙇', a: 'Disculpas por [ASUNTO]', x: `Estimado(a) [NOMBRE]:

Le ofrezco una disculpa por [LO QUE PASÓ]. Entiendo la molestia que esto le causó.

Para corregirlo, [QUÉ SE VA A HACER], a más tardar el [FECHA].

Gracias por su comprensión.

[MI NOMBRE]` },
  { g: 'Correos', n: 'Propuesta comercial', i: '💼', a: 'Propuesta de [SERVICIO]', x: `Estimado(a) [NOMBRE]:

Con gusto le presento nuestra propuesta de [SERVICIO].

Qué incluye: [DETALLE DEL SERVICIO]
Plazo: [PLAZO]
Precio: [PRECIO], más IVA cuando corresponda
Vigencia de la oferta: [VIGENCIA]

Si le parece bien, podemos conversarlo esta semana.

Atentamente,
[MI NOMBRE]` },
  { g: 'Correos', n: 'Convocatoria a reunión', i: '📅', a: 'Convocatoria: [ASUNTO]', x: `Estimadas personas:

Se les convoca a una reunión sobre [ASUNTO].

Fecha: [FECHA]
Hora: [HORA]
Lugar o enlace: [LUGAR]

Temas:
1. [TEMA UNO]
2. [TEMA DOS]

Les agradezco confirmar su asistencia.

[MI NOMBRE]` },
  { g: 'Correos', n: 'Envío de informe', i: '📎', a: 'Informe: [ASUNTO]', x: `Estimado(a) [NOMBRE]:

Adjunto el informe sobre [ASUNTO], correspondiente a [PERÍODO].

Quedo a su disposición para cualquier aclaración.

Atentamente,
[MI NOMBRE]` },
  { g: 'Correos', n: 'Comunicado urgente', i: '⚠️', a: 'URGENTE: [ASUNTO]', x: `Estimado(a) [NOMBRE]:

Le informo con carácter urgente que [SITUACIÓN].

Se requiere lo siguiente, a más tardar el [FECHA]:
1. [ACCIÓN UNO]
2. [ACCIÓN DOS]

Le agradezco confirmar que recibió este mensaje.

[MI NOMBRE]` },
  { g: 'Correos', n: 'Felicitación', i: '🎓', a: 'Felicitaciones', x: `Estimado(a) [NOMBRE]:

Reciba nuestras más sinceras felicitaciones por [MOTIVO]. Es un logro muy merecido.

Le deseamos muchos éxitos.

[MI NOMBRE]` },
  { g: 'WhatsApp', n: 'Saludo inicial', i: '👋', x: 'Hola, [NOMBRE]. Le saluda [MI NOMBRE]. Le escribo por [ASUNTO]. ¿En qué momento podemos conversar?' },
  { g: 'WhatsApp', n: 'Confirmar una cita', i: '📅', x: 'Hola, [NOMBRE]. Le confirmo su cita el [FECHA] a las [HORA], en [LUGAR]. Por favor traiga su cédula y los documentos del caso. ¿Me confirma si puede asistir? Gracias.' },
  { g: 'WhatsApp', n: 'Enviar un documento', i: '📄', x: 'Hola, [NOMBRE]. Le envío [DOCUMENTO] para que lo revise. Si está de acuerdo, me avisa para coordinar la firma. Cualquier duda, con gusto.' },
  { g: 'WhatsApp', n: 'Recordatorio de pago', i: '💳', x: 'Hola, [NOMBRE]. Le recuerdo con respeto que está pendiente el pago de [MONTO] por [CONCEPTO], con fecha [FECHA]. Puede hacerlo por SINPE Móvil al [TELÉFONO]. Si ya pagó, por favor me envía el comprobante. Gracias.' },
  { g: 'WhatsApp', n: 'Mensaje de ausencia', i: '🌙', x: 'Gracias por escribir. En este momento no podemos atenderle. Nuestro horario es [HORARIO]. Le respondemos en cuanto volvamos. Si es una emergencia, llame al 9-1-1.' },
  { g: 'Redes sociales', n: 'Instagram', i: '📸', x: `✨ [FRASE QUE LLAME LA ATENCIÓN]

[MENSAJE PRINCIPAL EN DOS O TRES LÍNEAS]

👉 [QUÉ PUEDE HACER LA PERSONA]

📍 [LUGAR]
📲 [CONTACTO]

#CostaRica #[ETIQUETA]` },
  { g: 'Redes sociales', n: 'LinkedIn', i: '💼', x: `[IDEA PRINCIPAL EN UNA LÍNEA]

En [EMPRESA] aprendimos que [APRENDIZAJE].

Tres puntos que nos ayudaron:
1. [PUNTO UNO]
2. [PUNTO DOS]
3. [PUNTO TRES]

¿Cómo lo hacen en su organización?` },
  { g: 'Redes sociales', n: 'X', i: '✖️', x: '[MENSAJE PRINCIPAL]. [DATO O ENLACE] #CostaRica' },
  { g: 'Redes sociales', n: 'Facebook', i: '👍', x: `📢 [TÍTULO DEL ANUNCIO]

[MENSAJE PRINCIPAL]

🗓️ [FECHA]
📍 [LUGAR]
📞 [CONTACTO]

¡Compartilo con quien le pueda servir!` },
  { g: 'Redes sociales', n: 'Historia', i: '⏱️', x: `[FRASE CORTA]
[DATO PRINCIPAL]
👆 [QUÉ PUEDE HACER LA PERSONA]` },
];
const SICOP_E = '**Institución:** [NOMBRE DE LA INSTITUCIÓN]\n**Procedimiento N.º:** [NÚMERO DE PROCEDIMIENTO EN SICOP]\n**Objeto:** [OBJETO DE LA CONTRATACIÓN]\n**Oferente:** [NOMBRE DEL OFERENTE], cédula [CÉDULA DEL OFERENTE]\n', SICOP_F = '\n[LUGAR DE FIRMA], [FECHA].\n\nFIRMAS: [NOMBRE DEL REPRESENTANTE]\\nRepresentante de [NOMBRE DEL OFERENTE]';
PLANTILLAS.push(
  { g: 'Contratación pública (SICOP)', n: 'Pliego de condiciones', i: '🏛️', x: `# PLIEGO DE CONDICIONES
**Institución:** [NOMBRE DE LA INSTITUCIÓN]
**Procedimiento:** [TIPO DE PROCEDIMIENTO] N.º [NÚMERO DE PROCEDIMIENTO EN SICOP]
**Objeto:** [OBJETO DE LA CONTRATACIÓN]
La institución invita a participar en este procedimiento, que se tramita en el sistema digital unificado (SICOP) y se rige por la Ley General de Contratación Pública, número 9986, y su Reglamento.
## 1. Objeto y justificación
Se requiere contratar [OBJETO DE LA CONTRATACIÓN] para atender la siguiente necesidad pública: [NECESIDAD PÚBLICA].
## 2. Presupuesto estimado
El presupuesto disponible es de [MONTO DEL PRESUPUESTO] ([MONTO DEL PRESUPUESTO EN LETRAS]).
## 3. Requisitos de admisibilidad
Experiencia mínima: [EXPERIENCIA MÍNIMA].
Requisitos legales y técnicos: [REQUISITOS LEGALES Y TÉCNICOS].
Estar al día con la CCSS, Fodesaf y las obligaciones tributarias.
## 4. Especificaciones técnicas
[ESPECIFICACIONES TÉCNICAS]
## 5. Precio y forma de pago
El precio debe ser firme y definitivo, con el desglose de sus componentes y los impuestos por separado. El pago se hará de la siguiente forma: [FORMA DE PAGO].
## 6. Evaluación de las ofertas
Precio: [PORCENTAJE POR PRECIO] %. Experiencia: [PORCENTAJE POR EXPERIENCIA] %. Otros factores: [PORCENTAJE POR OTROS FACTORES] %.
Criterio de desempate: [CRITERIO DE DESEMPATE].
## 7. Plazo y lugar de entrega
[PLAZO Y LUGAR DE ENTREGA]
## 8. Garantía de cumplimiento
[PORCENTAJE DE LA GARANTÍA] % del monto adjudicado, con vigencia de [VIGENCIA DE LA GARANTÍA].
## 9. Multas y cláusula penal
[MULTAS Y CLÁUSULA PENAL]
## 10. Administración del contrato
Persona encargada: [NOMBRE DE LA PERSONA ENCARGADA].
## 11. Vigencia y recepción de ofertas
Las ofertas se presentan por SICOP a más tardar el [FECHA DE CIERRE] y deben tener una vigencia mínima de [VIGENCIA DE LA OFERTA].` },
  { g: 'Contratación pública (SICOP)', n: 'Especificaciones técnicas', i: '📐', x: `# ESPECIFICACIONES TÉCNICAS
**Institución:** [NOMBRE DE LA INSTITUCIÓN]
**Objeto:** [OBJETO DE LA CONTRATACIÓN]
## 1. Descripción general
[DESCRIPCIÓN GENERAL]
## 2. Características mínimas
Cantidad: [CANTIDAD].
Características obligatorias: [CARACTERÍSTICAS OBLIGATORIAS].
Normas o certificaciones: [NORMAS O CERTIFICACIONES], o su equivalente.
## 3. Entregables
[ENTREGABLES]
## 4. Garantía técnica y soporte
[GARANTÍA TÉCNICA Y SOPORTE]
## 5. Criterios de aceptación
[CRITERIOS DE ACEPTACIÓN]
Las referencias a marcas o modelos son solo una guía. Se aceptan opciones equivalentes o superiores.` },
  { g: 'Contratación pública (SICOP)', n: 'Oferta técnica', i: '🛠️', x: `# OFERTA TÉCNICA
${SICOP_E}
## 1. Entendimiento del objeto
[ENTENDIMIENTO DEL OBJETO]
## 2. Solución ofrecida
[SOLUCIÓN OFRECIDA]
## 3. Metodología y cronograma
[METODOLOGÍA Y CRONOGRAMA]
## 4. Equipo de trabajo
[EQUIPO DE TRABAJO]
## 5. Experiencia
[EXPERIENCIA DEL OFERENTE]
## 6. Cumplimiento
Manifestamos que conocemos y aceptamos las condiciones y especificaciones del pliego, y que lo ofrecido cumple con todas ellas.
${SICOP_F}` },
  { g: 'Contratación pública (SICOP)', n: 'Oferta económica', i: '💰', x: `# OFERTA ECONÓMICA
${SICOP_E}
## 1. Precio
El precio total ofrecido es de [MONTO DE LA OFERTA] ([MONTO DE LA OFERTA EN LETRAS]). Es firme y definitivo.
## 2. Desglose
Precio sin impuestos: [MONTO SIN IMPUESTOS].
Impuesto al valor agregado: [MONTO DEL IVA].
## 3. Estructura del precio
Mano de obra: [PORCENTAJE DE MANO DE OBRA] %. Insumos: [PORCENTAJE DE INSUMOS] %. Gastos administrativos: [PORCENTAJE DE GASTOS ADMINISTRATIVOS] %. Utilidad: [PORCENTAJE DE UTILIDAD] %.
## 4. Condiciones
Forma de pago: la indicada en el pliego de condiciones.
Plazo de entrega: [PLAZO DE ENTREGA].
Vigencia de la oferta: [VIGENCIA DE LA OFERTA].
${SICOP_F}` },
  { g: 'Contratación pública (SICOP)', n: 'Declaración jurada del oferente', i: '🖋️', x: `# DECLARACIÓN JURADA
${SICOP_E}
El suscrito, [NOMBRE DEL REPRESENTANTE], cédula [CÉDULA DEL REPRESENTANTE], en calidad de [CALIDAD DEL REPRESENTANTE] del oferente, declaro bajo juramento, conociendo las penas con que la ley castiga el falso testimonio:
¶ Que ni mi representada ni las personas vinculadas a ella están afectadas por las prohibiciones para contratar previstas en la Ley General de Contratación Pública, número 9986.
¶ Que mi representada no está inhabilitada para contratar con la Administración Pública.
¶ Que está al día en el pago de los impuestos nacionales y de sus obligaciones con la Caja Costarricense de Seguro Social y Fodesaf.
¶ Que no se encuentra en estado de insolvencia, concurso o quiebra.
¶ Que la información aportada con la oferta es verdadera.
${SICOP_F}` },
  { g: 'Contratación pública (SICOP)', n: 'Personería y representación', i: '🪪', x: `# ACREDITACIÓN DE PERSONERÍA
${SICOP_E}
Para efectos de este procedimiento, se acredita que [NOMBRE DEL REPRESENTANTE], cédula [CÉDULA DEL REPRESENTANTE], es [CALIDAD DEL REPRESENTANTE] de [NOMBRE DEL OFERENTE], con facultades de [FACULTADES], según consta en el Registro Nacional, Sección Mercantil, [CITAS DE INSCRIPCIÓN].
La representación se encuentra vigente a esta fecha. Se adjunta la certificación de personería emitida el [FECHA DE LA CERTIFICACIÓN].
${SICOP_F}` },
  { g: 'Contratación pública (SICOP)', n: 'Solicitud de aclaración al pliego', i: '❓', x: `# SOLICITUD DE ACLARACIÓN
${SICOP_E}
Con respeto solicito aclarar los siguientes puntos del pliego de condiciones:
¶ Sobre el apartado [APARTADO UNO], que indica [TEXTO DEL PLIEGO UNO]: [CONSULTA UNO].
¶ Sobre el apartado [APARTADO DOS], que indica [TEXTO DEL PLIEGO DOS]: [CONSULTA DOS].
La aclaración es necesaria para presentar una oferta completa y comparable con las demás.
${SICOP_F}` },
  { g: 'Contratación pública (SICOP)', n: 'Recurso de objeción', i: '⚖️', x: `# RECURSO DE OBJECIÓN AL PLIEGO DE CONDICIONES
${SICOP_E}
El suscrito, [NOMBRE DEL REPRESENTANTE], en representación del oferente potencial, interpone recurso de objeción contra el pliego de condiciones, dentro del plazo de ley.
## Legitimación
Mi representada se dedica a [ACTIVIDAD DEL OFERENTE] y tiene interés en participar.
## Cláusulas que se objetan
¶ La cláusula [CLÁUSULA OBJETADA] limita la participación porque [RAZÓN DE LA LIMITACIÓN]. Prueba que se aporta: [PRUEBA].
## Fundamento
La cláusula contraviene los principios de igualdad, libre competencia y proporcionalidad que rigen la contratación pública, y [NORMA INFRINGIDA].
## Petitoria
Solicito que se declare con lugar el recurso y que la cláusula se modifique de la siguiente forma: [REDACCIÓN PROPUESTA].
## Notificaciones
[CORREO PARA NOTIFICACIONES], y por medio de SICOP.
${SICOP_F}` },
  { g: 'Contratación pública (SICOP)', n: 'Recurso contra la adjudicación', i: '📣', x: `# RECURSO DE [APELACIÓN O REVOCATORIA] CONTRA EL ACTO FINAL
${SICOP_E}
El suscrito, [NOMBRE DEL REPRESENTANTE], en representación del oferente, impugna el acto final comunicado el [FECHA DE COMUNICACIÓN], dentro del plazo de ley.
## Mejor derecho
Mi representada resultaría adjudicataria si se acoge este recurso, porque [RAZÓN DEL MEJOR DERECHO].
## Hechos
¶ [HECHO UNO].
¶ [HECHO DOS].
## Motivos de la impugnación
[MOTIVOS DE LA IMPUGNACIÓN]
## Prueba
[PRUEBA]
## Petitoria
Solicito que se anule el acto final y se adjudique a mi representada, o se vuelvan a evaluar las ofertas.
## Notificaciones
[CORREO PARA NOTIFICACIONES], y por medio de SICOP.
${SICOP_F}` },
  { g: 'Contratación pública (SICOP)', n: 'Lista de verificación de la oferta', i: '✅', x: `# LISTA DE VERIFICACIÓN DE LA OFERTA
${SICOP_E}
## Antes de presentar
☐ Leí el pliego completo y sus modificaciones
☐ Revisé las aclaraciones publicadas
☐ Registro de proveedor vigente en SICOP
☐ Firma digital vigente
## Documentos
☐ Oferta técnica
☐ Oferta económica con desglose de precio e IVA
☐ Declaraciones juradas
☐ Personería vigente
☐ Al día con CCSS, Fodesaf y Tributación
☐ Constancias de experiencia
☐ Certificaciones técnicas
## Revisión final
☐ El precio en números y en letras coincide
☐ La vigencia de la oferta cumple el mínimo
☐ Todos los archivos abren bien
☐ La oferta se envió antes del [FECHA DE CIERRE]
☐ Guardé el comprobante de SICOP` },
  { g: 'Contratación pública (SICOP)', n: 'Acta de recepción', i: '📦', x: `# ACTA DE RECEPCIÓN [PROVISIONAL O DEFINITIVA]
**Institución:** [NOMBRE DE LA INSTITUCIÓN]
**Contrato N.º:** [NÚMERO DE CONTRATO]
**Contratista:** [NOMBRE DEL CONTRATISTA], cédula [CÉDULA DEL CONTRATISTA]
**Objeto:** [OBJETO DE LA CONTRATACIÓN]
En [LUGAR DE FIRMA], a las [HORA] del [FECHA], se reciben los bienes o servicios indicados.
## Detalle de lo recibido
[DETALLE DE LO RECIBIDO]
## Observaciones
[OBSERVACIONES]
## Resultado
Lo recibido [CUMPLE O NO CUMPLE] con las condiciones del contrato.

FIRMAS: [NOMBRE DE LA PERSONA ENCARGADA]\\nPor la institución | [NOMBRE DEL REPRESENTANTE]\\nPor el contratista` },
  { g: 'Académico', n: 'Tesis (estructura completa)', i: '🎓', x: `# [TÍTULO DE LA TESIS]
**Universidad:** [NOMBRE DE LA UNIVERSIDAD]
**Trabajo para optar por el grado de:** [GRADO ACADÉMICO]
**Sustentante:** [NOMBRE DEL ESTUDIANTE]
**Director(a):** [NOMBRE DEL DIRECTOR]
[LUGAR], [FECHA]
# Resumen
[RESUMEN EN 250 PALABRAS]
**Palabras clave:** [PALABRAS CLAVE]
# Capítulo I. Introducción
## 1.1 Planteamiento del problema
[PLANTEAMIENTO DEL PROBLEMA]
## 1.2 Pregunta de investigación
¿[PREGUNTA DE INVESTIGACIÓN]?
## 1.3 Justificación
[JUSTIFICACIÓN]
## 1.4 Objetivo general
[OBJETIVO GENERAL]
## 1.5 Objetivos específicos
[OBJETIVO ESPECÍFICO UNO]
[OBJETIVO ESPECÍFICO DOS]
[OBJETIVO ESPECÍFICO TRES]
## 1.6 Alcances y limitaciones
[ALCANCES Y LIMITACIONES]
# Capítulo II. Marco teórico
## 2.1 Antecedentes
[ANTECEDENTES]
## 2.2 Bases teóricas
[BASES TEÓRICAS]
## 2.3 Definición de términos
[DEFINICIÓN DE TÉRMINOS]
# Capítulo III. Marco metodológico
## 3.1 Enfoque y tipo de investigación
[ENFOQUE Y TIPO DE INVESTIGACIÓN]
## 3.2 Población y muestra
[POBLACIÓN Y MUESTRA]
## 3.3 Técnicas e instrumentos
[TÉCNICAS E INSTRUMENTOS]
## 3.4 Análisis de la información
[ANÁLISIS DE LA INFORMACIÓN]
# Capítulo IV. Resultados
[RESULTADOS]
# Capítulo V. Conclusiones y recomendaciones
## 5.1 Conclusiones
[CONCLUSIONES]
## 5.2 Recomendaciones
[RECOMENDACIONES]
# Referencias
[REFERENCIAS EN FORMATO APA]
# Anexos
[ANEXOS]` },
  { g: 'Académico', n: 'Introducción de tesis', i: '📘', x: `# Introducción
En los últimos años, [TEMA] ha tomado importancia en [CONTEXTO O LUGAR], debido a [RAZÓN PRINCIPAL].
Sin embargo, persiste el siguiente problema: [PROBLEMA]. Por eso esta investigación busca responder: ¿[PREGUNTA DE INVESTIGACIÓN]?
El objetivo general es [OBJETIVO GENERAL].
El estudio se justifica porque [JUSTIFICACIÓN], y beneficia a [PERSONAS BENEFICIADAS].
El trabajo se organiza en [NÚMERO DE CAPÍTULOS] capítulos. El primero [CONTENIDO DEL PRIMERO]. El segundo [CONTENIDO DEL SEGUNDO]. Al final se presentan las conclusiones y recomendaciones.` },
  { g: 'Académico', n: 'Marco teórico', i: '📚', x: `# Marco teórico
## Antecedentes internacionales
[AUTOR UNO] ([AÑO UNO]) estudió [TEMA DEL ESTUDIO UNO] y encontró que [HALLAZGO UNO].
## Antecedentes nacionales
[AUTOR DOS] ([AÑO DOS]) analizó [TEMA DEL ESTUDIO DOS] y concluyó que [HALLAZGO DOS].
## Bases teóricas
Según [AUTOR TRES] ([AÑO TRES]), [CONCEPTO PRINCIPAL] se define como [DEFINICIÓN].
Esta teoría se relaciona con la investigación porque [RELACIÓN CON EL ESTUDIO].
## Marco legal
[LEYES Y REGLAMENTOS APLICABLES]
## Definición de términos
**[TÉRMINO UNO]:** [DEFINICIÓN DEL TÉRMINO UNO].
**[TÉRMINO DOS]:** [DEFINICIÓN DEL TÉRMINO DOS].` },
  { g: 'Académico', n: 'Metodología', i: '🔬', x: `# Marco metodológico
## Enfoque
La investigación tiene un enfoque [CUALITATIVO, CUANTITATIVO O MIXTO], porque [RAZÓN DEL ENFOQUE].
## Tipo de investigación
Es de tipo [DESCRIPTIVO, EXPLORATORIO, CORRELACIONAL O EXPLICATIVO].
## Población y muestra
La población está formada por [POBLACIÓN]. Se seleccionó una muestra de [TAMAÑO DE LA MUESTRA], mediante un muestreo [TIPO DE MUESTREO].
## Instrumentos
Se aplicó [INSTRUMENTO] a [PERSONAS PARTICIPANTES], entre [PERÍODO].
## Análisis de los datos
Los datos se procesaron con [HERRAMIENTA O MÉTODO].
## Consideraciones éticas
Las personas participaron de forma voluntaria y con consentimiento informado. Sus datos se manejan de forma confidencial.` },
);
