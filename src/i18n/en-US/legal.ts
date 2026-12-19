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
          'SpanishNook processes only the data that the User provides or that are generated when the service is used:',
        ],
        lista: [
          'Account: first name, surname, email and, if provided, phone number.',
          'Student profile: native language, level, previous experience, use of Spanish and interests.',
          'Classes and purchases: bookings, courses, credits, materials and payments (without full card details).',
          'Messages sent through the contact form and the email provided for a waiting list.',
          "Reviews: if published, the User's name, country, rating and comment are shown.",
        ],
        despues: [
          'No special categories of data (article 9 of the GDPR), such as health data, are requested.',
        ],
      },
      {
        titulo: 'Legal basis for processing',
        subtitulo: true,
        lista: [
          'Performance of the contract: management of the account, classes, courses, purchases and related communications.',
          'Consent: replies to messages, waiting list notices, publication of reviews and analytics cookies. The User may withdraw it at any time, without affecting earlier processing.',
          'Legal obligation: retention of invoices and tax data.',
          'Legitimate interest: protection of the Website against misuse, for example by limiting repeated form submissions.',
        ],
      },
      {
        titulo: 'Purposes of processing',
        subtitulo: true,
        lista: [
          "Creating and managing the User's account.",
          'Providing access to classes, courses and materials.',
          'Managing payments through Stripe.',
          'Sending communications about bookings and purchases, and answering queries.',
          "Finding out which pages are visited through Google Analytics, only with the User's consent.",
        ],
        despues: [
          'SpanishNook does not send advertising, does not sell personal data and does not make automated decisions about the User.',
        ],
      },
      {
        titulo: 'Retention periods',
        subtitulo: true,
        lista: [
          'Account, profile and bookings: for as long as the User keeps their account. The User may delete it at any time from the personal area, which entails the deletion of these data.',
          'Invoices and payments: for the period required by law, also in Stripe.',
          'Contact messages: until the query is resolved or the User requests their deletion.',
          'Waiting list: until the opening of the course is announced or the User asks to be removed.',
          'Protection against misuse: an encrypted fingerprint of the IP address is kept for a few days. The IP address itself is not stored.',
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
          'Google: sign-in with a Google account; Google Calendar and Google Meet for classes (the email address may appear in the class invitation); Google Analytics, only if analytics cookies are accepted.',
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
          'When the User signs in with Google, SpanishNook receives only their name, email address and profile picture. These data are used exclusively to create the account, identify the User and send communications about their classes. They are not used for advertising, are not sold and are not shared with third parties other than the providers listed in the previous section.',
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
          "Changes to this policy will be published on this page with the date of the update. Where a change requires the User's consent, it will be requested beforehand.",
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
        parrafos: ['The Website uses the following cookies and data stored in the browser:'],
        lista: [
          '**Necessary (own).** They keep the session open, store the class basket and remember the choice made in the cookie notice. They do not require consent.',
          '**Language (own, sn_idioma).** Remembers the chosen language. It lasts one year.',
          "**Analytics (Google Analytics: _ga and _ga_…).** They show which pages are visited. They last a maximum of two years and are only installed with the User's consent.",
        ],
        despues: [
          'Payment is made on the Stripe page, which uses its own cookies to process it and prevent fraud. Embedded videos come from YouTube, which may install its own cookies when the User opens them.',
        ],
      },
      {
        titulo: 'Consent to the use of cookies',
        parrafos: [
          'On the first visit, the User is asked for their consent to analytics cookies. If they reject them or do not respond, the cookies are not installed and the Website works normally. The User may change their choice at any time using the button at the end of this page.',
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
        parrafos: [
          'This summary sets out the main points. The full terms are in the sections below.',
        ],
        lista: [
          '**One-to-one class:** if the User cancels it at least 24 hours in advance, they receive a credit for another class, which does not expire. With less than 24 hours, the class is considered given.',
          '**Course with a monthly subscription:** the User may cancel at any time. No further charges are made and access continues until the end of the month paid for.',
          '**Fixed-date course:** paid in a single payment. If the course does not take place, the full amount is refunded.',
          '**Refunds:** cancellations are compensated with credits, not money. Refunds are exceptional: they are requested by email and assessed by SpanishNook.',
          '**Right of withdrawal:** the above does not affect the right that the law gives the User to withdraw for 14 calendar days after the purchase.',
        ],
      },
      {
        titulo: 'General information',
        parrafos: [
          'These Terms and Conditions govern the purchase of classes, packs, courses and materials through www.spanishnook.com (hereinafter, the “Website”), owned by Paula Fortes Esparza (hereinafter, “SpanishNook”). Her identification and contact details are set out in the Legal Notice.',
          'Each purchase is subject to the terms published at the time it is made. Later changes do not affect purchases already made.',
        ],
      },
      {
        titulo: 'User requirements',
        parrafos: [
          'To make a purchase, the User must be over 18, have an account on the Website and provide true and up-to-date information.',
        ],
      },
      {
        titulo: 'Prices, payment and confirmation',
        parrafos: [
          'Prices are expressed in euros (€) and include the taxes applicable by law. The total price is always shown before payment.',
          'Payment is made by card through the secure Stripe gateway. SpanishNook does not have access to the full card details and does not store them. Exceptionally, and by prior agreement, payments by bank transfer, Bizum or Revolut may be accepted, subject to these same terms.',
          "Once the payment has been confirmed, the purchase is available in the User's personal area. Classes, packs and courses are also confirmed by email.",
          'If the chosen time or place is no longer available before the payment is completed, SpanishNook will refund the amount for whatever could not be booked.',
        ],
      },
      {
        titulo: 'Services and products',
      },
      {
        titulo: 'One-to-one classes and credit packs',
        subtitulo: true,
        parrafos: [
          'One-to-one classes are given online, live, on the date and at the time chosen by the User. They may be paid for individually or through packs of 5 or 10 credits.',
        ],
        lista: [
          'Each credit equals one class of the type purchased: general or conversation.',
          'Credits do not expire. They are personal and cannot be transferred to another person or account.',
        ],
      },
      {
        titulo: 'Group courses with a monthly subscription',
        subtitulo: true,
        lista: [
          'The subscription is charged automatically every month until the User cancels it.',
          'Classes have a fixed timetable. Non-attendance does not give the right to a replacement class or a refund.',
          'Cancellation is made from the personal area and there is no minimum commitment.',
        ],
      },
      {
        titulo: 'Fixed-date group courses',
        subtitulo: true,
        parrafos: [
          'These courses have a set start date, end date and timetable, which are shown on the course page.',
        ],
        lista: [
          'They are paid for in a single payment covering the whole course. No further charges are made.',
          'The place is personal. Non-attendance at a session does not give the right to a replacement session or a refund.',
          'If the course page states a minimum number of students and it is not reached, SpanishNook will inform the User and refund the full amount.',
        ],
      },
      {
        titulo: 'Downloadable materials',
        subtitulo: true,
        parrafos: [
          'Materials are PDF files for personal use. Once the payment has been confirmed, the User may download them from the Website with their account.',
        ],
      },
      {
        titulo: 'Cancellations',
      },
      {
        titulo: 'Cancellation of a one-to-one class by the User',
        subtitulo: true,
        lista: [
          '**24 hours or more in advance** (Madrid time): the User may cancel the class from their personal area and receives a credit, even if it was paid for by card. The credit does not expire and may be used at any time. To change the date, the User must cancel the class and book another one with that credit.',
          '**Less than 24 hours in advance, or in the event of non-attendance:** the class is considered given and is not replaced. SpanishNook will assess individually any serious reasons duly communicated, such as a medical emergency.',
        ],
      },
      {
        titulo: 'Cancellation of a subscription',
        subtitulo: true,
        parrafos: [
          'Cancellation prevents the next charge. The User keeps access until the end of the month paid for, which is not refunded unless the User is within the withdrawal period.',
        ],
      },
      {
        titulo: 'Leaving a fixed-date course',
        subtitulo: true,
        parrafos: [
          'The right of withdrawal applies for 14 calendar days after the purchase. After that period, leaving the course does not give the right to a refund. SpanishNook will assess individually any serious reasons duly communicated.',
        ],
      },
      {
        titulo: 'Cancellation by SpanishNook',
        subtitulo: true,
        lista: [
          '**One-to-one class:** SpanishNook will propose another date or return the credit, which does not expire. If neither option is suitable, the User may request a refund for the class by email.',
          '**Course session:** it will be given on another date. If this is not possible, the part corresponding to that session will be refunded.',
          '**Subscription course:** no further charges will be made and the unused part of the month will be refunded.',
          '**Fixed-date course:** the full amount will be refunded if the course has not started or, if it has, the part corresponding to the sessions not given.',
        ],
      },
      {
        titulo: 'Right of withdrawal',
        parrafos: [
          'A User who purchases as a consumer has **14 calendar days from the purchase** to withdraw, without giving a reason and without penalty, in accordance with articles 102 to 108 of the Spanish General Consumer and User Protection Act. This right is independent of the 24-hour period for cancelling a class.',
          'If the User asks for the service to begin before that period ends and later withdraws, they will pay only the proportional part already given:',
        ],
        lista: [
          '**One-to-one class:** refunded if the class has not yet been given.',
          '**Credit pack:** the price of the pack is refunded, less the proportional part for classes already given. Any remaining credits are removed.',
          '**Subscription:** the period runs from the date of subscription. The first month is refunded, less the proportional part for classes already given.',
          '**Fixed-date course:** the price of the course is refunded, less the proportional part for sessions already given. If it has not started, it is refunded in full.',
          '**Downloadable material:** refunded if the User has not downloaded it.',
        ],
        despues: [
          'The right of withdrawal is lost once the service has been fully provided or once the download of a material begins, provided that the User expressly agreed to it beginning before the 14 days had passed and acknowledged that they would lose this right.',
        ],
      },
      {
        titulo: 'How to exercise the right of withdrawal',
        subtitulo: true,
        parrafos: [
          'The User must send an email to info@spanishnook.com before the period ends, stating that they wish to withdraw and the purchase concerned. The following form may be used if desired:',
          '“To Paula Fortes Esparza (SpanishNook), info@spanishnook.com: I hereby give notice that I withdraw from my purchase of [service or material], made on [date]. Name: [name]. Account email: [email]. Date: [date].”',
          'SpanishNook will confirm receipt of the request by email.',
        ],
      },
      {
        titulo: 'Refunds',
        parrafos: [
          'As a general rule, cancellations are compensated with credits that do not expire and not by returning the money. Each payment carries a bank fee that is not recovered even if the amount is refunded.',
          'Exceptionally and for justified reasons, the User may request a refund by writing to info@spanishnook.com. SpanishNook will assess each case and communicate its decision by email. A request does not mean that the refund is granted automatically.',
          'The above does not limit the right of withdrawal or the other refunds established by law and by these terms.',
          'Refunds are made by the same means of payment used for the purchase and at no cost to the User. In the event of withdrawal, they are made within a maximum of 14 calendar days from the date it is communicated. The bank may take a few more days to show the refund.',
          'A full refund entails the removal of what was purchased: the credits, the place on the course or access to the material.',
        ],
      },
      {
        titulo: 'Customer service and guarantee',
        parrafos: [
          'Queries, requests and complaints may be sent to info@spanishnook.com, stating the name, the account email and the purchase concerned.',
          'If a service or material does not conform to what was purchased, the User is entitled to have it corrected or, where this is not possible, to a price reduction or a refund, as provided by law.',
        ],
      },
      {
        titulo: 'Liability',
        parrafos: [
          "SpanishNook does not guarantee specific learning results, as these also depend on the User's dedication.",
          "The User must have an internet connection and a device with a camera and microphone. SpanishNook is not liable for failures of the User's connection or equipment. If a class cannot be given for reasons attributable to SpanishNook or to the platform used, the section “Cancellation by SpanishNook” will apply.",
        ],
      },
      {
        titulo: 'Intellectual property',
        parrafos: [
          "SpanishNook materials are for the User's personal and educational use. Their reproduction, distribution or sale without express written permission is prohibited.",
        ],
      },
      {
        titulo: 'Applicable law and jurisdiction',
        parrafos: [
          'These terms are governed by Spanish law. A User acting as a consumer keeps the rights granted by the law of their country of residence and may bring a claim before the courts of their place of residence.',
        ],
      },
    ],
  },
};

export default legal;
