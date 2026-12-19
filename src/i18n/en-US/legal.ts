/**
 * Textos legales (aviso legal, privacidad, cookies y condiciones) en inglés.
 *
 * Van en un módulo aparte y no en los mensajes de vue-i18n porque son textos largos con
 * caracteres que el compilador de mensajes interpreta (@ en los emails, llaves, barras).
 * Este archivo define el tipo; la versión española (es-ES/legal.ts) debe cumplirlo.
 * Formato: "**texto**" se muestra en negrita.
 */

export interface SeccionLegal {
  titulo: string;
  /** Título de apartado dentro de una sección (más pequeño). */
  subtitulo?: boolean;
  parrafos?: string[];
  lista?: string[];
  /** Párrafos después de la lista. */
  despues?: string[];
}

export interface PaginaLegalTexto {
  titulo: string;
  metaTitulo: string;
  metaDescripcion: string;
  actualizado?: string;
  intro?: string[];
  secciones: SeccionLegal[];
}

export interface TextosLegales {
  /** Aviso de que la versión en inglés es una traducción (vacío en español). */
  avisoTraduccion: string;
  aviso: PaginaLegalTexto;
  privacidad: PaginaLegalTexto;
  cookies: PaginaLegalTexto;
  condiciones: PaginaLegalTexto;
}

