/**
 * Textos legales en español (versión que prevalece). El tipo está en en-US/legal.ts.
 * Formato: "**texto**" se muestra en negrita.
 */
import type { TextosLegales } from '../en-US/legal';

const legal: TextosLegales = {
  avisoTraduccion: '',

  aviso: {
    titulo: 'Aviso legal',
    metaTitulo: 'Aviso Legal | SpanishNook',
    metaDescripcion:
      'Aviso legal de SpanishNook. Información sobre la titularidad del sitio web, datos de contacto y condiciones de uso de www.spanishnook.com.',
    secciones: [
      {
        titulo: 'Responsable de la web',
        parrafos: [
          'De conformidad con la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y Comercio Electrónico (LSSICE), se informa que la titularidad de este Sitio Web www.spanishnook.com corresponde a:',
        ],
        lista: [
          'Responsable/titular: Paula Fortes Esparza',
          'Nombre comercial: SpanishNook',
          'NIF: 77127036D',
          'Dirección: Barcelona, España',
          'Teléfono: +34 694280178',
          'Email: info@spanishnook.com',
        ],
      },
      {
        titulo: 'Objeto',
        parrafos: [
          'La presente web tiene como finalidad ofrecer servicios de enseñanza de español online mediante clases en vivo y venta de productos relacionados.',
        ],
      },
      {
        titulo: 'Condiciones de uso',
        parrafos: [
          'El acceso, navegación y uso del Sitio Web atribuye la condición de Usuario, por lo que se aceptan, desde dicho acceso, todas las condiciones de uso aquí establecidas, sin perjuicio de la aplicación de la correspondiente normativa legal de obligado cumplimiento.',
        ],
      },
      {
        titulo: 'Limitación de responsabilidad',
        parrafos: [
          'La persona titular no se hace responsable de los daños que pudieran derivarse del mal uso de la web ni de enlaces externos a los que pueda redirigir.',
        ],
      },
      {
        titulo: 'Propiedad intelectual e industrial',
        parrafos: [
          'Todos los contenidos del Sitio Web, incluyendo textos, vídeos, imágenes, material didáctico, logotipos y diseño gráfico, son titularidad de SpanishNook o se dispone de los derechos necesarios para su uso, y están protegidos por la normativa de propiedad intelectual e industrial.',
          'Queda prohibida la reproducción, distribución o comunicación pública de dichos contenidos sin la autorización expresa de la titular.',
        ],
      },
    ],
  },

  privacidad: {
    titulo: 'Política de privacidad',
    metaTitulo: 'Política de Privacidad | SpanishNook',
    metaDescripcion:
      'Política de privacidad de SpanishNook. Cómo tratamos tus datos personales, qué proveedores usamos y cuáles son tus derechos.',
    actualizado: 'Última actualización: 19 de diciembre de 2026',
    secciones: [
      {
        titulo: 'I. Política de privacidad y protección de datos',
        parrafos: [
          'Respetando lo establecido en la legislación vigente, SpanishNook se compromete a adoptar las medidas técnicas y organizativas necesarias, según el nivel de seguridad adecuado al riesgo de los datos recogidos.',
          'Esta política de privacidad está adaptada a la normativa española y europea vigente en materia de protección de datos personales en internet. En concreto, respeta las siguientes normas:',
        ],
        lista: [
          'El Reglamento (UE) 2016/679 del Parlamento Europeo y del Consejo, de 27 de abril de 2016, relativo a la protección de las personas físicas en lo que respecta al tratamiento de datos personales y a la libre circulación de estos datos (Reglamento General de Protección de Datos, RGPD).',
          'La Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales (LOPD-GDD).',
          'La Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE).',
        ],
      },
      {
        titulo: 'Identidad del responsable del tratamiento',
        subtitulo: true,
        parrafos: [
          'La responsable del tratamiento de los datos personales recogidos en este Sitio Web es Paula Fortes Esparza, con NIF 77127036D (en adelante, Responsable del tratamiento). Sus datos de contacto son:',
        ],
        lista: [
          'Dirección: Barcelona, España',
          'Teléfono de contacto: +34 694280178',
          'Email de contacto: info@spanishnook.com',
        ],
      },
      {
        titulo: 'Registro de datos de carácter personal',
        subtitulo: true,
        parrafos: [
          'En cumplimiento de lo establecido en el RGPD y la LOPD-GDD, le informamos que los datos personales recabados por SpanishNook mediante los formularios de sus páginas serán tratados con el fin de facilitar, agilizar y cumplir los compromisos establecidos entre SpanishNook y el Usuario, mantener la relación que se establezca en los formularios que este rellene o atender una solicitud o consulta del mismo. Asimismo, de conformidad con el RGPD y la LOPD-GDD, salvo que sea de aplicación la excepción prevista en el artículo 30.5 del RGPD, se mantiene un registro de actividades de tratamiento que especifica, según sus finalidades, las actividades de tratamiento llevadas a cabo y las demás circunstancias establecidas en el RGPD.',
        ],
      },
      {
        titulo: 'Principios aplicables al tratamiento de los datos personales',
        subtitulo: true,
        parrafos: [
          'El tratamiento de los datos personales del Usuario se someterá a los principios recogidos en el artículo 5 del RGPD y en el artículo 4 y siguientes de la Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales.',
        ],
      },
      {
        titulo: 'Categorías de datos personales',
        subtitulo: true,
        parrafos: [
          'SpanishNook trata únicamente los datos que el Usuario facilita o que se generan al utilizar el servicio:',
        ],
        lista: [
          'Cuenta: nombre, apellido, correo electrónico y, si se indica, teléfono.',
          'Perfil de estudiante: idioma nativo, nivel, experiencia previa, uso del español e intereses.',
          'Clases y compras: reservas, cursos, créditos, materiales y pagos (sin los datos completos de la tarjeta).',
          'Mensajes enviados mediante el formulario de contacto y correo electrónico facilitado para una lista de espera.',
          'Opiniones: si se publican, se muestran el nombre, el país, la valoración y el comentario del Usuario.',
        ],
        despues: [
          'No se solicitan categorías especiales de datos (artículo 9 del RGPD), como los datos de salud.',
        ],
      },
      {
        titulo: 'Base legal para el tratamiento de los datos personales',
        subtitulo: true,
        lista: [
          'Ejecución del contrato: gestión de la cuenta, las clases, los cursos, las compras y las comunicaciones relacionadas.',
          'Consentimiento: respuesta a los mensajes, avisos de las listas de espera, publicación de opiniones y cookies de análisis. El Usuario puede retirarlo en cualquier momento, sin que ello afecte a los tratamientos anteriores.',
          'Obligación legal: conservación de las facturas y los datos fiscales.',
          'Interés legítimo: protección del Sitio Web frente a usos abusivos, por ejemplo mediante la limitación de envíos repetidos de un formulario.',
        ],
      },
      {
        titulo: 'Finalidad del tratamiento de los datos personales',
        subtitulo: true,
        lista: [
          'Crear y gestionar la cuenta del Usuario.',
          'Facilitar el acceso a las clases, los cursos y los materiales.',
          'Gestionar los pagos a través de Stripe.',
          'Enviar comunicaciones sobre reservas y compras, y atender consultas.',
          'Conocer las páginas visitadas mediante Google Analytics, solo con el consentimiento del Usuario.',
        ],
        despues: [
          'SpanishNook no envía publicidad, no vende los datos personales y no toma decisiones automatizadas sobre el Usuario.',
        ],
      },
      {
        titulo: 'Períodos de retención de los datos personales',
        subtitulo: true,
        lista: [
          'Cuenta, perfil y reservas: mientras el Usuario mantenga su cuenta. Puede eliminarla en cualquier momento desde su área personal, lo que conlleva la supresión de estos datos.',
          'Facturas y pagos: durante el plazo que exige la ley, también en Stripe.',
          'Mensajes de contacto: hasta que se resuelva la consulta o el Usuario solicite su supresión.',
          'Lista de espera: hasta que se comunique la apertura del curso o el Usuario solicite la baja.',
          'Protección frente a usos abusivos: se conserva durante unos días una huella cifrada de la dirección IP. La dirección IP no se almacena en claro.',
        ],
      },
      {
        titulo: 'Destinatarios de los datos personales',
        subtitulo: true,
        parrafos: [
          'Los datos no se ceden a terceros salvo obligación legal. Para prestar el servicio, SpanishNook utiliza los siguientes proveedores, que actúan como encargados del tratamiento:',
        ],
        lista: [
          'Supabase: alojamiento de las cuentas de usuario y de la base de datos (servidores en la Unión Europea, París).',
          'Render: alojamiento de la web.',
          'Stripe: gestión de los pagos. SpanishNook no tiene acceso a los datos completos de las tarjetas.',
          'Google: inicio de sesión con cuenta de Google; Google Calendar y Google Meet para las clases (el correo electrónico del Usuario puede aparecer en la invitación de la clase); Google Analytics, solo si se aceptan las cookies de análisis.',
          'Resend: envío de correos electrónicos (confirmaciones de reserva, avisos y mensajes de la cuenta).',
        ],
        despues: [
          'Algunos de estos proveedores pueden estar ubicados fuera del Espacio Económico Europeo, aplicándose en todo caso las garantías adecuadas conforme al RGPD (decisiones de adecuación o cláusulas contractuales tipo).',
        ],
      },
      {
        titulo: 'Datos recibidos de Google',
        subtitulo: true,
        parrafos: [
          'Cuando el Usuario inicia sesión con Google, SpanishNook recibe únicamente su nombre, su dirección de correo electrónico y su foto de perfil. Estos datos se utilizan exclusivamente para crear la cuenta, identificar al Usuario y enviarle comunicaciones sobre sus clases. No se utilizan con fines publicitarios, no se venden y no se comparten con terceros distintos de los proveedores indicados en el apartado anterior.',
          'El uso que SpanishNook hace de la información recibida de las API de Google cumple la Política de datos de usuario de los servicios de API de Google (Google API Services User Data Policy), incluidos los requisitos de uso limitado.',
        ],
      },
      {
        titulo: 'Secreto y seguridad de los datos personales',
        subtitulo: true,
        parrafos: [
          'El Sitio Web cuenta con un certificado SSL (Secure Socket Layer), que asegura que los datos personales se transmiten de forma segura y confidencial, al ser la transmisión de los datos entre el servidor y el Usuario, y en retroalimentación, totalmente cifrada o encriptada.',
          'Sin embargo, debido a que no puede garantizar la inexpugnabilidad de internet ni la ausencia total de hackers u otros que accedan de modo fraudulento a los datos personales, el Responsable del tratamiento se compromete a comunicar al Usuario sin dilación si se diera el caso de que ocurriera una violación de la seguridad de los datos personales que entrañe un alto riesgo para los derechos y libertades de las personas físicas.',
        ],
      },
      {
        titulo: 'Enlaces a sitios web de terceros',
        subtitulo: true,
        parrafos: [
          'El Sitio Web puede incluir hipervínculos o enlaces que permiten acceder a páginas web de terceros distintos de SpanishNook, y que por tanto no son operados por este. Los titulares de dichos sitios web dispondrán de sus propias políticas de protección de datos, siendo ellos mismos, en cada caso, responsables de los ficheros y prácticas de privacidad.',
        ],
      },
      {
        titulo: 'Derechos del Usuario',
        subtitulo: true,
        parrafos: [
          'El Usuario podrá ejercer en cualquier momento sus derechos de acceso, rectificación, supresión, limitación, portabilidad y oposición enviando un correo a info@spanishnook.com. Si considera que no se han atendido correctamente sus derechos, puede presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD: https://www.aepd.es/).',
        ],
      },
      {
        titulo: 'II. Aceptación y cambios en la política de privacidad',
        parrafos: [
          'Las modificaciones de esta política se publicarán en esta página con su fecha de actualización. Cuando un cambio requiera el consentimiento del Usuario, se solicitará previamente.',
        ],
      },
    ],
  },

  cookies: {
    titulo: 'Política de cookies',
    metaTitulo: 'Política de Cookies | SpanishNook',
    metaDescripcion:
      'Política de cookies de SpanishNook. Información sobre las cookies que utilizamos, su finalidad y cómo gestionarlas.',
    intro: [
      'En esta página se informa de manera clara y accesible sobre el uso de cookies en el Sitio Web www.spanishnook.com.',
    ],
    secciones: [
      {
        titulo: 'Qué son las cookies',
        parrafos: [
          'El acceso a este Sitio Web puede implicar la utilización de cookies. Las cookies son pequeños archivos de información que se almacenan en el navegador del Usuario —en los distintos dispositivos que pueda utilizar para navegar— y que permiten al Sitio Web recordar cierta información sobre su visita, como sus preferencias o datos técnicos, con el fin de mejorar su experiencia de navegación. Las cookies no dañan el dispositivo del Usuario ni permiten acceder a información personal almacenada en el mismo.',
        ],
      },
      {
        titulo: 'Tipos de cookies utilizadas',
        parrafos: [
          'El Sitio Web utiliza las siguientes cookies y datos almacenados en el navegador:',
        ],
        lista: [
          '**Necesarias (propias).** Mantienen la sesión iniciada, conservan el carrito de clases y recuerdan la elección realizada en el aviso de cookies. No requieren consentimiento.',
          '**Idioma (propia, sn_idioma).** Recuerda el idioma elegido. Su duración es de un año.',
          '**Análisis (Google Analytics: _ga y _ga_…).** Permiten conocer las páginas visitadas. Su duración máxima es de dos años y solo se instalan con el consentimiento del Usuario.',
        ],
        despues: [
          'El pago se realiza en la página de Stripe, que utiliza sus propias cookies para procesarlo y prevenir el fraude. Los vídeos incrustados proceden de YouTube, que puede instalar sus propias cookies cuando el Usuario los abre.',
        ],
      },
      {
        titulo: 'Consentimiento para el uso de cookies',
        parrafos: [
          'En la primera visita se solicita al Usuario su consentimiento para las cookies de análisis. Si las rechaza o no responde, no se instalan y el Sitio Web funciona con normalidad. El Usuario puede modificar su elección en cualquier momento mediante el botón situado al final de esta página.',
        ],
      },
      {
        titulo: 'Cómo deshabilitar o eliminar cookies',
        parrafos: [
          'El Usuario puede deshabilitar, rechazar o eliminar las cookies instaladas en su dispositivo mediante la configuración de las opciones del navegador que esté utilizando (por ejemplo, Chrome, Firefox, Safari o Edge).',
          'La desactivación de algunas cookies puede afectar al correcto funcionamiento del Sitio Web.',
        ],
      },
    ],
  },

  condiciones: {
    titulo: 'Términos y condiciones',
    metaTitulo: 'Términos y Condiciones | SpanishNook',
    metaDescripcion:
      'Condiciones de las clases, packs, cursos y materiales de SpanishNook: pagos, cancelaciones, devoluciones y derecho de desistimiento.',
    actualizado: 'Última actualización: 19 de diciembre de 2026',
    secciones: [
      {
        titulo: 'Resumen',
        parrafos: [
          'Este resumen recoge los puntos principales. Las condiciones completas figuran en los apartados siguientes.',
        ],
        lista: [
          '**Clase individual:** si el Usuario la cancela con al menos 24 horas de antelación, recupera un crédito para otra clase, que no caduca. Con menos de 24 horas, la clase se considera impartida.',
          '**Curso con suscripción mensual:** el Usuario puede darse de baja en cualquier momento. No se realizan más cobros y el acceso se mantiene hasta el final del mes abonado.',
          '**Curso de fechas cerradas:** se abona en un único pago. Si el curso no llega a realizarse, se reembolsa el importe íntegro.',
          '**Reembolsos:** las cancelaciones se compensan con créditos, no con dinero. El reembolso es excepcional: se solicita por correo electrónico y lo valora SpanishNook.',
          '**Derecho de desistimiento:** lo anterior no afecta al derecho que la ley reconoce al Usuario para desistir durante los 14 días naturales siguientes a la compra.',
        ],
      },
      {
        titulo: 'Información general',
        parrafos: [
          'Los presentes Términos y Condiciones regulan la contratación de clases, packs, cursos y materiales a través de www.spanishnook.com (en adelante, el “Sitio Web”), cuya titular es Paula Fortes Esparza (en adelante, “SpanishNook”). Sus datos identificativos y de contacto figuran en el Aviso legal.',
          'A cada compra se le aplican las condiciones publicadas en el momento de realizarla. Las modificaciones posteriores no afectan a las compras ya efectuadas.',
        ],
      },
      {
        titulo: 'Requisitos del Usuario',
        parrafos: [
          'Para contratar, el Usuario debe ser mayor de 18 años, disponer de una cuenta en el Sitio Web y facilitar información veraz y actualizada.',
        ],
      },
      {
        titulo: 'Precios, pago y confirmación',
        parrafos: [
          'Los precios se expresan en euros (€) e incluyen los impuestos legalmente aplicables. El precio total se muestra siempre antes del pago.',
          'El pago se realiza con tarjeta a través de la pasarela segura Stripe. SpanishNook no tiene acceso a los datos completos de la tarjeta ni los almacena. De forma excepcional y previo acuerdo, podrán aceptarse pagos por transferencia bancaria, Bizum o Revolut, a los que se aplicarán estas mismas condiciones.',
          'Una vez confirmado el pago, la compra queda disponible en el área personal del Usuario. Las clases, los packs y los cursos se confirman, además, por correo electrónico.',
          'Si la hora o la plaza elegidas dejan de estar disponibles antes de completarse el pago, SpanishNook reembolsará el importe de lo que no haya podido reservarse.',
        ],
      },
      {
        titulo: 'Servicios y productos',
      },
      {
        titulo: 'Clases individuales y packs de créditos',
        subtitulo: true,
        parrafos: [
          'Las clases individuales se imparten online, en directo, en la fecha y hora elegidas por el Usuario. Pueden abonarse de una en una o mediante packs de 5 o 10 créditos.',
        ],
        lista: [
          'Cada crédito equivale a una clase del tipo adquirido: general o de conversación.',
          'Los créditos no caducan. Son personales y no pueden cederse a otra persona ni a otra cuenta.',
        ],
      },
      {
        titulo: 'Cursos en grupo con suscripción mensual',
        subtitulo: true,
        lista: [
          'La suscripción se cobra de forma automática cada mes hasta que el Usuario la cancela.',
          'Las clases tienen un horario fijo. La falta de asistencia no da derecho a recuperación ni a reembolso.',
          'La baja se tramita desde el área personal y no existe compromiso de permanencia.',
        ],
      },
      {
        titulo: 'Cursos en grupo de fechas cerradas',
        subtitulo: true,
        parrafos: [
          'Estos cursos tienen una fecha de inicio, una fecha de finalización y un horario determinados, que se indican en la ficha del curso.',
        ],
        lista: [
          'Se abonan en un único pago, que corresponde al curso completo. No se realizan cobros posteriores.',
          'La plaza es personal. La falta de asistencia a una sesión no da derecho a recuperación ni a reembolso.',
          'Si la ficha indica un número mínimo de alumnos y este no se alcanza, SpanishNook informará al Usuario y le reembolsará el importe íntegro.',
        ],
      },
      {
        titulo: 'Materiales descargables',
        subtitulo: true,
        parrafos: [
          'Los materiales son archivos PDF para uso personal. Una vez confirmado el pago, el Usuario puede descargarlos desde el Sitio Web con su cuenta.',
        ],
      },
      {
        titulo: 'Cancelaciones',
      },
      {
        titulo: 'Cancelación de una clase individual por el Usuario',
        subtitulo: true,
        lista: [
          '**Con 24 horas o más de antelación** (hora de Madrid): el Usuario puede cancelar la clase desde su área personal y recibe un crédito, también si la abonó con tarjeta. El crédito no caduca y puede utilizarse en cualquier momento. Para cambiar la fecha, debe cancelar la clase y reservar otra con dicho crédito.',
          '**Con menos de 24 horas de antelación, o en caso de no asistir:** la clase se considera impartida y no se recupera. SpanishNook valorará de forma individual las causas graves debidamente comunicadas, como una urgencia médica.',
        ],
      },
      {
        titulo: 'Baja de una suscripción',
        subtitulo: true,
        parrafos: [
          'La baja evita el siguiente cobro. El Usuario conserva el acceso hasta el final del mes abonado, cuyo importe no se reembolsa, salvo que se encuentre dentro del plazo de desistimiento.',
        ],
      },
      {
        titulo: 'Abandono de un curso de fechas cerradas',
        subtitulo: true,
        parrafos: [
          'Durante los 14 días naturales siguientes a la compra se aplica el derecho de desistimiento. Transcurrido ese plazo, el abandono del curso no da derecho a reembolso. SpanishNook valorará de forma individual las causas graves debidamente comunicadas.',
        ],
      },
      {
        titulo: 'Cancelación por parte de SpanishNook',
        subtitulo: true,
        lista: [
          '**Clase individual:** SpanishNook propondrá otra fecha o devolverá el crédito, que no caduca. Si ninguna de estas opciones resulta adecuada, el Usuario puede solicitar el reembolso de la clase por correo electrónico.',
          '**Sesión de un curso:** se impartirá en otra fecha. Si no fuera posible, se reembolsará la parte correspondiente a esa sesión.',
          '**Curso con suscripción:** no se realizarán más cobros y se reembolsará la parte del mes no disfrutada.',
          '**Curso de fechas cerradas:** se reembolsará el importe íntegro si el curso no ha comenzado o, si ya ha comenzado, la parte correspondiente a las sesiones no impartidas.',
        ],
      },
      {
        titulo: 'Derecho de desistimiento',
        parrafos: [
          'El Usuario que contrate como consumidor dispone de **14 días naturales desde la compra** para desistir, sin necesidad de indicar el motivo y sin penalización, conforme a los artículos 102 a 108 de la Ley General para la Defensa de los Consumidores y Usuarios. Este derecho es independiente del plazo de 24 horas para cancelar una clase.',
          'Si el Usuario solicita que el servicio comience antes de que finalice ese plazo y posteriormente desiste, abonará únicamente la parte proporcional ya impartida:',
        ],
        lista: [
          '**Clase individual:** se reembolsa si la clase aún no se ha impartido.',
          '**Pack de créditos:** se reembolsa el importe del pack, menos la parte proporcional de las clases ya impartidas. Los créditos restantes se retiran.',
          '**Suscripción:** el plazo se cuenta desde el alta. Se reembolsa el primer mes, menos la parte proporcional de las clases ya impartidas.',
          '**Curso de fechas cerradas:** se reembolsa el importe del curso, menos la parte proporcional de las sesiones ya impartidas. Si no ha comenzado, se reembolsa íntegramente.',
          '**Material descargable:** se reembolsa si el Usuario no lo ha descargado.',
        ],
        despues: [
          'El derecho de desistimiento se pierde cuando el servicio se ha prestado por completo o cuando comienza la descarga de un material, siempre que el Usuario haya aceptado expresamente el inicio antes de los 14 días y haya reconocido que perdería este derecho.',
        ],
      },
      {
        titulo: 'Cómo ejercer el derecho de desistimiento',
        subtitulo: true,
        parrafos: [
          'El Usuario debe enviar un correo electrónico a info@spanishnook.com antes de que finalice el plazo, indicando que desea desistir y la compra a la que se refiere. Puede utilizar, si lo desea, el siguiente modelo:',
          '«A la atención de Paula Fortes Esparza (SpanishNook), info@spanishnook.com: por la presente comunico que desisto de la compra de [servicio o material], realizada el [fecha]. Nombre: [nombre]. Correo electrónico de la cuenta: [correo]. Fecha: [fecha].»',
          'SpanishNook confirmará por correo electrónico la recepción de la solicitud.',
        ],
      },
      {
        titulo: 'Reembolsos',
        parrafos: [
          'Con carácter general, las cancelaciones se compensan con créditos que no caducan y no con la devolución del dinero. Cada pago genera una comisión bancaria que no se recupera aunque se devuelva el importe.',
          'De forma excepcional y por causas justificadas, el Usuario puede solicitar un reembolso escribiendo a info@spanishnook.com. SpanishNook valorará cada caso y comunicará su decisión por correo electrónico. La solicitud no implica su concesión automática.',
          'Lo anterior no limita el derecho de desistimiento ni los demás reembolsos que establecen la ley y estas condiciones.',
          'Los reembolsos se efectúan por el mismo medio de pago utilizado en la compra y sin coste para el Usuario. En caso de desistimiento, se realizan en un plazo máximo de 14 días naturales desde su comunicación. La entidad bancaria puede tardar unos días más en reflejar el abono.',
          'El reembolso íntegro conlleva la retirada de lo adquirido: los créditos, la plaza en el curso o el acceso al material.',
        ],
      },
      {
        titulo: 'Atención al Usuario y garantía',
        parrafos: [
          'Las consultas, solicitudes y reclamaciones pueden dirigirse a info@spanishnook.com, indicando el nombre, el correo electrónico de la cuenta y la compra correspondiente.',
          'Si un servicio o material no se ajusta a lo contratado, el Usuario tiene derecho a su corrección o, cuando no sea posible, a una reducción del precio o al reembolso, en los términos previstos por la ley.',
        ],
      },
      {
        titulo: 'Responsabilidad',
        parrafos: [
          'SpanishNook no garantiza resultados concretos de aprendizaje, ya que estos dependen también de la dedicación del Usuario.',
          'El Usuario debe disponer de conexión a internet y de un dispositivo con cámara y micrófono. SpanishNook no responde de los fallos de la conexión o del equipo del Usuario. Si la clase no puede impartirse por causas atribuibles a SpanishNook o a la plataforma utilizada, se aplicará lo previsto en el apartado «Cancelación por parte de SpanishNook».',
        ],
      },
      {
        titulo: 'Propiedad intelectual',
        parrafos: [
          'Los materiales de SpanishNook son para uso personal y educativo del Usuario. Queda prohibida su reproducción, distribución o venta sin autorización expresa por escrito.',
        ],
      },
      {
        titulo: 'Legislación aplicable y jurisdicción',
        parrafos: [
          'Las presentes condiciones se rigen por la legislación española. El Usuario que actúe como consumidor conserva los derechos que le reconozca la ley de su país de residencia y puede reclamar ante los tribunales de su domicilio.',
        ],
      },
    ],
  },
};

export default legal;
