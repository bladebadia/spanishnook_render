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
          'Tratamos solo los datos que nos das o que se generan al usar el servicio:',
        ],
        lista: [
          'Cuenta: nombre, apellido, email y, si lo indicas, teléfono.',
          'Perfil de estudiante: idioma nativo, nivel, experiencia previa, uso del español e intereses.',
          'Clases y compras: reservas, cursos, créditos, materiales y pagos (sin los datos completos de la tarjeta).',
          'Mensajes que nos envías por el formulario de contacto y email con el que te apuntas a una lista de espera.',
          'Opiniones: si envías una y la publicamos, se muestran tu nombre, tu país, tu valoración y tu comentario.',
        ],
        despues: [
          'No pedimos datos especialmente protegidos (artículo 9 del RGPD), como los de salud.',
        ],
      },
      {
        titulo: 'Base legal para el tratamiento de los datos personales',
        subtitulo: true,
        lista: [
          'Ejecución del contrato: gestionar tu cuenta, tus clases, tus cursos, tus compras y los correos sobre ellos.',
          'Consentimiento: responder a tus mensajes, avisarte si estás en una lista de espera, publicar tu opinión y usar las cookies de análisis. Puedes retirarlo cuando quieras, sin que eso afecte a lo ya hecho.',
          'Obligación legal: conservar las facturas y los datos fiscales.',
          'Interés legítimo: proteger la web frente a abusos, por ejemplo limitando los envíos repetidos de un formulario.',
        ],
      },
      {
        titulo: 'Finalidad del tratamiento de los datos personales',
        subtitulo: true,
        lista: [
          'Crear y gestionar tu cuenta.',
          'Darte acceso a las clases, los cursos y los materiales.',
          'Gestionar los pagos a través de Stripe.',
          'Enviarte correos sobre tus reservas y compras, y responder a tus consultas.',
          'Saber qué páginas se visitan, con Google Analytics y solo si lo aceptas.',
        ],
        despues: [
          'No enviamos publicidad, no vendemos tus datos y no tomamos decisiones automatizadas sobre ti.',
        ],
      },
      {
        titulo: 'Períodos de retención de los datos personales',
        subtitulo: true,
        lista: [
          'Cuenta, perfil y reservas: mientras tengas la cuenta. Puedes eliminarla cuando quieras desde tu área personal y se borran esos datos.',
          'Facturas y pagos: el tiempo que exige la ley, también en Stripe.',
          'Mensajes de contacto: hasta que se resuelva tu consulta o pidas que los borremos.',
          'Lista de espera: hasta que te avisamos de que el curso está abierto o nos pides salir.',
          'Protección frente a abusos: una huella cifrada de la dirección IP, que se borra a los pocos días. No guardamos la IP en claro.',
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
          'Google: inicio de sesión con cuenta de Google; Google Calendar y Google Meet para las clases (tu email puede aparecer en la invitación de la clase); Google Analytics, solo si aceptas las cookies de análisis.',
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
          'Si inicias sesión con Google, solo recibimos tu nombre, tu dirección de email y tu foto de perfil. Los usamos únicamente para crear tu cuenta, identificarte al entrar y comunicarnos contigo sobre tus clases. No los usamos para publicidad, no los vendemos y no los compartimos con terceros distintos de los proveedores indicados arriba. Puedes retirar el acceso en cualquier momento desde la configuración de tu cuenta de Google y eliminar tu cuenta de SpanishNook desde tu área personal.',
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
          'Si cambiamos esta política, publicaremos aquí la nueva versión con su fecha. Si el cambio necesita tu consentimiento, te lo pediremos antes.',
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
          'Usamos estas cookies y datos guardados en tu navegador:',
        ],
        lista: [
          '**Necesarias (propias).** Mantienen tu sesión iniciada, recuerdan el carrito de clases y guardan lo que has elegido en el aviso de cookies. No requieren consentimiento.',
          '**Idioma (propia, sn_idioma).** Recuerda el idioma que has elegido. Dura un año.',
          '**Análisis (Google Analytics: _ga y _ga_…).** Miden qué páginas se visitan. Duran hasta dos años y solo se instalan si las aceptas.',
        ],
        despues: [
          'El pago se hace en la página de Stripe, que usa sus propias cookies para procesarlo y evitar fraudes.',
        ],
      },
      {
        titulo: 'Consentimiento para el uso de cookies',
        parrafos: [
          'La primera vez que entras te preguntamos si aceptas las cookies de análisis. Si las rechazas o no respondes, no se instalan y la web funciona igual. Puedes cambiar de opinión cuando quieras con el botón que hay al final de esta página.',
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
        parrafos: ['Lo más importante, en pocas líneas. El detalle está en los apartados de abajo.'],
        lista: [
          '**Clase individual:** si la cancelas con 24 horas o más, recuperas un crédito para otra clase. Con menos de 24 horas, la clase se pierde.',
          '**Curso con suscripción mensual:** puedes darte de baja cuando quieras. No se te cobra el mes siguiente y conservas el acceso hasta el final del mes pagado.',
          '**Curso de fechas cerradas:** un solo pago por el curso completo. Si no sale adelante, te devolvemos todo.',
          '**Primeros 14 días desde la compra:** puedes desistir sin dar explicaciones y recuperar el dinero de lo que aún no se haya dado.',
        ],
      },
      {
        titulo: 'Quiénes somos y qué regulan estas condiciones',
        parrafos: [
          'Estas condiciones regulan la compra de clases, packs, cursos y materiales en www.spanishnook.com. La titular de la web es Paula Fortes Esparza (SpanishNook). Sus datos completos están en el Aviso legal.',
          'A cada compra se le aplican las condiciones publicadas en el momento de hacerla. Si las cambiamos después, el cambio no afecta a lo que ya has comprado.',
        ],
      },
      {
        titulo: 'Quién puede comprar',
        parrafos: [
          'Para comprar tienes que ser mayor de 18 años, tener una cuenta en la web y dar datos verdaderos y actualizados.',
        ],
      },
      {
        titulo: 'Precios, pago y confirmación',
        parrafos: [
          'Los precios están en euros e incluyen los impuestos aplicables. Antes de pagar ves siempre el precio total.',
          'El pago se hace con tarjeta a través de Stripe. SpanishNook no ve ni guarda los datos completos de tu tarjeta. De forma excepcional, y si lo acordamos antes, se puede pagar por transferencia, Bizum o Revolut con estas mismas condiciones.',
          'Cuando se confirma el pago, lo comprado aparece en tu área personal. Las clases, los packs y los cursos se confirman también por correo electrónico.',
          'Si alguien ocupa la misma hora o la última plaza justo antes de que termines de pagar, te devolvemos el importe de lo que no se haya podido reservar.',
        ],
      },
      {
        titulo: 'Qué ofrecemos',
      },
      {
        titulo: 'Clases individuales y packs de créditos',
        subtitulo: true,
        parrafos: [
          'Son clases online en directo, para ti, en la fecha y la hora que eliges. Puedes pagarlas una a una o comprar un pack de 5 o 10 créditos.',
        ],
        lista: [
          'Un crédito equivale a una clase del tipo que has comprado: general o de conversación.',
          'Los créditos no caducan y son personales: no se pueden pasar a otra persona ni a otra cuenta.',
        ],
      },
      {
        titulo: 'Cursos en grupo con suscripción mensual',
        subtitulo: true,
        lista: [
          'Se cobran cada mes, de forma automática, hasta que te das de baja.',
          'Tienen un horario fijo. Si no puedes asistir a una clase, esa clase no se recupera ni se devuelve.',
          'Te das de baja tú, desde tu área personal, sin permanencia.',
        ],
      },
      {
        titulo: 'Cursos en grupo de fechas cerradas',
        subtitulo: true,
        parrafos: [
          'Tienen una fecha de inicio, una fecha de fin y un horario, que aparecen en la ficha del curso.',
        ],
        lista: [
          'Se pagan una sola vez, por el curso completo. No hay cobros posteriores.',
          'La plaza es personal. Si no puedes asistir a una sesión, esa sesión no se recupera ni se devuelve.',
          'Si la ficha indica un mínimo de alumnos y no se llega, te avisamos y te devolvemos todo lo que has pagado.',
        ],
      },
      {
        titulo: 'Materiales descargables',
        subtitulo: true,
        parrafos: [
          'Son archivos PDF para tu uso personal. Cuando se confirma el pago, los descargas desde la web con tu cuenta.',
        ],
      },
      {
        titulo: 'Cancelaciones y cambios',
      },
      {
        titulo: 'Si cancelas una clase individual',
        subtitulo: true,
        lista: [
          '**Con 24 horas o más de antelación** (hora de Madrid): la cancelas desde tu área personal y recuperas un crédito, aunque pagaras con tarjeta. Para cambiar la fecha, cancela y reserva otra hora con ese crédito.',
          '**Con menos de 24 horas, o si no te presentas:** la clase cuenta como dada y no se recupera. Si ha sido por una causa grave, como una urgencia médica, escríbenos y lo vemos.',
        ],
      },
      {
        titulo: 'Si te das de baja de una suscripción',
        subtitulo: true,
        parrafos: [
          'La baja evita el siguiente cobro. Conservas el acceso hasta el final del mes que ya has pagado, y ese mes no se devuelve, salvo que estés dentro de los 14 días de desistimiento.',
        ],
      },
      {
        titulo: 'Si dejas un curso de fechas cerradas',
        subtitulo: true,
        parrafos: [
          'Durante los 14 días siguientes a la compra se aplica el derecho de desistimiento. Pasado ese plazo, dejar el curso no da derecho a devolución. Si ha sido por una causa grave, escríbenos y lo vemos.',
        ],
      },
      {
        titulo: 'Si cancelamos nosotros',
        subtitulo: true,
        lista: [
          '**Una clase individual:** eliges entre recuperar el crédito o que te devolvamos el dinero de esa clase.',
          '**Una sesión de un curso:** la damos otro día. Si no es posible, te devolvemos la parte que corresponde a esa sesión.',
          '**Un curso con suscripción:** no se te cobra más y te devolvemos la parte del mes que quede por disfrutar.',
          '**Un curso de fechas cerradas:** te devolvemos todo si no ha empezado o, si ya ha empezado, la parte de las sesiones que no se hayan dado.',
        ],
      },
      {
        titulo: 'Derecho de desistimiento (14 días)',
        parrafos: [
          'Si compras como consumidor, tienes **14 días naturales desde la compra** para desistir, sin dar explicaciones y sin penalización. Es un derecho legal (artículos 102 a 108 de la Ley General para la Defensa de los Consumidores y Usuarios) y no depende de la regla de las 24 horas.',
          'Si pides que el servicio empiece antes de que pasen los 14 días y después desistes, pagas solo la parte que ya se haya dado. En la práctica:',
        ],
        lista: [
          '**Clase individual:** te devolvemos el dinero si la clase aún no se ha dado.',
          '**Pack de créditos:** te devolvemos el pack, menos la parte proporcional de las clases ya dadas. Los créditos que queden se retiran.',
          '**Suscripción:** los 14 días cuentan desde que te suscribes. Te devolvemos el primer mes, menos la parte proporcional de las clases ya dadas.',
          '**Curso de fechas cerradas:** te devolvemos el curso, menos la parte proporcional de las sesiones ya dadas. Si aún no ha empezado, te devolvemos todo.',
          '**Material descargable:** te devolvemos el dinero si no lo has descargado.',
        ],
        despues: [
          'El derecho se pierde cuando el servicio se ha dado por completo, o cuando empieza la descarga de un material, siempre que hayas aceptado expresamente empezar antes de los 14 días sabiendo que lo perdías.',
        ],
      },
      {
        titulo: 'Cómo desistir',
        subtitulo: true,
        parrafos: [
          'Escribe a info@spanishnook.com antes de que acabe el plazo. Basta con que digas que quieres desistir y de qué compra. Si quieres, puedes usar este modelo:',
          '«A la atención de Paula Fortes Esparza (SpanishNook), info@spanishnook.com: le comunico que desisto de la compra de [servicio o material], realizada el [fecha]. Nombre: [tu nombre]. Correo de la cuenta: [tu correo]. Fecha: [fecha de hoy].»',
          'Te confirmaremos por correo que lo hemos recibido.',
        ],
      },
      {
        titulo: 'Cómo y cuándo devolvemos el dinero',
        parrafos: [
          'La devolución se hace en la misma tarjeta o medio con el que pagaste, sin coste para ti y como máximo 14 días después de que nos comuniques el desistimiento. El banco puede tardar unos días más en mostrarla.',
          'Al devolver el dinero se retira lo comprado: los créditos, la plaza en el curso o el acceso al material.',
        ],
      },
      {
        titulo: 'Si algo no va bien',
        parrafos: [
          'Para cualquier duda, petición o reclamación, escribe a info@spanishnook.com e indica tu nombre, el correo de tu cuenta y la compra a la que te refieres.',
          'Si un servicio o un material no se ajusta a lo que has comprado, tienes derecho a que lo corrijamos o, si no es posible, a una rebaja del precio o a la devolución, como establece la ley.',
        ],
      },
      {
        titulo: 'Responsabilidad',
        parrafos: [
          'El avance en el idioma depende también de tu dedicación, así que no podemos garantizar un resultado concreto.',
          'Necesitas conexión a internet y un dispositivo con cámara y micrófono. No respondemos de los fallos de tu conexión o de tu equipo. Si el fallo es nuestro o de la plataforma de la clase y no se puede dar, se aplica lo dicho en «Si cancelamos nosotros».',
        ],
      },
      {
        titulo: 'Propiedad intelectual',
        parrafos: [
          'Los materiales de SpanishNook son para tu uso personal. No se pueden copiar para otras personas, publicar ni vender sin permiso por escrito.',
        ],
      },
      {
        titulo: 'Ley aplicable',
        parrafos: [
          'Estas condiciones se rigen por la ley española. Si eres consumidor, conservas los derechos que te dé la ley del país donde vives y puedes reclamar ante los tribunales de tu domicilio.',
        ],
      },
    ],
  },
};

export default legal;
