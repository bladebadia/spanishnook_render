-- =============================================================================
-- Paulabras del español: enciclopedia de palabras y expresiones
-- -----------------------------------------------------------------------------
-- Cada fila es una entrada. La escribe la administradora en el panel (pestaña Paulabras).
--
-- Publicación programada, sin tareas automáticas: la política de lectura solo deja ver
-- una entrada si está marcada como publicada y su fecha (en Madrid) ya ha llegado.
--
-- ejemplos: [{ es, en }]
-- adjuntos: [{ tipo: 'imagen'|'audio'|'video'|'documento'|'youtube', url, ruta, nombre }]
--           ruta = fichero en el bucket paulabras (vacía en los enlaces de YouTube).
-- explicacion_html se limpia al guardar y al mostrar (htmlSeguro). explicacion_texto es
-- la misma explicación sin formato: es lo que pinta el servidor y lo que leen los buscadores.
-- Solo añade: no cambia nada de lo que ya existe.
-- =============================================================================

create table if not exists public.paulabras (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug text not null unique,
  titulo text not null,
  tipo text not null default 'expresion',
  traduccion text not null default '',
  explicacion_html text not null default '',
  explicacion_texto text not null default '',
  estructura text not null default '' check (char_length(estructura) <= 200),
  ejemplos jsonb not null default '[]'::jsonb,
  adjuntos jsonb not null default '[]'::jsonb,
  fecha_publicacion date not null default (now() at time zone 'Europe/Madrid')::date,
  publicada boolean not null default false,
  constraint paulabras_slug_formato check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 90),
  constraint paulabras_titulo_largo check (length(btrim(titulo)) between 1 and 120),
  constraint paulabras_tipo_valido check (tipo in ('palabra', 'expresion')),
  constraint paulabras_ejemplos_lista check (jsonb_typeof(ejemplos) = 'array'),
  constraint paulabras_adjuntos_lista check (jsonb_typeof(adjuntos) = 'array')
);

create index if not exists paulabras_fecha_idx
  on public.paulabras (fecha_publicacion desc) where publicada;

alter table public.paulabras enable row level security;

drop policy if exists "Lectura de paulabras publicadas" on public.paulabras;
create policy "Lectura de paulabras publicadas" on public.paulabras
  for select to anon, authenticated
  using (publicada and fecha_publicacion <= (now() at time zone 'Europe/Madrid')::date);

drop policy if exists "Admin gestiona paulabras" on public.paulabras;
create policy "Admin gestiona paulabras" on public.paulabras
  for all to authenticated
  using (exists (select 1 from profiles p where p.user_id = (select auth.uid()) and p.is_admin = true))
  with check (exists (select 1 from profiles p where p.user_id = (select auth.uid()) and p.is_admin = true));

revoke all on public.paulabras from public, anon, authenticated;
grant select on public.paulabras to anon;
grant select, insert, update, delete on public.paulabras to authenticated;
grant all on public.paulabras to service_role;

-- Imágenes, audios, vídeos cortos y documentos de las entradas. Subir y borrar: solo la
-- administradora (política "Admins gestionan archivos" de storage.objects). 50 MB por fichero.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'paulabras', 'paulabras', true, 52428800,
  array[
    'image/webp', 'image/png', 'image/jpeg', 'image/gif',
    'audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/wav', 'audio/ogg', 'audio/webm',
    'video/mp4', 'video/webm',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]
)
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
