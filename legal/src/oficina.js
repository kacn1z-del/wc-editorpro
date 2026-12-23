/* Machotes de oficina que traía la app. Además del marcado de siempre: "|= a | b" encabezado de tabla, "| a | b" fila,
   y "texto ..... monto" renglón con puntos hasta el margen. */
PLANTILLAS.push(
  { g: 'Oficina', n: 'Informe ejecutivo', i: '📋', x: `# INFORME EJECUTIVO
**Proyecto:** [NOMBRE DEL PROYECTO]
**Fecha:** [FECHA]
**Preparado por:** [NOMBRE DE QUIEN PREPARA]
## 1. Resumen
[RESUMEN EN POCAS LÍNEAS]
## 2. Objetivos
1. [PRIMER OBJETIVO]
2. [SEGUNDO OBJETIVO]
## 3. Resultados
|= Indicador | Meta | Resultado
| [INDICADOR] | [META] | [RESULTADO]
| [OTRO INDICADOR] | [OTRA META] | [OTRO RESULTADO]
## 4. Conclusiones y recomendaciones
[CONCLUSIONES]` },
  { g: 'Oficina', n: 'Minuta de reunión', i: '📝', x: `# MINUTA DE REUNIÓN
| **Fecha** | [FECHA]
| **Hora** | [HORA]
| **Lugar** | [LUGAR]
| **Participantes** | [PARTICIPANTES]
## Temas tratados
1. [PRIMER TEMA]
2. [SEGUNDO TEMA]
## Acuerdos
|= Acuerdo | Responsable | Fecha límite
| [ACUERDO] | [RESPONSABLE] | [FECHA LÍMITE]
| [OTRO ACUERDO] | [OTRO RESPONSABLE] | [OTRA FECHA LÍMITE]` },
  { g: 'Oficina', n: 'Memorando', i: '📬', x: `# MEMORANDO INTERNO
| **Para** | [DESTINATARIO]
| **De** | [REMITENTE]
| **Fecha** | [FECHA]
| **Asunto** | [ASUNTO]

Por este medio le informo que [MENSAJE].

FIRMAS: [REMITENTE]` },
  { g: 'Oficina', n: 'Propuesta ejecutiva', i: '📊', x: `# PROPUESTA
**Preparada para:** [CLIENTE]
**Fecha:** [FECHA]
## Situación actual
[PROBLEMA O NECESIDAD DEL CLIENTE]
## Solución propuesta
[SOLUCIÓN]
## Inversión
|= Concepto | Monto
| [CONCEPTO] | [MONTO DEL CONCEPTO]
| **Total estimado** | [MONTO TOTAL]
## Vigencia
Esta propuesta vence el [FECHA DE VENCIMIENTO].

FIRMAS: [NOMBRE DE QUIEN FIRMA]` },
  { g: 'Oficina', n: 'Boletín informativo', i: '📰', x: `# BOLETÍN INFORMATIVO
> Edición N.º [NÚMERO DE EDICIÓN] · [FECHA]
## Noticias principales
[NOTICIA PRINCIPAL]
## Próximos eventos
|= Evento | Fecha | Lugar
| [EVENTO] | [FECHA DEL EVENTO] | [LUGAR DEL EVENTO]
## Contacto
[CORREO DE CONTACTO] · [TELÉFONO DE CONTACTO]` },
  { g: 'Oficina', n: 'Acuse de recibo', i: '📥', x: `# ACUSE DE RECIBO
> [LUGAR], [FECHA]
Hago constar que recibí de [NOMBRE DE QUIEN ENTREGA] los siguientes documentos:
|= Documento | Cantidad de folios
| [DOCUMENTO] | [CANTIDAD DE FOLIOS]
| [OTRO DOCUMENTO] | [OTRA CANTIDAD DE FOLIOS]

Se reciben para revisión. El recibo no implica aceptación de su contenido.

FIRMAS: Recibe: [NOMBRE DE QUIEN RECIBE]\\nCédula [CÉDULA DE QUIEN RECIBE] | Entrega: [NOMBRE DE QUIEN ENTREGA]` },
  { g: 'Oficina', n: 'Carta de recomendación', i: '⭐', x: `> [LUGAR], [FECHA]
**A quien interese:**

Hago constar que conozco a [NOMBRE DE LA PERSONA], cédula de identidad número [CÉDULA DE LA PERSONA], desde hace [TIEMPO DE CONOCERLA], por [RELACIÓN LABORAL O PERSONAL].

En ese tiempo ha demostrado ser una persona responsable, honesta y [OTRAS CUALIDADES], por lo que la recomiendo para [PUESTO O FIN].

Quedo a disposición para ampliar esta información al teléfono [TELÉFONO].

Atentamente,

FIRMAS: [NOMBRE DE QUIEN RECOMIENDA]\\n[PUESTO DE QUIEN RECOMIENDA]` },
  { g: 'Oficina', n: 'Solicitud de información', i: '🔎', x: `> [LUGAR], [FECHA]
**Señores**
**[INSTITUCIÓN]**

[NOMBRE DE QUIEN SOLICITA], cédula de identidad número [CÉDULA DE QUIEN SOLICITA], solicito la siguiente información de carácter público, con base en los artículos 27 y 30 de la Constitución Política:

1. [INFORMACIÓN SOLICITADA]
2. [OTRA INFORMACIÓN SOLICITADA]

Agradezco que la respuesta se envíe al correo [CORREO PARA NOTIFICACIONES].

FIRMAS: [NOMBRE DE QUIEN SOLICITA]` },
  { g: 'Oficina', n: 'Autorización simple', i: '✍️', x: `# AUTORIZACIÓN
> [LUGAR], [FECHA]
Yo, [NOMBRE DE QUIEN AUTORIZA], cédula de identidad número [CÉDULA DE QUIEN AUTORIZA], autorizo a [NOMBRE DE LA PERSONA AUTORIZADA], cédula de identidad número [CÉDULA DE LA PERSONA AUTORIZADA], para que en mi nombre realice únicamente el siguiente trámite: [TRÁMITE], ante [INSTITUCIÓN].

Esta autorización vence el [FECHA DE VENCIMIENTO].

FIRMAS: [NOMBRE DE QUIEN AUTORIZA] | [NOMBRE DE LA PERSONA AUTORIZADA]

Nota: es para trámites sencillos. Si el acto exige un poder especial, usá el machote de poder y consultá con un notario o una notaria.` },
  { g: 'Precios y cobros', n: 'Lista de servicios y precios', i: '🏷️', x: `# LISTA DE PRECIOS
**[NOMBRE DEL NEGOCIO]**
## Servicios
[SERVICIO 1] ..... [MONTO 1]
[SERVICIO 2] ..... [MONTO 2]
[SERVICIO 3] ..... [MONTO 3]
[SERVICIO 4] ..... [MONTO 4]

Precios vigentes a partir del [FECHA]. [CON O SIN IVA INCLUIDO].` },
  { g: 'Precios y cobros', n: 'Comparación de precios', i: '⚖️', x: `# COMPARACIÓN DE PRECIOS
**Producto o servicio:** [PRODUCTO O SERVICIO]
|= Proveedor | Precio | Plazo de entrega | Garantía
| [PROVEEDOR A] | [MONTO A] | [PLAZO A] | [GARANTÍA A]
| [PROVEEDOR B] | [MONTO B] | [PLAZO B] | [GARANTÍA B]
| [PROVEEDOR C] | [MONTO C] | [PLAZO C] | [GARANTÍA C]

**Recomendación:** [RECOMENDACIÓN]` },
  { g: 'Precios y cobros', n: 'Planes o suscripciones', i: '📦', x: `# PLANES DE [SERVICIO]
|= | Básico | Profesional | Empresa
| **Precio por mes** | [MONTO BÁSICO] | [MONTO PROFESIONAL] | [MONTO EMPRESA]
| [BENEFICIO 1] | ✓ | ✓ | ✓
| [BENEFICIO 2] | – | ✓ | ✓
| [BENEFICIO 3] | – | – | ✓

[CONDICIONES DE PAGO Y CANCELACIÓN]` },
  { g: 'Precios y cobros', n: 'Detalle de factura (borrador)', i: '🧾', x: `# DETALLE DE FACTURA
| **Emisor** | [NOMBRE DEL EMISOR], cédula [CÉDULA DEL EMISOR]
| **Cliente** | [NOMBRE DEL CLIENTE], cédula [CÉDULA DEL CLIENTE]
| **Fecha** | [FECHA]
| **Condición de venta** | [CONTADO O CRÉDITO]
|= Detalle | Cantidad | Precio unitario | Total
| [DETALLE] | [CANTIDAD] | [MONTO UNITARIO] | [MONTO DE LÍNEA]
| | | **Subtotal** | [MONTO SUBTOTAL]
| | | **IVA** | [MONTO DEL IVA]
| | | **Total** | [MONTO TOTAL]

Este documento es solo un borrador. No sustituye el comprobante electrónico autorizado por el Ministerio de Hacienda.` },
  { g: 'Precios y cobros', n: 'Constancia de timbres', i: '📎', x: `# CONSTANCIA DE TIMBRES
**Expediente o escritura:** [NÚMERO DE EXPEDIENTE]
**Profesional responsable:** [NOMBRE DEL ABOGADO], carné [CARNÉ DEL ABOGADO]
|= Timbre o especie fiscal | Comprobante | Monto
| [TIMBRE] | [NÚMERO DE COMPROBANTE] | [MONTO DEL TIMBRE]
| [OTRO TIMBRE] | [OTRO COMPROBANTE] | [MONTO DEL OTRO TIMBRE]

**Total:** [MONTO TOTAL] ([MONTO TOTAL EN LETRAS]).

[LUGAR], [FECHA].

FIRMAS: Lic(da). [NOMBRE DEL ABOGADO]\\nCarné [CARNÉ DEL ABOGADO]` },
);
