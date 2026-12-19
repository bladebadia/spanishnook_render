-- =============================================================================
-- Permisos de visitantes sin sesión (PARTE 2: cuando la web nueva ya esté publicada)
-- -----------------------------------------------------------------------------
-- La web anterior apunta a los visitantes en la lista de espera con add_to_waitlist y
-- en_lista_espera. La nueva usa la función lista-espera. Si esto se aplica antes de
-- publicar la web, los visitantes no podrán apuntarse hasta que se publique.
--
-- 1. Lista de espera: con sesión, siempre por el id propio. Sin sesión, nada: así nadie
--    puede preguntar si el email de otra persona está en una lista.
-- 2. Los visitantes pierden los permisos de escritura que heredaban (RLS ya los frenaba).
-- 3. Las tablas y funciones nuevas dejan de nacer abiertas. OJO: a partir de aquí cada
--    migración tiene que dar los permisos que necesite con grant.
-- =============================================================================

-- 1. Lista de espera
create or replace function public.add_to_waitlist(p_course_id integer, p_email_or_id text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión' using errcode = '42501';
  end if;
  if not apuntar_lista_espera(p_course_id, auth.uid()::text) then
    raise exception 'El curso no admite lista de espera' using errcode = '22023';
  end if;
end;
$$;
revoke all on function public.add_to_waitlist(integer, text) from public, anon;
grant execute on function public.add_to_waitlist(integer, text) to authenticated, service_role;

create or replace function public.en_lista_espera(p_course_id bigint, p_email text default null)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $$
  select auth.uid() is not null and coalesce((
    select lista_espera::text[] @> array[auth.uid()::text]
      from cursos_grupales where id = p_course_id
  ), false);
$$;
revoke all on function public.en_lista_espera(bigint, text) from public, anon;
grant execute on function public.en_lista_espera(bigint, text) to authenticated, service_role;

-- 2. Escritura de visitantes
revoke insert, update, delete, truncate, references, trigger on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;

-- 3. Permisos por defecto de lo que se cree a partir de ahora
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from public, anon, authenticated;
