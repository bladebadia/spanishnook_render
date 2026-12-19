# SpanishNook

Web de clases de español online de Paula (hermana de Miguel). Producción: https://www.spanishnook.com

## Cómo trabajar con Miguel

- Español de España, frases cortas, al grano. Datos concretos antes que adjetivos. Sin exclamaciones ni urgencia falsa.
- Si pide una decisión: una sola recomendación.
- Commits en local en la rama `rediseno`: libres. **Antes de push o merge a `master`, preguntar** (`master` se despliega solo a producción).
- **Antes de cualquier cambio en producción, preguntar**: migraciones de BD, despliegue de Edge Functions, SQL que escriba datos.
- Stripe está en **modo live**: nada de pagos de prueba sin que Miguel lo pida; los reembolsos los hace él en el dashboard.
- En español es "inicio", nunca "home". Todo texto nuevo va en i18n (`src/i18n/es-ES` y `src/i18n/en-US`; `en-US` es el esquema de tipos).

## Stack

- Vue 3 + Quasar 2 (Composition API, TypeScript), **SSR** en Render (`npm run build:ssr`; `www.spanishnook.com` apunta a `spanishnook-render.onrender.com`, comprobado el 19-dic). vue-i18n es/en.
- Supabase (proyecto `zleqsdfpjepdangitcxv`): Auth, Postgres con RLS, Storage, Edge Functions (Deno).
- Stripe (Checkout, webhooks), Resend (correo desde `info@spanishnook.com`; bienvenidas desde `hola@`; avisos internos a `paulaf@`). `contacto@` no existe, Google Calendar/Meet (OAuth de Paula).

## Comandos

- `npm run dev` (puerto 9000, solo este ordenador; para abrirla desde el móvil en la misma wifi: `npm run dev -- -H 0.0.0.0`), `npm run lint`, `npx quasar build -m ssr`.
- Edge Functions: no hay `supabase/config.toml`. Primero `supabase link --project-ref zleqsdfpjepdangitcxv`.
  Desplegar siempre con `supabase functions deploy <nombre> --no-verify-jwt` (cada función se autentica sola en `_shared/auth.ts`).
- `tsconfig.json` excluye `./supabase`: el código Deno no pasa por vue-tsc.

## Reglas del dominio (no romper)

- **Zonas horarias**: en BD, `fecha` 'YYYY-MM-DD' + `hora` 'HH:mm' son hora de pared de **Europe/Madrid**.
  Conversión solo con Intl: `src/utils/zonaHoraria.ts` (web) y `supabase/functions/_shared/fechas.ts` (servidor).
  Al alumno se le muestra su hora local y la de Madrid.
- Solo da clase Paula: en los textos, «profesora nativa», en singular.
- Clases individuales: 32 € general, 27 € conversación. Precio fijado en el servidor. Cancelación hasta 24 h antes (hora de Madrid) con devolución de crédito.
- Packs (allowlist en servidor): general-5 148 €, general-10 272 €, conversación-5 125 €, conversación-10 230 €.
- Cursos: `tipo_curso` 'suscripcion' (mensual, 65/75 €) o 'cerrado' (fechas fijas, pago único con `precio_total_centimos`, tabla `inscripciones_curso`).
- Los cursos en estado 'Activo' o 'Completo' bloquean sus horas en el calendario de clases (`franjas_cursos`, `obtener_ocupacion`, `franja_reservable`). Cerrar un curso lo pone en 'Finalizado'.
- Seguridad: RLS en todas las tablas; el saldo de créditos solo cambia vía funciones SECURITY DEFINER o clave de servicio; `reservar_con_credito` usa `auth.uid()`.
- Webhooks de Stripe: firma verificada (`constructEventAsync`), idempotentes, dispatch por `metadata`.
- Correos: plantilla común `_shared/plantilla-correo.ts` (logo `public/img/logo-correo.png`), en el idioma de la reserva. Cancelar eventos de Google sin aviso (`sendUpdates=none`).

## Diseño

