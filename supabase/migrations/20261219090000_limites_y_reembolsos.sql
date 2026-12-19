-- =============================================================================
-- Límites de uso, entregas por pago y lista de espera (PARTE 1: antes de las funciones)
-- -----------------------------------------------------------------------------
-- Solo añade: la web y las funciones que hay en producción siguen funcionando igual.
--
-- 1. limites_uso + consumir_limite(): contador atómico por clave y ventana de tiempo.
--    Lo usan contacto, lista-espera, send-booking-email y delete-account.
--    Las IP se guardan solo como hash con clave (HMAC), nunca en claro.
-- 2. entregas_pago: qué se entregó por cada pago de Stripe (créditos de un pack, un
--    material o el crédito de una clase cancelada), para poder retirarlo si se reembolsa.
--    revertir_pago() lo retira una sola vez aunque Stripe repita el aviso.
-- 3. apuntar_lista_espera(): alta en la lista con curso visible, sin duplicados y con tope.
-- =============================================================================

-- 1. Límites de uso --------------------------------------------------------------
create table if not exists public.limites_uso (
  clave text primary key,
  usos integer not null default 0,
  caduca timestamptz not null
);
alter table public.limites_uso enable row level security;
revoke all on public.limites_uso from public, anon, authenticated;
grant select, insert, update, delete on public.limites_uso to service_role;

-- true si todavía cabe un uso más (y lo apunta); false si se ha pasado del máximo.
create or replace function public.consumir_limite(p_clave text, p_max integer, p_segundos integer)
returns boolean
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_usos integer;
begin
  delete from limites_uso where caduca < now() - interval '1 day';

  insert into limites_uso as l (clave, usos, caduca)
  values (p_clave, 1, now() + make_interval(secs => p_segundos))
  on conflict (clave) do update
    set usos   = case when l.caduca <= now() then 1 else l.usos + 1 end,
        caduca = case when l.caduca <= now() then excluded.caduca else l.caduca end
  returning usos into v_usos;

  return v_usos <= p_max;
end;
$$;
revoke all on function public.consumir_limite(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consumir_limite(text, integer, integer) to service_role;

-- 2. Entregas por pago -------------------------------------------------------------
create table if not exists public.entregas_pago (
  id bigint generated always as identity primary key,
  stripe_payment_intent text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  concepto text not null check (concepto in ('bono', 'material', 'clase_cancelada')),
  tipo_credito text check (tipo_credito in ('normal', 'conversacion')),
  cantidad integer not null default 1 check (cantidad > 0),
  material_id bigint,
  -- sesión de Checkout o id de la reserva: evita apuntar dos veces lo mismo
  referencia text not null unique,
  creado timestamptz not null default now(),
  revertido timestamptz
);
create index if not exists entregas_pago_pi_idx on public.entregas_pago (stripe_payment_intent);
create index if not exists entregas_pago_user_idx on public.entregas_pago (user_id);
alter table public.entregas_pago enable row level security;
revoke all on public.entregas_pago from public, anon, authenticated;
grant select, insert, update, delete on public.entregas_pago to service_role;

-- Pack: suma los créditos y apunta el pago en la misma transacción.
-- false si esa sesión ya se había procesado.
create or replace function public.procesar_bono_pago(
  p_user_id uuid, p_session_id text, p_payment_intent text, p_cantidad integer, p_tipo text
) returns boolean
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if not procesar_bono_seguro(p_user_id, p_session_id, p_cantidad, p_tipo) then
    return false;
  end if;
  if p_payment_intent is not null then
    insert into entregas_pago (stripe_payment_intent, user_id, concepto, tipo_credito, cantidad, referencia)
    values (p_payment_intent, p_user_id, 'bono',
            case when p_tipo = 'conversacion' then 'conversacion' else 'normal' end,
            p_cantidad, p_session_id);
  end if;
  return true;
end;
$$;
revoke all on function public.procesar_bono_pago(uuid, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.procesar_bono_pago(uuid, text, text, integer, text) to service_role;

-- Retira lo entregado por un pago reembolsado entero. Devuelve una fila por entrega:
-- cuántos créditos se han retirado y cuántos faltan porque el alumno ya los gastó.
create or replace function public.revertir_pago(p_payment_intent text)
returns table (usuario uuid, concepto text, tipo_credito text, retirados integer, faltan integer, material_id bigint)
language plpgsql
security definer
set search_path to 'public'
as $$
#variable_conflict use_column
declare
  e record;
  v_saldo integer;
  v_quitar integer;
begin
  for e in
    select * from entregas_pago ep
     where ep.stripe_payment_intent = p_payment_intent and ep.revertido is null
     order by ep.id
     for update
  loop
    v_quitar := 0;
    if e.concepto = 'material' then
      delete from compras_materiales cm where cm.user_id = e.user_id and cm.material_id = e.material_id;
    else
      select coalesce(case when e.tipo_credito = 'conversacion' then du.saldo_conversacion else du.saldo_normal end, 0)
        into v_saldo
        from datos_usuarios du where du.user_id = e.user_id for update;
      v_quitar := least(greatest(coalesce(v_saldo, 0), 0), e.cantidad);
      if e.tipo_credito = 'conversacion' then
        update datos_usuarios du set saldo_conversacion = du.saldo_conversacion - v_quitar where du.user_id = e.user_id;
      else
        update datos_usuarios du set saldo_normal = du.saldo_normal - v_quitar where du.user_id = e.user_id;
      end if;
    end if;

    update entregas_pago ep set revertido = now() where ep.id = e.id;

    usuario := e.user_id;
    concepto := e.concepto;
    tipo_credito := e.tipo_credito;
    retirados := v_quitar;
    faltan := case when e.concepto = 'material' then 0 else e.cantidad - v_quitar end;
    material_id := e.material_id;
    return next;
  end loop;
end;
$$;
revoke all on function public.revertir_pago(text) from public, anon, authenticated;
grant execute on function public.revertir_pago(text) to service_role;

-- 3. Lista de espera -----------------------------------------------------------------
-- Solo cursos visibles y sin terminar, como mucho 200 personas. No dice si ya estaba.
create or replace function public.apuntar_lista_espera(p_course_id bigint, p_valor text)
returns boolean
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_lista text[];
begin
  select coalesce(lista_espera, '{}')::text[] into v_lista
    from cursos_grupales
   where id = p_course_id and visibilidad is not false and estado_curso <> 'Finalizado'
   for update;
  if not found then return false; end if;
  if v_lista @> array[p_valor] then return true; end if;
  if cardinality(v_lista) >= 200 then return false; end if;

  update cursos_grupales
     set lista_espera = array_append(coalesce(lista_espera, '{}'), p_valor)
   where id = p_course_id;
  return true;
end;
$$;
revoke all on function public.apuntar_lista_espera(bigint, text) from public, anon, authenticated;
grant execute on function public.apuntar_lista_espera(bigint, text) to service_role;