const legal: TextosLegales = {
  avisoTraduccion:
    'This English version is provided for convenience. If there is any discrepancy, the Spanish version prevails.',

  aviso: {
    titulo: 'Legal Notice',
    metaTitulo: 'Legal Notice | SpanishNook',
    metaDescripcion:
      'Legal notice of SpanishNook: website owner, contact details and terms of use of www.spanishnook.com.',
    secciones: [
      {
        titulo: 'Website owner',
        parrafos: [
          'In accordance with Spanish Law 34/2002 of 11 July on Information Society Services and Electronic Commerce (LSSICE), the website www.spanishnook.com is owned by:',
        ],
        lista: [
          'Owner: Paula Fortes Esparza',
          'Trade name: SpanishNook',
          'Tax ID (NIF): 77127036D',
          'Address: Barcelona, Spain',
          'Phone: +34 694280178',
          'Email: info@spanishnook.com',
        ],
      },
      {
        titulo: 'Purpose',
        parrafos: [
          'The purpose of this website is to offer online Spanish teaching services through live classes and the sale of related products.',
        ],
      },
      {
        titulo: 'Terms of use',
        parrafos: [
          'Accessing, browsing and using the website makes you a User, and from that moment you accept all the terms of use set out here, without prejudice to any mandatory legislation.',
        ],
      },
      {
        titulo: 'Limitation of liability',
        parrafos: [
          'The owner is not responsible for any damage resulting from misuse of the website or from external links it may redirect to.',
        ],
      },
      {
        titulo: 'Intellectual and industrial property',
        parrafos: [
          'All website content, including texts, videos, images, teaching materials, logos and graphic design, belongs to SpanishNook or is used with the necessary rights, and is protected by intellectual and industrial property law.',
          'Reproducing, distributing or publicly communicating this content without the express permission of the owner is prohibited.',
        ],
      },
    ],
  },

  privacidad: {
    titulo: 'Privacy Policy',
    metaTitulo: 'Privacy Policy | SpanishNook',
    metaDescripcion:
      'SpanishNook privacy policy: how we process your personal data, which providers we use and your rights.',
    actualizado: 'Last updated: 19 December 2026',
    secciones: [
      {
        titulo: 'I. Privacy and data protection policy',
        parrafos: [
          'In accordance with current legislation, SpanishNook undertakes to adopt the technical and organisational measures appropriate to the risk of the data collected.',
          'This privacy policy is adapted to the Spanish and European data protection rules that apply on the internet. In particular, it complies with:',
        ],
        lista: [
          'Regulation (EU) 2016/679 of the European Parliament and of the Council of 27 April 2016 on the protection of natural persons with regard to the processing of personal data and on the free movement of such data (General Data Protection Regulation, GDPR).',
          'Spanish Organic Law 3/2018 of 5 December on the Protection of Personal Data and the Guarantee of Digital Rights (LOPD-GDD).',
          'Spanish Law 34/2002 of 11 July on Information Society Services and Electronic Commerce (LSSI-CE).',
        ],
      },
      {
        titulo: 'Data controller',
        subtitulo: true,
        parrafos: [
          'The controller of the personal data collected on this website is Paula Fortes Esparza, Tax ID (NIF) 77127036D (hereinafter, the Controller).',
        ],
        lista: ['Address: Barcelona, Spain', 'Phone: +34 694280178', 'Email: info@spanishnook.com'],
      },
      {
        titulo: 'Record of personal data',
        subtitulo: true,
        parrafos: [
          'In accordance with the GDPR and the LOPD-GDD, the personal data collected by SpanishNook through the forms on its pages will be processed in order to provide and manage the services contracted by the User, maintain the relationship established through those forms, or answer a request or query. A record of processing activities is kept, as required by the GDPR, unless the exception in article 30.5 of the GDPR applies.',
        ],
      },
      {
        titulo: 'Principles applicable to the processing of personal data',
        subtitulo: true,
        parrafos: [
          "The User's personal data will be processed according to the principles in article 5 of the GDPR and article 4 onwards of Spanish Organic Law 3/2018 of 5 December.",
        ],
      },
      {
        titulo: 'Categories of personal data',
        subtitulo: true,
        parrafos: [
          'We only process the data you give us or that are generated when you use the service:',
        ],
        lista: [
          'Account: first name, surname, email and, if you provide it, phone number.',
          'Student profile: native language, level, previous experience, how you use Spanish and interests.',
          'Classes and purchases: bookings, courses, credits, materials and payments (without full card details).',
          'Messages you send through the contact form and the email you use to join a waiting list.',
          'Reviews: if you send one and we publish it, your name, country, rating and comment are shown.',
        ],
        despues: [
          'We do not ask for special categories of data (article 9 of the GDPR), such as health data.',
        ],
      },
      {
        titulo: 'Legal basis for processing',
        subtitulo: true,
        lista: [
          'Performance of the contract: managing your account, classes, courses and purchases, and the emails about them.',
          'Consent: answering your messages, letting you know if you are on a waiting list, publishing your review and using analytics cookies. You can withdraw it at any time without affecting what has already been done.',
          'Legal obligation: keeping invoices and tax data.',
          'Legitimate interest: protecting the website from abuse, for example by limiting repeated form submissions.',
        ],
      },
      {
        titulo: 'Purposes of processing',
        subtitulo: true,
        lista: [
          'Creating and managing your account.',
          'Giving you access to classes, courses and materials.',
          'Managing payments through Stripe.',
          'Sending you emails about your bookings and purchases, and answering your questions.',
          'Finding out which pages are visited, with Google Analytics and only if you accept it.',
        ],
        despues: [
          'We do not send advertising, we do not sell your data and we do not make automated decisions about you.',
        ],
      },
      {
        titulo: 'Retention periods',
        subtitulo: true,
        lista: [
          'Account, profile and bookings: for as long as you have an account. You can delete it at any time from your personal area and those data are erased.',
          'Invoices and payments: for as long as the law requires, also in Stripe.',
          'Contact messages: until your query is resolved or you ask us to delete them.',
          'Waiting list: until we tell you the course is open or you ask to be removed.',
          'Protection from abuse: an encrypted fingerprint of the IP address, deleted after a few days. We do not store the IP address itself.',
        ],
      },
      {
        titulo: 'Recipients of personal data',
        subtitulo: true,
        parrafos: [
          'Data are not disclosed to third parties unless there is a legal obligation. To provide the service, SpanishNook uses the following providers, which act as data processors:',
        ],
        lista: [
          'Supabase: hosting of user accounts and the database (servers in the European Union, Paris).',
          'Render: hosting of the website.',
          'Stripe: payment processing. SpanishNook never has access to full card details.',
          'Google: sign-in with a Google account; Google Calendar and Google Meet for classes (your email may appear in the class invitation); Google Analytics, only if you accept analytics cookies.',
          'Resend: sending emails (booking confirmations, notices and account messages).',
        ],
        despues: [
          'Some of these providers may be located outside the European Economic Area. In all cases the appropriate safeguards under the GDPR apply (adequacy decisions or standard contractual clauses).',
        ],
      },
      {
        titulo: 'Data received from Google',
        subtitulo: true,
        parrafos: [
          'If you sign in with Google, we only receive your name, email address and profile picture. We use them solely to create your account, identify you when you sign in and contact you about your classes. We do not use them for advertising, we do not sell them and we do not share them with third parties other than the providers listed above. You can revoke access at any time from your Google account settings, and delete your SpanishNook account from your personal area.',
          "SpanishNook's use of information received from Google APIs complies with the Google API Services User Data Policy, including the Limited Use requirements.",
        ],
      },
      {
        titulo: 'Confidentiality and security of personal data',
        subtitulo: true,
        parrafos: [
          'The website uses an SSL certificate, so personal data are transmitted securely and confidentially: all transmission between the server and the User is encrypted.',
          'However, as the internet cannot be guaranteed to be impregnable, the Controller undertakes to inform the User without delay if a personal data breach occurs that is likely to result in a high risk to the rights and freedoms of natural persons.',
        ],
      },
      {
        titulo: 'Links to third-party websites',
        subtitulo: true,
        parrafos: [
          'The website may include links to third-party websites not operated by SpanishNook. Their owners have their own data protection policies and are responsible for their own files and privacy practices.',
        ],
      },
      {
        titulo: 'User rights',
        subtitulo: true,
        parrafos: [
          'The User may exercise at any time the rights of access, rectification, erasure, restriction, portability and objection by writing to info@spanishnook.com. If you consider that your rights have not been properly handled, you can lodge a complaint with the Spanish Data Protection Agency (AEPD: https://www.aepd.es/).',
        ],
      },
      {
        titulo: 'II. Acceptance and changes to the privacy policy',
        parrafos: [
          'If we change this policy, we will publish the new version here with its date. If the change requires your consent, we will ask for it first.',
        ],
      },
    ],
  },

  cookies: {
    titulo: 'Cookie Policy',
    metaTitulo: 'Cookie Policy | SpanishNook',
    metaDescripcion:
      'SpanishNook cookie policy: which cookies we use, what for and how to manage them.',
    intro: ['This page explains clearly how cookies are used on the website www.spanishnook.com.'],
    secciones: [
      {
        titulo: 'What cookies are',
        parrafos: [
          "Accessing this website may involve the use of cookies. Cookies are small files stored in the User's browser, on each device used to browse, that allow the website to remember certain information about the visit, such as preferences or technical data, in order to improve the browsing experience. Cookies do not harm the User's device or give access to personal information stored on it.",
        ],
      },
      {
        titulo: 'Types of cookies used',
        parrafos: [
          'We use these cookies and data stored in your browser:',
        ],
        lista: [
          '**Necessary (our own).** They keep you signed in, remember your class basket and store your choice in the cookie notice. They do not require consent.',
          '**Language (our own, sn_idioma).** Remembers the language you have chosen. It lasts one year.',
          '**Analytics (Google Analytics: _ga and _ga_…).** They measure which pages are visited. They last up to two years and are only installed if you accept them.',
        ],
        despues: [
          'Payments are made on the Stripe page, which uses its own cookies to process them and prevent fraud.',
        ],
      },
      {
        titulo: 'Consent to the use of cookies',
        parrafos: [
          'The first time you visit, we ask whether you accept analytics cookies. If you reject them or do not answer, they are not installed and the website works just the same. You can change your mind at any time with the button at the end of this page.',
        ],
      },
      {
        titulo: 'How to disable or delete cookies',
        parrafos: [
          'The User can disable, reject or delete the cookies installed on their device through the settings of their browser (for example Chrome, Firefox, Safari or Edge).',
          'Disabling some cookies may affect how the website works.',
        ],
      },
    ],
  },

  condiciones: {
    titulo: 'Terms and Conditions',
    metaTitulo: 'Terms and Conditions | SpanishNook',
    metaDescripcion:
      'Terms for SpanishNook classes, packs, courses and materials: payments, cancellations, refunds and right of withdrawal.',
    actualizado: 'Last updated: 19 December 2026',
    secciones: [
      {
        titulo: 'Summary',
        parrafos: ['The key points in a few lines. The details are in the sections below.'],
        lista: [
          '**One-to-one class:** if you cancel 24 hours or more in advance, you get a credit back for another class. With less than 24 hours, the class is lost.',
          '**Course with a monthly subscription:** you can cancel whenever you like. You are not charged for the next month and you keep access until the end of the month you have paid for.',
          '**Fixed-date course:** a single payment for the whole course. If the course does not go ahead, we refund everything.',
          '**First 14 days after buying:** you can withdraw without giving a reason and get your money back for whatever has not been given yet.',
        ],
      },
      {
        titulo: 'Who we are and what these terms cover',
        parrafos: [
          'These terms apply to the purchase of classes, packs, courses and materials on www.spanishnook.com. The owner of the website is Paula Fortes Esparza (SpanishNook). Her full details are in the Legal Notice.',
          'Each purchase is subject to the terms published at the time you make it. If we change them later, the change does not affect what you have already bought.',
        ],
      },
      {
        titulo: 'Who can buy',
        parrafos: [
          'To buy you must be over 18, have an account on the website and give true, up-to-date information.',
        ],
      },
      {
        titulo: 'Prices, payment and confirmation',
        parrafos: [
          'Prices are in euros and include applicable taxes. You always see the total price before paying.',
          'You pay by card through Stripe. SpanishNook does not see or store your full card details. Exceptionally, and if agreed beforehand, you can pay by bank transfer, Bizum or Revolut under these same terms.',
          'Once the payment is confirmed, your purchase appears in your personal area. Classes, packs and courses are also confirmed by email.',
          'If someone takes the same time slot or the last place just before you finish paying, we refund the amount for whatever could not be booked.',
        ],
      },
      {
        titulo: 'What we offer',
      },
      {
        titulo: 'One-to-one classes and credit packs',
        subtitulo: true,
        parrafos: [
          'These are live online classes, just for you, on the date and at the time you choose. You can pay for them one by one or buy a pack of 5 or 10 credits.',
        ],
        lista: [
          'One credit equals one class of the type you bought: general or conversation.',
          'Credits do not expire and are personal: they cannot be passed on to another person or account.',
        ],
      },
      {
        titulo: 'Group courses with a monthly subscription',
        subtitulo: true,
        lista: [
          'They are charged automatically every month until you cancel.',
          'They have a fixed timetable. If you cannot attend a class, that class is not made up or refunded.',
          'You cancel yourself, from your personal area, with no minimum commitment.',
        ],
      },
      {
        titulo: 'Fixed-date group courses',
        subtitulo: true,
        parrafos: [
          'They have a start date, an end date and a timetable, all shown on the course page.',
        ],
        lista: [
          'You pay once, for the whole course. There are no further charges.',
          'Your place is personal. If you cannot attend a session, that session is not made up or refunded.',
          'If the course page states a minimum number of students and it is not reached, we let you know and refund everything you have paid.',
        ],
      },
      {
        titulo: 'Downloadable materials',
        subtitulo: true,
        parrafos: [
          'These are PDF files for your personal use. Once the payment is confirmed, you download them from the website with your account.',
        ],
      },
      {
        titulo: 'Cancellations and changes',
      },
      {
        titulo: 'If you cancel a one-to-one class',
        subtitulo: true,
        lista: [
          '**24 hours or more in advance** (Madrid time): cancel it from your personal area and you get a credit back, even if you paid by card. To change the date, cancel and book another time with that credit.',
          '**Less than 24 hours in advance, or if you do not attend:** the class counts as given and is not made up. If there was a serious reason, such as a medical emergency, write to us and we will look at it.',
        ],
      },
      {
        titulo: 'If you cancel a subscription',
        subtitulo: true,
        parrafos: [
          'Cancelling stops the next charge. You keep access until the end of the month you have already paid for, and that month is not refunded unless you are within the 14-day withdrawal period.',
        ],
      },
      {
        titulo: 'If you leave a fixed-date course',
        subtitulo: true,
        parrafos: [
          'The right of withdrawal applies for 14 days after the purchase. After that, leaving the course does not entitle you to a refund. If there was a serious reason, write to us and we will look at it.',
        ],
      },
      {
        titulo: 'If we cancel',
        subtitulo: true,
        lista: [
          '**A one-to-one class:** you choose between getting the credit back or a refund for that class.',
          '**A course session:** we give it on another day. If that is not possible, we refund the part that corresponds to that session.',
          '**A subscription course:** you are not charged again and we refund the unused part of the month.',
          '**A fixed-date course:** we refund everything if it has not started or, if it has, the part for the sessions not given.',
        ],
      },
      {
        titulo: 'Right of withdrawal (14 days)',
        parrafos: [
          'If you buy as a consumer, you have **14 calendar days from the purchase** to withdraw, without giving a reason and without penalty. This is a legal right (articles 102 to 108 of the Spanish Consumer Protection Act) and does not depend on the 24-hour rule.',
          'If you ask for the service to start within those 14 days and then withdraw, you only pay for the part already given. In practice:',
        ],
        lista: [
          '**One-to-one class:** we refund it if the class has not been given yet.',
          '**Credit pack:** we refund the pack, less the proportional part for classes already given. Any remaining credits are removed.',
          '**Subscription:** the 14 days run from the day you subscribe. We refund the first month, less the proportional part for classes already given.',
          '**Fixed-date course:** we refund the course, less the proportional part for sessions already given. If it has not started, we refund everything.',
          '**Downloadable material:** we refund it if you have not downloaded it.',
        ],
        despues: [
          'The right is lost once the service has been fully given, or once the download of a material starts, provided you expressly agreed to start before the 14 days were up, knowing that you would lose it.',
        ],
      },
      {
        titulo: 'How to withdraw',
        subtitulo: true,
        parrafos: [
          'Write to info@spanishnook.com before the period ends. Just tell us that you want to withdraw and from which purchase. If you like, you can use this form:',
          '“To Paula Fortes Esparza (SpanishNook), info@spanishnook.com: I hereby give notice that I withdraw from my purchase of [service or material], made on [date]. Name: [your name]. Account email: [your email]. Date: [today’s date].”',
          'We will confirm by email that we have received it.',
        ],
      },
      {
        titulo: 'How and when we refund you',
        parrafos: [
          'Refunds are made to the same card or method you paid with, at no cost to you, no later than 14 days after you tell us you are withdrawing. Your bank may take a few more days to show it.',
          'When we refund you, what you bought is removed: the credits, your place on the course or access to the material.',
        ],
      },
      {
        titulo: 'If something goes wrong',
        parrafos: [
          'For any question, request or complaint, write to info@spanishnook.com with your name, your account email and the purchase you are referring to.',
          'If a service or material does not match what you bought, you are entitled to have it put right or, if that is not possible, to a price reduction or refund, as established by law.',
        ],
      },
      {
        titulo: 'Liability',
        parrafos: [
          'Your progress also depends on the time you put in, so we cannot guarantee a specific result.',
          'You need an internet connection and a device with a camera and microphone. We are not responsible for problems with your connection or equipment. If the problem is ours or comes from the class platform and the class cannot be given, “If we cancel” applies.',
        ],
      },
      {
        titulo: 'Intellectual property',
        parrafos: [
          'SpanishNook materials are for your personal use. They cannot be copied for other people, published or sold without written permission.',
        ],
      },
      {
        titulo: 'Applicable law',
        parrafos: [
          'These terms are governed by Spanish law. If you are a consumer, you keep the rights given to you by the law of the country where you live and you can bring a claim before the courts of your home.',
        ],
      },
    ],
  },
};

export default legal;
