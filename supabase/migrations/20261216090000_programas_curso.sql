-- =============================================================================
-- Programas de curso: una ficha para varios grupos (horarios) del mismo curso
-- -----------------------------------------------------------------------------
-- Cada horario sigue siendo un curso de cursos_grupales (su calendario, plazas,
-- Meet y pago no cambian). Los cursos con el mismo programa_id:
--   - salen en /Clases como una sola tarjeta (la del primer grupo),
--   - comparten la página del programa: texto con formato, temario por semanas
--     (acordeón), PDF descargable, notas bajo el precio y mínimo de alumnos,
--   - y el alumno elige su horario en un desplegable antes de inscribirse.
--
-- Textos en inglés en textos_en: { titulo, intro_html, notas_html, semanas: [{ titulo, html }] }
-- La web los usa cuando está en inglés y el campo tiene texto; si no, el español.
-- El HTML lo escribe la administradora con el editor del panel y la web lo limpia
-- (lista de etiquetas permitidas) antes de mostrarlo.
-- =============================================================================

create table if not exists public.programas_curso (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  titulo text not null,
  intro_html text not null default '',
  semanas jsonb not null default '[]'::jsonb,
  notas_html text not null default '',
  minimo_alumnos smallint,
  pdf_url text,
  textos_en jsonb not null default '{}'::jsonb,
  constraint programas_curso_semanas_lista check (jsonb_typeof(semanas) = 'array'),
  constraint programas_curso_textos_en_objeto check (jsonb_typeof(textos_en) = 'object'),
  constraint programas_curso_minimo check (minimo_alumnos is null or minimo_alumnos between 1 and 100),
  constraint programas_curso_pdf_https check (pdf_url is null or pdf_url ~ '^https://')
);

alter table public.programas_curso enable row level security;

-- Lectura pública (es contenido de la web); solo la administradora escribe
drop policy if exists "Lectura publica de programas" on public.programas_curso;
create policy "Lectura publica de programas" on public.programas_curso
  for select to anon, authenticated using (true);

drop policy if exists "Admin gestiona programas" on public.programas_curso;
create policy "Admin gestiona programas" on public.programas_curso
  for all to authenticated
  using (exists (select 1 from profiles p where p.user_id = auth.uid() and p.is_admin = true))
  with check (exists (select 1 from profiles p where p.user_id = auth.uid() and p.is_admin = true));

revoke all on public.programas_curso from anon;
grant select on public.programas_curso to anon;
grant select, insert, update, delete on public.programas_curso to authenticated;

-- Grupos del programa
alter table public.cursos_grupales
  add column if not exists programa_id bigint references public.programas_curso(id) on delete set null;
create index if not exists cursos_grupales_programa_idx on public.cursos_grupales (programa_id);

-- Lectura pública por columna, como el resto de columnas visibles (20261110120000)
grant select (programa_id) on public.cursos_grupales to anon, authenticated;

-- PDF del programa: bucket público solo para PDF (la política "Admins gestionan archivos"
-- de storage.objects ya permite subir y borrar a la administradora)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('programas', 'programas', true, 20971520, array['application/pdf'])
on conflict (id) do update
  set public = true, file_size_limit = 20971520, allowed_mime_types = array['application/pdf'];

-- =============================================================================
-- Clases particulares que chocan con el horario de un curso
-- -----------------------------------------------------------------------------
-- franjas_cursos() ya impide reservar una clase particular a la hora de un curso,
-- pero no al revés: si la administradora crea o mueve un curso a una hora donde ya
-- hay una clase particular confirmada, las dos quedaban a la vez. El panel llama a
-- esta función antes de guardar el curso y avisa con la lista de clases afectadas.
-- Una clase particular dura 60 min; la sesión del curso, p_duracion minutos.
-- =============================================================================
create or replace function public.reservas_en_conflicto(
  p_dias text[],
  p_horarios text[],
  p_duracion integer,
  p_desde date,
  p_hasta date default null
)
returns table (reserva_id uuid, fecha date, hora time, tipo text, alumno text)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_desde date := greatest(coalesce(p_desde, current_date), current_date);
  v_hasta date := coalesce(p_hasta, (current_date + interval '10 months')::date);
begin
  if not exists (select 1 from profiles where user_id = auth.uid() and is_admin = true) then
    raise exception 'Solo administración' using errcode = '42501';
  end if;

  return query
  with dias as (
    select d::date as fecha
      from generate_series(v_desde, v_hasta, interval '1 day') d
     where (array['domingo','lunes','martes','miercoles','jueves','viernes','sabado'])[extract(dow from d)::int + 1]
           = any (select lower(translate(x, 'ÁÉÍÓÚáéíóú', 'AEIOUaeiou')) from unnest(p_dias) x)
  ),
  sesiones as (
    select dd.fecha,
           left(h.h, 5)::time as inicio,
           left(h.h, 5)::time + make_interval(mins => greatest(coalesce(p_duracion, 90), 15)) as fin
      from dias dd
     cross join lateral (select x as h from unnest(p_horarios) x where x ~ '^\d{1,2}:\d{2}') h
  )
  select distinct r.id, r.fecha, r.hora, r.tipo,
         coalesce(nullif(trim(coalesce(du.nombre, '') || ' ' || coalesce(du.apellido1, '')), ''), du.email, 'Alumno')
    from sesiones s
    join reservas r
      on r.fecha = s.fecha
     and r.estado = 'confirmada'
     and r.hora < s.fin
     and r.hora + interval '60 minutes' > s.inicio
    left join datos_usuarios du on du.user_id = r.user_id
   order by r.fecha, r.hora;
end;
$$;

revoke all on function public.reservas_en_conflicto(text[], text[], integer, date, date) from public, anon;
grant execute on function public.reservas_en_conflicto(text[], text[], integer, date, date) to authenticated;
