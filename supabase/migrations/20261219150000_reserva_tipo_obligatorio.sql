-- =============================================================================
-- Tipo de clase obligatorio al reservar con créditos
-- -----------------------------------------------------------------------------
-- reservar_con_credito comprobaba el tipo con "not in", que con un valor vacío (null) no
-- rechaza nada. Llamándola a mano con el tipo vacío se gastaba un crédito de conversación
-- y, al cancelar, se devolvía uno de clase general (más caro).
--
-- 1. La función rechaza el tipo, la fecha o la hora vacíos. El resto, igual que antes.
-- 2. La tabla reservas solo admite 'normal' o 'conversacion' (el 19-dic no había ninguna
--    reserva con otro valor).
--
-- Independiente de las demás migraciones: se puede aplicar cuando se quiera.
-- =============================================================================

begin;

create or replace function public.reservar_con_credito(
  p_user_id uuid,
  p_tipo_clase text,
  p_fecha date,
  p_hora text,
  p_precio numeric,
  p_meet_link text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_hora time;
  v_precio numeric;
  v_saldo int;
  v_reserva_id uuid;
begin
  if v_uid is null then
    return json_build_object('success', false, 'message', 'Debes iniciar sesión para reservar.');
  end if;
  if p_user_id is distinct from v_uid then
    return json_build_object('success', false, 'message', 'No autorizado.');
  end if;
  if p_tipo_clase is null or p_tipo_clase not in ('normal', 'conversacion') then
    return json_build_object('success', false, 'message', 'Tipo de clase no válido.');
  end if;

  if p_fecha is null or p_hora is null then
    return json_build_object('success', false, 'message', 'Esa hora no está disponible.');
  end if;

  v_hora := left(p_hora, 5)::time;
  v_precio := case when p_tipo_clase = 'normal' then 32 else 27 end;

  if ((p_fecha + v_hora) at time zone 'Europe/Madrid') < now() + interval '24 hours' then
    return json_build_object('success', false, 'message', 'Las clases se reservan con al menos 24 horas de antelación.');
  end if;

  if not exists (
    select 1
    from "Calendario" c
    where c.fecha = p_fecha
      and c.tipo_dia::text in ('laborable', 'especial')
      and to_char(v_hora, 'HH24:MI') = any (select left(h, 5) from unnest(c.horario) h)
  ) then
    return json_build_object('success', false, 'message', 'Esa hora no está disponible.');
  end if;

  if exists (select 1 from franjas_cursos(p_fecha, p_fecha) f where f.hora = v_hora) then
    return json_build_object('success', false, 'message', 'Esa hora coincide con un curso.');
  end if;

  select case when p_tipo_clase = 'normal' then saldo_normal else saldo_conversacion end
    into v_saldo
    from datos_usuarios
   where user_id = v_uid
   for update;

  if coalesce(v_saldo, 0) < 1 then
    return json_build_object('success', false, 'message', 'No tienes saldo suficiente.');
  end if;

  begin
    insert into reservas (user_id, fecha, hora, tipo, precio, estado, meet_link, created_at)
    values (v_uid, p_fecha, v_hora, p_tipo_clase, v_precio, 'confirmada', null, now())
    returning id into v_reserva_id;

    if p_tipo_clase = 'normal' then
      update datos_usuarios set saldo_normal = saldo_normal - 1 where user_id = v_uid;
    else
      update datos_usuarios set saldo_conversacion = saldo_conversacion - 1 where user_id = v_uid;
    end if;

    return json_build_object('success', true, 'reserva_id', v_reserva_id);
  exception
    when unique_violation then
      return json_build_object('success', false, 'message', '¡Lo sentimos! Alguien acaba de reservar esa hora hace un instante.');
  end;
end;
$$;

revoke execute on function public.reservar_con_credito(uuid, text, date, text, numeric, text) from public, anon;
grant execute on function public.reservar_con_credito(uuid, text, date, text, numeric, text) to authenticated, service_role;

alter table public.reservas
  alter column tipo set not null,
  add constraint reservas_tipo_valido check (tipo in ('normal', 'conversacion'));

commit;