Sistema "Papel y tinta" en `src/css/app.scss`: tokens `--sn-*` (burdeos #851319, papel #fffdf8, tinta #2b1d1f), sellos por tipo de clase (general #2f6e9f, conversación #7b4f96), Montserrat + Nunito Sans (WOFF recortadas). Móvil primero: muchos alumnos llegan desde redes sociales.

## Documentación

- `supabase/esquema-actual.md`: esquema de BD.
- `supabase/functions/README.md` y `CAMBIOS-FASE2.md`: qué hace cada función.
- `supabase/migrations/`: migraciones ya aplicadas en producción.

## Pendiente (10-nov-2026, tarde)

1. ~~Aplicar migraciones 20261110*, desplegar funciones y subir a `master`~~ Hecho el 10-nov.
2. Probar (escriben en producción; preguntar antes; la lista de Paula, con Stripe, está en el artifact «Revisión de SpanishNook»): reserva con crédito y cancelación, lista de espera, opinión, formulario de contacto (debe llegar correo a Paula), registro y confirmación de email, reset de contraseña, flujos de admin (lista de cursos vía `admin_cursos()`), y todo Stripe (clase con tarjeta, bono, material y PDF, suscripción, curso cerrado).
3. El remitente de los correos de Supabase Auth está en el SMTP del panel de Supabase, no en el código.
4. Login con Google: falta la verificación de marca (Google Auth Platform → Branding/Verification; logo de 120 px en `marca/logo-google-120.png`). Hasta entonces la pantalla muestra el dominio de Supabase.
5. Inglés: legales traducidos (`src/i18n/*/legal.ts`, módulo aparte de vue-i18n por los @ y llaves; prevalece el español). Cursos: columna `textos_en` (migración 20261111090000, aplicada y subida el 11-nov) que se rellena en el panel.
6. ~~Postgres y OTP~~ Hecho el 10-nov: Postgres 17.11.0.018 (copia previa en `SpanishNook/backups/2026-11-10-antes-upgrade-postgres`, fuera del repo) y caducidad del OTP corregida. La protección de contraseñas filtradas requiere plan Pro: no se activa.
7. Panel de administración con el estilo antiguo (funciona; solo es visual; Miguel no quiere cambiarlo). Opiniones y mensajes de contacto ya se gestionan desde el panel.
8. Despliegue (sirve Render, no Vercel; no se ha mirado cuál de los dos ficheros de bloqueo usa, así que se actualizan ambos): se instala con **pnpm** (`pnpm-lock.yaml` + override de `vue` en `package.json`). Al cambiar dependencias, regenerar con `npx pnpm@9.15.9 install --lockfile-only`. No usar `npm audit fix`: sube Quasar a una versión que pide Node 22.22 o más; si no, el despliegue falla en silencio y producción se queda en la versión anterior.
9. **Cursos con varios horarios** (en `master` desde el 19-dic): pestaña Cursos rehecha (`src/components/admin/AdminCursos.vue`). Un curso = ficha en `programas_curso` + un grupo de `cursos_grupales` por horario (plazas, alumnos, lista de espera, Meet y estado propios). Editor con formato limitado a la paleta de la marca (`EditorTexto.vue`, `estiloTexto.ts`, `htmlSeguro.ts`).
   - Migración `20261217090000_guardar_curso.sql` (funciones `guardar_curso` y `borrar_curso`) aplicada el 19-dic.
   - Falta probar con el curso de prueba oculto «PRUEBA: Conversación B1 en otoño» (programa 1, grupos 57 y 58, creado el 19-dic por SQL; `/ReservasCursos?programa=1`; no pagar, Stripe es live): en la web sale el desplegable «Elige tu horario» con la hora local del alumno y la de Madrid. Probar también el aviso de clases que chocan y `cancel-reserva` (motivo 'curso'). Borrar las pruebas al terminar (preguntar antes).
10. **Calendario de disponibilidad de Paula** (en `master` desde el 19-dic): `src/components/admin/AdminCalendario.vue` + reglas en `src/utils/semanaTipo.ts`. Semana tipo aplicada hasta una fecha, cierre de vacaciones y edición de un día. Sin migración: la semana se deduce de la tabla `Calendario`. Al rellenar, `laborable` se actualiza, `especial` (cambiado a mano) y `festivo` (cerrado) se respetan. Falta que lo pruebe Paula con su sesión.
11. **Seguridad y políticas** (desplegado el 19-dic: funciones, web y migraciones `20261219090000`, `20261219100000` y `20261219150000`).
   - Desde `20261219100000` las tablas nuevas nacen cerradas: cada migración tiene que dar sus permisos con `grant`.
   - Las funciones nuevas siguen naciendo abiertas hasta aplicar `20261219160000_funciones_nuevas_cerradas.sql` (SIN aplicar, preguntar). Mientras tanto, cada función lleva `revoke all ... from public, anon, authenticated` y el `grant` que necesite.
   - `20261219150000`: `reservar_con_credito` aceptaba el tipo vacío y cambiaba créditos de conversación por generales.
   - Stripe: `charge.refunded` ya está en el webhook de `stripe-webhook`; falta añadir `charge.dispute.created` (aviso a Paula de una disputa).
   - Los webhooks de Stripe llegan con la API 2025-11-17, que ya no trae `charge.invoice` ni `invoice.subscription`: hay que releer el objeto con `clienteStripe()` (2024-06-20).
   - Reembolso total en Stripe = la web retira créditos, material, clases o plaza y avisa a Paula. Parcial o de suscripción: solo avisa. Pagos anteriores al despliegue no están en `entregas_pago`: créditos y materiales se retiran a mano.
   - Condiciones reescritas: desistimiento de 14 días también en clases y cursos. Falta la casilla de consentimiento antes de pagar y el botón de desistimiento (obligatorio desde el 25-ene-2027, art. 106 bis TRLGDCU).
12. **Paulabras** (palabras y expresiones; en `master` desde el 19-dic): páginas `/Paulabras` y `/Paulabras/:slug`, tarjeta en inicio y pestaña en el panel (`AdminPaulabras.vue`).
   - Migración `20261219110000_paulabras.sql` (tabla y bucket `paulabras`) aplicada el 19-dic.
   - Publicada con fecha futura = programada: la RLS la enseña ese día (hora de Madrid), sin cron.
   - En el menú, el pie y el sitemap. El quiz sale solo en la Paulabra de la semana (la más reciente): en inicio, en `/Paulabras` y en su página. El índice no enseña traducciones.
   - Juego opcional por entrada (adivinar el significado entre tres; `JuegoPaulabra.vue`). La explicación está siempre en el HTML, tapada hasta que se responde. Migración `20261219120000_paulabras_juego.sql` (columna `juego`) aplicada el 19-dic.
   - Quiz con opciones en inglés opcionales (`juego.en`, sale en la web en inglés) y nivel A1-C2. Migración `20261219130000_paulabras_nivel.sql` (columna `nivel`) aplicada el 19-dic.
   - La franja de la Paulabra de la semana, la página de cada entrada y el cuadro de inicio llevan fondo de rayas con una tarjeta encima (`.sn-rayas` en `app.scss`) y la cabecera, el gatito (`paulabras-gatito.webp`). La intro y el índice, sin rayas.
   - Fonética y audio de la palabra, los dos opcionales (`PronunciacionPaulabra.vue`, junto al título y a la vista antes del quiz). Migración `20261219140000_paulabras_pronunciacion.sql` (columnas `fonetica` y `pronunciacion`) aplicada el 19-dic.
   - Al compartir se ve la primera imagen de la entrada o, si no tiene, el gatito (`public/img/web/paulabras-compartir.jpg`).
   - `/sitemap.xml` lo sirve `src-ssr/sitemap.ts`: `public/sitemap.xml` más las Paulabras publicadas (una hora en memoria).
   - Comentarios de los alumnos: segunda fase, sin empezar.
