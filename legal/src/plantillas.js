/* Machotes. Marcado: "# " título, "## " subtítulo, "§ Nombre: texto" cláusula numerada sola, "¶ texto" hecho numerado (PRIMERO, SEGUNDO),
   "> " derecha, "FIRMAS: a | b" tabla de firmas. [CAMPO EN MAYÚSCULAS] = dato por llenar.
   Son puntos de partida: el abogado responsable debe revisarlos antes de usarlos. */
const COMP = '[NOMBRE {X}], mayor, [ESTADO CIVIL {X}], [PROFESIÓN {X}], vecino(a) de [DOMICILIO {X}], cédula de identidad número [CÉDULA {X}]';
const parte = x => COMP.replace(/\{X\}/g, x);
const JUD = '# [NOMBRE DEL JUZGADO]\n**Expediente:** [NÚMERO DE EXPEDIENTE]\n**Proceso:** [TIPO DE PROCESO]\n**Actor(a):** [NOMBRE DEL ACTOR]\n**Demandado(a):** [NOMBRE DEL DEMANDADO]\n';
const CIERRE_J = '\n## Notificaciones\nSeñalo para atender notificaciones el correo electrónico [CORREO PARA NOTIFICACIONES].\n\nSan José, [FECHA].\n\nFIRMAS: [NOMBRE DE QUIEN FIRMA] | Lic(da). [NOMBRE DEL ABOGADO]\\nCarné [CARNÉ DEL ABOGADO]';
const PLANTILLAS = [
  { g: 'Contratos', n: 'Contrato de arrendamiento', i: '🏠', x: `# CONTRATO DE ARRENDAMIENTO
Entre nosotros: ${parte('DEL ARRENDANTE')}, en adelante **EL ARRENDANTE**; y ${parte('DEL ARRENDATARIO')}, en adelante **EL ARRENDATARIO**, convenimos en celebrar el presente contrato, que se regirá por la Ley General de Arrendamientos Urbanos y Suburbanos, número 7527, y por las siguientes cláusulas:
§ Objeto: EL ARRENDANTE da en arrendamiento a EL ARRENDATARIO el inmueble ubicado en [DIRECCIÓN DEL INMUEBLE], inscrito en el Registro Nacional, Partido de [PARTIDO], matrícula de folio real número [FOLIO REAL].
§ Destino: El inmueble se destinará exclusivamente a [DESTINO DEL INMUEBLE]. EL ARRENDATARIO no podrá variar ese destino sin autorización escrita de EL ARRENDANTE.
§ Plazo: El plazo del arrendamiento es de [PLAZO], contado a partir del [FECHA DE INICIO].
§ Precio y forma de pago: El precio mensual del arrendamiento es de [MONTO DE LA RENTA] ([MONTO DE LA RENTA EN LETRAS]), pagadero por mensualidades adelantadas mediante depósito en la cuenta [CUENTA IBAN].
§ Depósito de garantía: EL ARRENDATARIO entrega en este acto la suma de [MONTO DEL DEPÓSITO] ([MONTO DEL DEPÓSITO EN LETRAS]) como garantía de sus obligaciones. Se devolverá al finalizar el arriendo, previa liquidación de daños y servicios pendientes.
§ Servicios: Serán por cuenta de EL ARRENDATARIO los servicios de agua, electricidad, telecomunicaciones y [OTROS SERVICIOS].
§ Conservación y mejoras: EL ARRENDATARIO recibe el inmueble en buen estado y se obliga a conservarlo. No podrá hacer mejoras o modificaciones sin autorización escrita de EL ARRENDANTE.
§ Cesión y subarriendo: Se prohíbe ceder el contrato o subarrendar el inmueble, total o parcialmente, sin autorización escrita de EL ARRENDANTE.
§ Incumplimiento: El incumplimiento de cualquiera de las obligaciones facultará a la parte cumpliente para exigir la resolución del contrato y los daños y perjuicios que correspondan.
§ Notificaciones: Las partes señalan para notificaciones: EL ARRENDANTE, [CORREO DEL ARRENDANTE]; EL ARRENDATARIO, [CORREO DEL ARRENDATARIO].
Leído lo anterior, lo aprobamos y firmamos en dos ejemplares de igual tenor, en [LUGAR DE FIRMA], el [FECHA DE FIRMA].

FIRMAS: [NOMBRE DEL ARRENDANTE]\\nEL ARRENDANTE | [NOMBRE DEL ARRENDATARIO]\\nEL ARRENDATARIO` },
  { g: 'Contratos', n: 'Servicios profesionales', i: '🤝', x: `# CONTRATO DE SERVICIOS PROFESIONALES
Entre nosotros: ${parte('DEL CLIENTE')}, en adelante **EL CLIENTE**; y ${parte('DEL PROFESIONAL')}, en adelante **EL PROFESIONAL**, acordamos el presente contrato, que se regirá por las siguientes cláusulas:
§ Objeto: EL PROFESIONAL prestará a EL CLIENTE los siguientes servicios: [DESCRIPCIÓN DE LOS SERVICIOS].
§ Independencia: EL PROFESIONAL actuará con plena autonomía técnica y con sus propios medios, sin sujeción a horario ni subordinación jurídica. Este contrato es de naturaleza civil y no genera relación laboral.
§ Plazo: El contrato rige del [FECHA DE INICIO] al [FECHA DE FINALIZACIÓN].
§ Honorarios: EL CLIENTE pagará a EL PROFESIONAL la suma de [MONTO DE HONORARIOS] ([MONTO DE HONORARIOS EN LETRAS]), más el impuesto al valor agregado cuando corresponda, de la siguiente forma: [FORMA DE PAGO]. El pago se hará contra factura electrónica.
§ Confidencialidad: EL PROFESIONAL guardará reserva sobre toda la información que conozca con ocasión del contrato, aun después de su terminación.
§ Propiedad intelectual: [RÉGIMEN DE PROPIEDAD INTELECTUAL].
§ Terminación: Cualquiera de las partes podrá dar por terminado el contrato mediante aviso escrito con [DÍAS DE PREAVISO] días naturales de anticipación. Se pagarán los servicios efectivamente prestados hasta esa fecha.
§ Notificaciones: EL CLIENTE, [CORREO DEL CLIENTE]; EL PROFESIONAL, [CORREO DEL PROFESIONAL].
En fe de lo anterior, firmamos en [LUGAR DE FIRMA], el [FECHA DE FIRMA].

FIRMAS: [NOMBRE DEL CLIENTE]\\nEL CLIENTE | [NOMBRE DEL PROFESIONAL]\\nEL PROFESIONAL` },
  { g: 'Contratos', n: 'Acuerdo de confidencialidad', i: '🔒', x: `# ACUERDO DE CONFIDENCIALIDAD
Entre nosotros: ${parte('DE LA PARTE REVELADORA')}, en adelante **LA PARTE REVELADORA**; y ${parte('DE LA PARTE RECEPTORA')}, en adelante **LA PARTE RECEPTORA**, acordamos:
§ Finalidad: LA PARTE REVELADORA compartirá información con LA PARTE RECEPTORA únicamente para [FINALIDAD].
§ Información confidencial: Es confidencial toda información técnica, comercial, financiera o de otra índole, entregada por cualquier medio, que se identifique como tal o que por su naturaleza deba entenderse reservada.
§ Obligaciones: LA PARTE RECEPTORA usará la información solo para la finalidad indicada, no la divulgará a terceros sin autorización escrita y la protegerá con al menos el mismo cuidado que aplica a la propia.
§ Excepciones: No es confidencial la información que sea pública sin culpa de LA PARTE RECEPTORA, la que ya conociera lícitamente o la que deba revelarse por orden de autoridad competente, caso en el que avisará de previo cuando la ley lo permita.
§ Vigencia: Estas obligaciones regirán durante [PLAZO DE CONFIDENCIALIDAD], contado a partir de la firma.
§ Devolución: A solicitud de LA PARTE REVELADORA, LA PARTE RECEPTORA devolverá o destruirá la información recibida y sus copias.
§ Incumplimiento: El incumplimiento obligará a LA PARTE RECEPTORA a indemnizar los daños y perjuicios causados.
Firmamos en [LUGAR DE FIRMA], el [FECHA DE FIRMA].

FIRMAS: [NOMBRE DE LA PARTE REVELADORA]\\nLA PARTE REVELADORA | [NOMBRE DE LA PARTE RECEPTORA]\\nLA PARTE RECEPTORA` },
  { g: 'Contratos', n: 'Arreglo de pago', i: '💳', x: `# ARREGLO DE PAGO
Entre nosotros: ${parte('DEL ACREEDOR')}, en adelante **EL ACREEDOR**; y ${parte('DEL DEUDOR')}, en adelante **EL DEUDOR**, acordamos:
§ Reconocimiento de deuda: EL DEUDOR reconoce adeudar a EL ACREEDOR la suma de [MONTO DE LA DEUDA] ([MONTO DE LA DEUDA EN LETRAS]), por concepto de [ORIGEN DE LA DEUDA].
§ Forma de pago: EL DEUDOR pagará esa suma en [NÚMERO DE CUOTAS] cuotas mensuales de [MONTO DE LA CUOTA] ([MONTO DE LA CUOTA EN LETRAS]) cada una, a partir del [FECHA DEL PRIMER PAGO], mediante depósito en la cuenta [CUENTA IBAN].
§ Intereses: [RÉGIMEN DE INTERESES].
§ Vencimiento anticipado: La falta de pago de [CUOTAS PARA VENCIMIENTO] cuotas permitirá a EL ACREEDOR tener por vencida la totalidad de la deuda y exigir su pago inmediato.
§ Notificaciones: EL ACREEDOR, [CORREO DEL ACREEDOR]; EL DEUDOR, [CORREO DEL DEUDOR].
Firmamos en [LUGAR DE FIRMA], el [FECHA DE FIRMA].

FIRMAS: [NOMBRE DEL ACREEDOR]\\nEL ACREEDOR | [NOMBRE DEL DEUDOR]\\nEL DEUDOR` },
  { g: 'Poderes y declaraciones', n: 'Poder especial', i: '📜', x: `# PODER ESPECIAL
Quien suscribe, ${parte('DEL PODERDANTE')}, en adelante **EL PODERDANTE**, otorga **PODER ESPECIAL**, conforme al artículo 1256 del Código Civil, a ${parte('DEL APODERADO')}, para que en su nombre y representación realice únicamente los siguientes actos:
[ACTOS AUTORIZADOS]
El apoderado podrá firmar los documentos necesarios para el cumplimiento de este encargo. El poder rige a partir de su firma y hasta [VIGENCIA DEL PODER].
Firmo en [LUGAR DE FIRMA], el [FECHA DE FIRMA].

FIRMAS: [NOMBRE DEL PODERDANTE]\\nPODERDANTE | [NOMBRE DEL APODERADO]\\nACEPTO` },
  { g: 'Poderes y declaraciones', n: 'Poder especial judicial', i: '⚖️', x: `# PODER ESPECIAL JUDICIAL
Quien suscribe, ${parte('DEL PODERDANTE')}, otorga **PODER ESPECIAL JUDICIAL** a [NOMBRE DEL ABOGADO], abogado(a), carné del Colegio de Abogados y Abogadas número [CARNÉ DEL ABOGADO], cédula de identidad número [CÉDULA DEL ABOGADO], para que me represente en el proceso [TIPO DE PROCESO], expediente número [NÚMERO DE EXPEDIENTE], ante [NOMBRE DEL JUZGADO].
Facultades especiales: [FACULTADES ESPECIALES].
Firmo en [LUGAR DE FIRMA], el [FECHA DE FIRMA].

FIRMAS: [NOMBRE DEL PODERDANTE]\\nPODERDANTE | Lic(da). [NOMBRE DEL ABOGADO]\\nAutentica · Carné [CARNÉ DEL ABOGADO]` },
  { g: 'Poderes y declaraciones', n: 'Declaración jurada', i: '🖋️', x: `# DECLARACIÓN JURADA
Quien suscribe, ${parte('DEL DECLARANTE')}, enterado(a) de las penas con que la ley castiga el delito de perjurio, declaro bajo fe de juramento:
¶ [HECHOS DECLARADOS].
¶ Rindo esta declaración para ser presentada ante [INSTITUCIÓN DESTINATARIA].
Es todo. Leído lo anterior, lo ratifico y firmo en [LUGAR DE FIRMA], el [FECHA DE FIRMA].

FIRMAS: [NOMBRE DEL DECLARANTE]\\nCédula [CÉDULA DEL DECLARANTE]` },
  { g: 'Escritos judiciales', n: 'Demanda (estructura)', i: '🏛️', x: `${JUD}
Quien suscribe, ${parte('DEL ACTOR')}, me presento a interponer **[TIPO DE PROCESO]** contra [NOMBRE DEL DEMANDADO], cédula número [CÉDULA DEL DEMANDADO], vecino(a) de [DOMICILIO DEL DEMANDADO], con fundamento en lo siguiente:
## Hechos
¶ [HECHO 1].
¶ [HECHO 2].
¶ [HECHO 3].
## Fundamento de derecho
[FUNDAMENTO JURÍDICO].
## Pretensiones
Solicito que en sentencia se declare: [PRETENSIONES].
## Estimación
Estimo la demanda en la suma de [MONTO DE LA ESTIMACIÓN] ([MONTO DE LA ESTIMACIÓN EN LETRAS]).
## Prueba
[PRUEBA OFRECIDA].${CIERRE_J}` },
  { g: 'Escritos judiciales', n: 'Contestación de demanda', i: '🛡️', x: `${JUD}
Quien suscribe, ${parte('DEL DEMANDADO')}, dentro del plazo conferido, contesto la demanda en los siguientes términos:
## Sobre los hechos
¶ [RESPUESTA AL HECHO 1].
¶ [RESPUESTA AL HECHO 2].
## Excepciones
[EXCEPCIONES].
## Fundamento de derecho
[FUNDAMENTO JURÍDICO].
## Prueba
[PRUEBA OFRECIDA].
## Petitoria
Solicito que se declare sin lugar la demanda en todos sus extremos y se condene a la parte actora al pago de ambas costas.${CIERRE_J}` },
  { g: 'Escritos judiciales', n: 'Recurso de apelación', i: '📤', x: `${JUD}
Quien suscribe, [NOMBRE DE QUIEN FIRMA], en mi condición de [CONDICIÓN PROCESAL], interpongo **RECURSO DE [TIPO DE RECURSO]** contra la resolución número [NÚMERO DE RESOLUCIÓN], de las [HORA DE LA RESOLUCIÓN] del [FECHA DE LA RESOLUCIÓN], notificada el [FECHA DE NOTIFICACIÓN].
## Admisibilidad
[RAZONES DE ADMISIBILIDAD].
## Agravios
¶ [AGRAVIO 1].
¶ [AGRAVIO 2].
## Petitoria
Solicito que se acoja el recurso, se revoque la resolución impugnada y en su lugar [PRETENSIÓN DEL RECURSO].${CIERRE_J}` },
  { g: 'Cartas', n: 'Carta de cobro', i: '✉️', x: `> [LUGAR], [FECHA]
Señor(a)
**[NOMBRE DEL DEUDOR]**
[DOMICILIO DEL DEUDOR]

**Asunto: Requerimiento de pago**
Estimado(a) señor(a):
En representación de [NOMBRE DEL ACREEDOR], le informo que al día de hoy usted adeuda la suma de [MONTO DE LA DEUDA] ([MONTO DE LA DEUDA EN LETRAS]), por concepto de [ORIGEN DE LA DEUDA].
Le solicito cancelar esa suma dentro de los [DÍAS PARA PAGAR] días hábiles siguientes al recibo de esta carta, en la cuenta [CUENTA IBAN], o comunicarse al correo [CORREO PARA NOTIFICACIONES] para acordar una forma de pago. De no recibir respuesta, mi representado(a) valorará las acciones legales correspondientes.
Atentamente,

FIRMAS: Lic(da). [NOMBRE DEL ABOGADO]\\nCarné [CARNÉ DEL ABOGADO]` },
  { g: 'Laboral', n: 'Contrato de trabajo', i: '👷', x: `# CONTRATO INDIVIDUAL DE TRABAJO
Entre nosotros: ${parte('DEL PATRONO')}, en adelante **EL PATRONO**; y ${parte('DEL TRABAJADOR')}, en adelante **LA PERSONA TRABAJADORA**, celebramos este contrato, regido por el Código de Trabajo y las siguientes cláusulas:
§ Puesto y funciones: LA PERSONA TRABAJADORA se desempeñará como [PUESTO] y realizará estas labores: [FUNCIONES].
§ Plazo: El contrato es por [TIEMPO INDETERMINADO O PLAZO FIJO] y rige desde el [FECHA DE INICIO]. Los primeros tres meses son de período de prueba.
§ Jornada y horario: La jornada es [DIURNA, MIXTA O NOCTURNA], con horario de [HORARIO] y descanso semanal el día [DÍA DE DESCANSO]. El tiempo extraordinario se pagará conforme a la ley.
§ Salario: EL PATRONO pagará un salario bruto de [SALARIO BRUTO] ([SALARIO BRUTO EN LETRAS]) por mes, en pagos [FRECUENCIA DE PAGO], mediante depósito en la cuenta [CUENTA IBAN], con las deducciones de ley.
§ Lugar de trabajo: Las labores se realizarán en [LUGAR DE TRABAJO].
§ Derechos legales: LA PERSONA TRABAJADORA disfrutará de vacaciones, aguinaldo, feriados, seguro social y póliza de riesgos del trabajo conforme a la ley.
§ Confidencialidad: LA PERSONA TRABAJADORA guardará reserva de la información del negocio que conozca por su puesto.
§ Normas supletorias: Lo no previsto se regirá por el Código de Trabajo y sus leyes conexas.
Firmamos en [LUGAR DE FIRMA], el [FECHA DE FIRMA].

FIRMAS: [NOMBRE DEL PATRONO]\\nEL PATRONO | [NOMBRE DEL TRABAJADOR]\\nLA PERSONA TRABAJADORA` },
  { g: 'Laboral', n: 'Contrato de trabajo por horas', i: '⏱️', x: `# CONTRATO DE TRABAJO POR HORAS
Entre nosotros: ${parte('DEL PATRONO')}, en adelante **EL PATRONO**; y ${parte('DEL TRABAJADOR')}, en adelante **LA PERSONA TRABAJADORA**, acordamos:
§ Labores: LA PERSONA TRABAJADORA realizará labores de [FUNCIONES].
§ Horas: Trabajará [HORAS POR SEMANA] horas por semana, distribuidas así: [DISTRIBUCIÓN DE LAS HORAS].
§ Salario: Cada hora ordinaria se pagará a [SALARIO POR HORA] ([SALARIO POR HORA EN LETRAS]), monto que no podrá ser menor que el mínimo legal del puesto. El pago será [FRECUENCIA DE PAGO].
§ Derechos: La jornada parcial no elimina los derechos a seguro social, póliza de riesgos del trabajo, vacaciones y aguinaldo.
§ Vigencia: El contrato rige desde el [FECHA DE INICIO] por [TIEMPO INDETERMINADO O PLAZO FIJO].
Firmamos en [LUGAR DE FIRMA], el [FECHA DE FIRMA].

FIRMAS: [NOMBRE DEL PATRONO]\\nEL PATRONO | [NOMBRE DEL TRABAJADOR]\\nLA PERSONA TRABAJADORA` },
  { g: 'Laboral', n: 'Constancia salarial', i: '📃', x: `# CONSTANCIA SALARIAL
[LUGAR DE FIRMA], [FECHA DE FIRMA]

**A quien interese:**
Hago constar que [NOMBRE DEL TRABAJADOR], cédula de identidad número [CÉDULA DEL TRABAJADOR], labora para [NOMBRE DEL PATRONO], cédula número [CÉDULA DEL PATRONO], desde el [FECHA DE INGRESO], en el puesto de [PUESTO].
Su salario bruto mensual es de [SALARIO BRUTO] ([SALARIO BRUTO EN LETRAS]) y su salario neto mensual es de [SALARIO NETO] ([SALARIO NETO EN LETRAS]). El salario [TIENE O NO TIENE] embargos ni pensiones.
Se extiende a solicitud de la persona interesada. Para verificarla, puede llamar al teléfono [TELÉFONO DEL PATRONO].

FIRMAS: [NOMBRE DE QUIEN FIRMA]\\n[CARGO DE QUIEN FIRMA]` },
  { g: 'Laboral', n: 'Carta de despido', i: '✉️', x: `# CARTA DE DESPIDO
[LUGAR DE FIRMA], [FECHA DE FIRMA]

**Señor(a):** [NOMBRE DEL TRABAJADOR]
**Cédula:** [CÉDULA DEL TRABAJADOR]

Le comunico que [NOMBRE DEL PATRONO] da por terminado su contrato de trabajo a partir del [FECHA DE SALIDA], [CON O SIN] responsabilidad patronal.
## Hechos y fundamento
[HECHOS CONCRETOS CON FECHAS]
[FUNDAMENTO LEGAL]
## Liquidación
Los extremos que correspondan se pagarán el [FECHA DE PAGO], en [LUGAR O MEDIO DE PAGO].

FIRMAS: [NOMBRE DE QUIEN FIRMA]\\nPor el patrono | [NOMBRE DEL TRABAJADOR]\\nRecibido, fecha y hora` },
  { g: 'Laboral', n: 'Carta de renuncia', i: '🚪', x: `# CARTA DE RENUNCIA
[LUGAR DE FIRMA], [FECHA DE FIRMA]

**Señores:** [NOMBRE DEL PATRONO]

Por este medio presento mi renuncia al puesto de [PUESTO], que desempeño desde el [FECHA DE INGRESO]. Mi último día de trabajo será el [ÚLTIMO DÍA DE TRABAJO], con lo que cumplo el preaviso de ley.
Solicito el pago de los extremos laborales que me correspondan y la carta de trabajo.

FIRMAS: [NOMBRE DEL TRABAJADOR]\\nCédula [CÉDULA DEL TRABAJADOR]` },
  { g: 'Laboral', n: 'Denuncia ante la Inspección de Trabajo', i: '🏛️', x: `# DENUNCIA ANTE LA INSPECCIÓN DE TRABAJO
**Señores:** Ministerio de Trabajo y Seguridad Social, Dirección Nacional de Inspección de Trabajo
Quien suscribe, ${parte('DEL DENUNCIANTE')}, denuncio a [NOMBRE DEL PATRONO], cédula número [CÉDULA DEL PATRONO], ubicado en [DIRECCIÓN DEL CENTRO DE TRABAJO].
## Hechos
¶ Trabajo para la parte denunciada desde el [FECHA DE INGRESO], como [PUESTO], con un salario de [SALARIO BRUTO] y horario de [HORARIO].
¶ [HECHO DENUNCIADO CON FECHA]
¶ [OTRO HECHO CON FECHA]
## Pruebas
[PRUEBAS Y TESTIGOS]
## Petición
Solicito que se inspeccione el centro de trabajo, se constaten las infracciones y se prevenga su corrección. [SOLICITUD DE CONFIDENCIALIDAD]
## Notificaciones
[CORREO PARA NOTIFICACIONES], teléfono [TELÉFONO DEL DENUNCIANTE].

FIRMAS: [NOMBRE DEL DENUNCIANTE]\\nCédula [CÉDULA DEL DENUNCIANTE]` },
  { g: 'Laboral', n: 'Recibo de salario', i: '💵', x: `# COMPROBANTE DE PAGO DE SALARIO
**Patrono:** [NOMBRE DEL PATRONO], cédula [CÉDULA DEL PATRONO]
**Persona trabajadora:** [NOMBRE DEL TRABAJADOR], cédula [CÉDULA DEL TRABAJADOR]
**Período:** del [INICIO DEL PERÍODO] al [FIN DEL PERÍODO]
## Ingresos
Salario ordinario: [SALARIO ORDINARIO]
Horas extra: [HORAS EXTRA]
Otros ingresos: [OTROS INGRESOS]
## Deducciones
CCSS y Banco Popular: [DEDUCCIÓN CCSS]
Impuesto al salario: [IMPUESTO AL SALARIO]
Otras deducciones: [OTRAS DEDUCCIONES]
**Neto recibido:** [SALARIO NETO] ([SALARIO NETO EN LETRAS])

FIRMAS: [NOMBRE DEL TRABAJADOR]\\nRecibí conforme` },
  { g: 'Sociedades', n: 'Acta de asamblea', i: '🏢', x: `# ACTA DE ASAMBLEA GENERAL [ORDINARIA O EXTRAORDINARIA] NÚMERO [NÚMERO DE ACTA]
Asamblea de [NOMBRE DE LA SOCIEDAD], cédula jurídica número [CÉDULA JURÍDICA], celebrada en [LUGAR DE LA ASAMBLEA], a las [HORA DE INICIO] del [FECHA DE LA ASAMBLEA].
## Asistencia y quórum
Están presentes: [SOCIOS PRESENTES Y ACCIONES], que representan el [PORCENTAJE DEL CAPITAL] del capital social. [FORMA DE CONVOCATORIA]
Preside [NOMBRE DEL PRESIDENTE] y actúa como secretario(a) [NOMBRE DEL SECRETARIO].
## Acuerdos
¶ [PRIMER ACUERDO]. Votación: [RESULTADO DE LA PRIMERA VOTACIÓN].
¶ [SEGUNDO ACUERDO]. Votación: [RESULTADO DE LA SEGUNDA VOTACIÓN].
¶ Se declaran firmes los acuerdos y se comisiona a [NOMBRE DEL NOTARIO] para protocolizar esta acta en lo conducente.
Sin más asuntos, se levanta la asamblea a las [HORA DE CIERRE].

FIRMAS: [NOMBRE DEL PRESIDENTE]\\nPRESIDENTE | [NOMBRE DEL SECRETARIO]\\nSECRETARIO(A)` },
  { g: 'Sociedades', n: 'Pacto constitutivo de S.A. (borrador)', i: '📑', x: `# BORRADOR DE PACTO CONSTITUTIVO DE SOCIEDAD ANÓNIMA
Borrador para que un notario lo revise y lo otorgue en escritura pública. Por sí solo no constituye la sociedad.
Comparecen: ${parte('DEL PRIMER SOCIO')}; y ${parte('DEL SEGUNDO SOCIO')}, y acuerdan constituir una sociedad anónima:
§ Nombre: La sociedad se denominará [NOMBRE DE LA SOCIEDAD], SOCIEDAD ANÓNIMA.
§ Domicilio: Su domicilio será [DOMICILIO SOCIAL]. Podrá abrir agencias o sucursales dentro o fuera del país.
§ Objeto: Se dedicará a [OBJETO SOCIAL].
§ Plazo: El plazo social será de [PLAZO SOCIAL] años.
§ Capital: El capital social es de [CAPITAL SOCIAL] ([CAPITAL SOCIAL EN LETRAS]), representado por [NÚMERO DE ACCIONES] acciones comunes y nominativas de [VALOR DE CADA ACCIÓN] cada una, suscritas y pagadas así: [SUSCRIPCIÓN Y PAGO].
§ Administración: Los negocios sociales estarán a cargo de una junta directiva formada por presidente, secretario y tesorero, nombrados por [PLAZO DE LOS CARGOS].
§ Representación: La representación judicial y extrajudicial corresponderá a [REPRESENTANTES], con facultades de [FACULTADES DE REPRESENTACIÓN].
§ Vigilancia: La vigilancia estará a cargo de un fiscal.
§ Asambleas: La asamblea ordinaria se reunirá al menos una vez al año, dentro de los tres meses siguientes al cierre del ejercicio económico. La convocatoria se hará por [FORMA DE CONVOCATORIA].
§ Reserva legal: De las utilidades netas de cada ejercicio se destinará un cinco por ciento a la reserva legal, hasta alcanzar el veinte por ciento del capital.
§ Nombramientos: Presidente: [NOMBRE DEL PRESIDENTE]. Secretario: [NOMBRE DEL SECRETARIO]. Tesorero: [NOMBRE DEL TESORERO]. Fiscal: [NOMBRE DEL FISCAL]. Agente residente, si corresponde: [AGENTE RESIDENTE].` },
  { g: 'Cartas y oficios', n: 'Carta formal', i: '📨', x: `[LUGAR DE FIRMA], [FECHA DE FIRMA]

**Señor(a):** [NOMBRE DEL DESTINATARIO]
[CARGO DEL DESTINATARIO]
[INSTITUCIÓN DEL DESTINATARIO]

**Asunto:** [ASUNTO]
Estimado(a) señor(a):
[MENSAJE PRINCIPAL]
Quedo a su disposición en [CORREO DE CONTACTO] y en el teléfono [TELÉFONO DE CONTACTO].
Atentamente,

FIRMAS: [NOMBRE DE QUIEN FIRMA]\\n[CARGO DE QUIEN FIRMA]` },
  { g: 'Cartas y oficios', n: 'Gestión ante Hacienda', i: '🏦', x: `# GESTIÓN ANTE LA ADMINISTRACIÓN TRIBUTARIA
**Señores:** Dirección General de Tributación, Administración Tributaria de [SEDE]
Quien suscribe, ${parte('DEL CONTRIBUYENTE')}, en calidad de [CONDICIÓN DE QUIEN FIRMA], me presento a gestionar lo siguiente:
**Impuesto y período:** [IMPUESTO Y PERÍODO]
**Referencia:** [NÚMERO DE OFICIO O EXPEDIENTE]
## Hechos
¶ [PRIMER HECHO]
¶ [SEGUNDO HECHO]
## Fundamento
[FUNDAMENTO LEGAL]
## Petición
[PETICIÓN CONCRETA]
## Pruebas y notificaciones
Adjunto: [DOCUMENTOS ADJUNTOS]. Señalo para notificaciones: [CORREO PARA NOTIFICACIONES].

FIRMAS: [NOMBRE DEL CONTRIBUYENTE]\\nCédula [CÉDULA DEL CONTRIBUYENTE]` },
  { g: 'Cartas y oficios', n: 'Recibo de dinero', i: '🧾', x: `# RECIBO DE DINERO
**Por:** [MONTO RECIBIDO]
Recibí de [NOMBRE DE QUIEN PAGA], cédula número [CÉDULA DE QUIEN PAGA], la suma de [MONTO RECIBIDO] ([MONTO RECIBIDO EN LETRAS]), por concepto de [CONCEPTO DEL PAGO].
**Forma de pago:** [FORMA DE PAGO]
**Saldo pendiente:** [SALDO PENDIENTE]
Firmo en [LUGAR DE FIRMA], el [FECHA DE FIRMA].

FIRMAS: [NOMBRE DE QUIEN RECIBE]\\nCédula [CÉDULA DE QUIEN RECIBE]` },
  { g: 'Cartas y oficios', n: 'Oferta para una contratación', i: '📬', x: `# CARTA DE PRESENTACIÓN DE OFERTA
**Señores:** [INSTITUCIÓN CONTRATANTE]
**Procedimiento:** [NÚMERO DE PROCEDIMIENTO]
**Objeto:** [OBJETO DE LA CONTRATACIÓN]
[NOMBRE DEL OFERENTE], cédula número [CÉDULA DEL OFERENTE], representada por [NOMBRE DEL REPRESENTANTE], presenta esta oferta:
§ Precio: El precio total es de [PRECIO DE LA OFERTA] ([PRECIO DE LA OFERTA EN LETRAS]), con impuestos [INCLUIDOS O NO INCLUIDOS].
§ Plazo de entrega: [PLAZO DE ENTREGA].
§ Vigencia de la oferta: [VIGENCIA DE LA OFERTA].
§ Forma de pago: [FORMA DE PAGO].
§ Experiencia: [EXPERIENCIA DEL OFERENTE].
Adjunto las declaraciones y certificaciones que exige el pliego de condiciones. Las ofertas al sector público se presentan por SICOP.

FIRMAS: [NOMBRE DEL REPRESENTANTE]\\nPor el oferente` },
  { g: 'Personal y negocio', n: 'Currículum', i: '👤', x: `# [NOMBRE COMPLETO]
[PROFESIÓN]
[TELÉFONO] · [CORREO] · [LUGAR DE RESIDENCIA]
## Perfil
[PERFIL EN TRES LÍNEAS]
## Experiencia
**[PUESTO MÁS RECIENTE]**, [EMPRESA MÁS RECIENTE] ([PERÍODO MÁS RECIENTE])
[LOGROS DEL PUESTO MÁS RECIENTE]
**[PUESTO ANTERIOR]**, [EMPRESA ANTERIOR] ([PERÍODO ANTERIOR])
[LOGROS DEL PUESTO ANTERIOR]
## Formación
[TÍTULOS E INSTITUCIONES]
## Idiomas y habilidades
[IDIOMAS Y HABILIDADES]
## Referencias
[REFERENCIAS]` },
  { g: 'Personal y negocio', n: 'Plan de negocio', i: '📈', x: `# PLAN DE NEGOCIO: [NOMBRE DEL NEGOCIO]
## Resumen
[RESUMEN DEL NEGOCIO]
## Problema y solución
[PROBLEMA QUE RESUELVE]
[PRODUCTO O SERVICIO]
## Mercado
[CLIENTES Y TAMAÑO DEL MERCADO]
[COMPETENCIA]
## Operación
[UBICACIÓN, EQUIPO Y PROVEEDORES]
## Permisos en Costa Rica
Uso de suelo y patente municipal, permiso sanitario si corresponde, inscripción en Hacienda, CCSS como patrono y póliza de riesgos del trabajo.
## Finanzas
Inversión inicial: [INVERSIÓN INICIAL]
Gastos fijos por mes: [GASTOS FIJOS]
Ventas esperadas por mes: [VENTAS ESPERADAS]
## Riesgos
[RIESGOS Y CÓMO SE ATIENDEN]` },
];
const CLAUSULAS = [
  ['Confidencialidad', 'Las partes guardarán reserva sobre la información que conozcan con ocasión de este contrato, durante su vigencia y por [PLAZO DE CONFIDENCIALIDAD] después de su terminación.'],
  ['Cláusula penal', 'En caso de incumplimiento, la parte incumpliente pagará a la otra la suma de [MONTO DE LA PENALIDAD] ([MONTO DE LA PENALIDAD EN LETRAS]) por concepto de cláusula penal.'],
  ['Resolución por incumplimiento', 'El incumplimiento grave de cualquiera de las obligaciones facultará a la parte cumpliente para resolver el contrato, si la otra no lo corrige dentro de los [DÍAS PARA CORREGIR] días hábiles siguientes al requerimiento escrito.'],
  ['Terminación anticipada', 'Cualquiera de las partes podrá terminar el contrato mediante aviso escrito con [DÍAS DE PREAVISO] días naturales de anticipación.'],
  ['Fuerza mayor', 'Ninguna de las partes responderá por el incumplimiento causado por caso fortuito o fuerza mayor debidamente demostrados. La parte afectada lo comunicará a la otra tan pronto le sea posible.'],
  ['Cesión', 'Ninguna de las partes podrá ceder este contrato, total o parcialmente, sin autorización previa y escrita de la otra.'],
  ['Arbitraje', 'Las controversias que surjan de este contrato se resolverán mediante arbitraje de [TIPO DE ARBITRAJE], administrado por [CENTRO DE ARBITRAJE] conforme a su reglamento, con sede en San José, Costa Rica.'],
  ['Conciliación previa', 'Antes de acudir a la vía judicial o arbitral, las partes intentarán resolver sus diferencias mediante conciliación, dentro de los [DÍAS PARA CONCILIAR] días hábiles siguientes a la solicitud de cualquiera de ellas.'],
  ['Ley aplicable', 'Este contrato se rige por las leyes de la República de Costa Rica.'],
  ['Notificaciones', 'Las partes señalan para notificaciones los siguientes correos electrónicos: [CORREO DE LA PRIMERA PARTE] y [CORREO DE LA SEGUNDA PARTE]. Cualquier cambio deberá comunicarse por escrito.'],
  ['Protección de datos', 'Las partes tratarán los datos personales que conozcan únicamente para los fines de este contrato y conforme a la Ley de Protección de la Persona frente al Tratamiento de sus Datos Personales, número 8968.'],
  ['Integridad del acuerdo', 'Este contrato contiene la totalidad de lo acordado y sustituye cualquier acuerdo anterior sobre el mismo objeto. Sus modificaciones deberán constar por escrito firmado por ambas partes.'],
  ['Divisibilidad', 'La nulidad de alguna cláusula no afectará la validez de las demás.'],
  ['Estimación fiscal', 'Para efectos fiscales, este contrato se estima en la suma de [MONTO DE LA ESTIMACIÓN] ([MONTO DE LA ESTIMACIÓN EN LETRAS]).'],
];
