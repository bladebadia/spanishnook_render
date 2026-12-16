-- =============================================================================
-- guardar_curso: guarda de una vez un curso con todos sus horarios
-- -----------------------------------------------------------------------------
-- En el panel, un curso es una ficha (programas_curso: descripción con formato,
-- temario, notas, mínimo de alumnos, PDF) con uno o varios horarios. Cada horario es
-- un grupo de cursos_grupales con sus plazas, alumnos, lista de espera, Meet y estado,
-- así que pagos, webhooks, calendario y correos siguen funcionando igual.
--
-- Esta función (solo administración) hace en una transacción:
--   1. crea o actualiza la ficha,
--   2. crea o actualiza cada horario copiando en él los datos comunes del curso,
--   3. borra los horarios que ya no están (solo si no tienen alumnos),
--   4. genera el código interno (C<ficha>-<n>), que ya no se escribe a mano.
-- No deja cambiar el tipo (mensual / fechas cerradas) de un horario con alumnos.
--
-- p_curso:  { programa_id?, nombre, tipo_curso, categoria, nivel, fecha_inicio, fecha_fin,
--             duracion_minutos, precio_curso, precio_total_centimos, stripe_price_id,
--             visibilidad, imagen_tarjeta, texto_tarjeta, mostrar_promo, texto_promo,
--             mostrar_precio, precio_original, descripcion, textos_en_curso,
--             intro_html, semanas, notas_html, minimo_alumnos, pdf_url, textos_en_programa }
-- p_grupos: [{ id?, dias_semana: text[], hora: 'HH:mm', max_estudiantes, estado_curso }]
-- Devuelve: { programa_id, grupos: [id, ...] } en el mismo orden que p_grupos.
-- =============================================================================

create or replace function public.guardar_curso(p_curso jsonb, p_grupos jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_programa bigint := nullif(p_curso->>'programa_id', '')::bigint;
  v_nombre text := trim(coalesce(p_curso->>'nombre', ''));
  v_tipo text := coalesce(nullif(p_curso->>'tipo_curso', ''), 'suscripcion');
  v_grupo jsonb;
  v_id bigint;
  v_ids bigint[] := '{}';
  v_previo record;
  v_estado text;
  v_hora text;
  v_max int;
  v_n int := 0;
  v_alumnos int;
begin
  if not exists (select 1 from profiles where user_id = auth.uid() and is_admin = true) then
    raise exception 'Solo administración' using errcode = '42501';
  end if;
  if v_nombre = '' then
    raise exception 'Falta el nombre del curso' using errcode = '22023';
  end if;
  if jsonb_typeof(p_grupos) <> 'array' or jsonb_array_length(p_grupos) = 0 then
    raise exception 'El curso necesita al menos un horario' using errcode = '22023';
  end if;

  -- 1. Ficha del curso
  if v_programa is null then
    insert into programas_curso (titulo) values (v_nombre) returning id into v_programa;
  elsif not exists (select 1 from programas_curso where id = v_programa) then
    raise exception 'El curso no existe' using errcode = '22023';
  end if;

  update programas_curso set
    titulo = v_nombre,
    intro_html = coalesce(p_curso->>'intro_html', ''),
    semanas = case when jsonb_typeof(p_curso->'semanas') = 'array' then p_curso->'semanas' else '[]'::jsonb end,
    notas_html = coalesce(p_curso->>'notas_html', ''),
    minimo_alumnos = nullif(p_curso->>'minimo_alumnos', '')::smallint,
    pdf_url = nullif(p_curso->>'pdf_url', ''),
    textos_en = case when jsonb_typeof(p_curso->'textos_en_programa') = 'object'
                     then p_curso->'textos_en_programa' else '{}'::jsonb end,
    updated_at = now()
  where id = v_programa;

  -- 2. Horarios
  for v_grupo in select value from jsonb_array_elements(p_grupos) loop
    v_n := v_n + 1;
    v_id := nullif(v_grupo->>'id', '')::bigint;
    v_estado := coalesce(nullif(v_grupo->>'estado_curso', ''), 'Lista de espera');
    v_hora := coalesce(v_grupo->>'hora', '');
    v_max := nullif(v_grupo->>'max_estudiantes', '')::int;

    if v_estado not in ('Lista de espera', 'Activo', 'Completo', 'Finalizado') then
      raise exception 'Estado no válido: %', v_estado using errcode = '22023';
    end if;
    if v_hora !~ '^\d{2}:\d{2}$' then
      raise exception 'Hora no válida en el horario %', v_n using errcode = '22023';
    end if;
    if jsonb_typeof(v_grupo->'dias_semana') <> 'array' or jsonb_array_length(v_grupo->'dias_semana') = 0 then
      raise exception 'Elige los días del horario %', v_n using errcode = '22023';
    end if;
    if v_max is null or v_max < 1 or v_max > 100 then
      raise exception 'Plazas no válidas en el horario %', v_n using errcode = '22023';
    end if;

    if v_id is not null then
      select id, programa_id, tipo_curso into v_previo from cursos_grupales where id = v_id;
      if not found then
        raise exception 'El horario % no existe', v_n using errcode = '22023';
      end if;
      -- Un horario solo puede pasar a este curso si no era de otro
      if v_previo.programa_id is not null and v_previo.programa_id <> v_programa then
        raise exception 'El horario % es de otro curso', v_n using errcode = '22023';
      end if;
      if v_previo.tipo_curso <> v_tipo then
        select get_curso_ocupacion(v_id::int) into v_alumnos;
        if v_alumnos > 0 then
          raise exception 'No se puede cambiar el tipo de un curso que ya tiene alumnos'
            using errcode = '22023';
        end if;
      end if;
    end if;

    if v_id is null then
      insert into cursos_grupales (codigo_curso, nombre_curso, precio_curso, programa_id)
      values ('', v_nombre, '', v_programa)
      returning id into v_id;
    end if;

    update cursos_grupales set
      programa_id = v_programa,
      codigo_curso = format('C%s-%s', v_programa, v_n),
      nombre_curso = v_nombre,
      titulo_tarjeta = v_nombre,
      estado_curso = v_estado::estado_curso,
      dias_semana = array(select jsonb_array_elements_text(v_grupo->'dias_semana')),
      horarios_curso = array[v_hora],
      max_estudiantes = v_max,
      tipo_curso = v_tipo,
      categoria = coalesce(nullif(p_curso->>'categoria', ''), 'conversacion'),
      nivel = nullif(p_curso->>'nivel', ''),
      fecha_inicio = nullif(p_curso->>'fecha_inicio', '')::date,
      fecha_fin = case when v_tipo = 'cerrado' then nullif(p_curso->>'fecha_fin', '')::date end,
      duracion_minutos = coalesce(nullif(p_curso->>'duracion_minutos', '')::smallint, 90),
      precio_curso = coalesce(p_curso->>'precio_curso', ''),
      precio_total_centimos = case when v_tipo = 'cerrado'
                                   then nullif(p_curso->>'precio_total_centimos', '')::int end,
      stripe_price_id = case when v_tipo = 'cerrado' then null
                             else nullif(p_curso->>'stripe_price_id', '') end,
      visibilidad = coalesce((p_curso->>'visibilidad')::boolean, true),
      imagen_tarjeta = nullif(p_curso->>'imagen_tarjeta', ''),
      texto_tarjeta = nullif(p_curso->>'texto_tarjeta', ''),
      boton_tarjeta = null,
      mostrar_promo = coalesce((p_curso->>'mostrar_promo')::boolean, false),
      texto_promo = nullif(p_curso->>'texto_promo', ''),
      mostrar_precio = coalesce((p_curso->>'mostrar_precio')::boolean, false),
      precio_original = nullif(p_curso->>'precio_original', ''),
      descripcion = nullif(p_curso->>'descripcion', ''),
      textos_en = case when jsonb_typeof(p_curso->'textos_en_curso') = 'object'
                       then p_curso->'textos_en_curso' else '{}'::jsonb end
    where id = v_id;

    v_ids := v_ids || v_id;
  end loop;

  -- 3. Horarios quitados: solo si no tienen alumnos
  for v_previo in
    select id from cursos_grupales where programa_id = v_programa and not (id = any (v_ids))
  loop
    select get_curso_ocupacion(v_previo.id::int) into v_alumnos;
    if v_alumnos > 0 then
      raise exception 'No se puede quitar un horario que tiene alumnos' using errcode = '22023';
    end if;
    delete from cursos_grupales where id = v_previo.id;
  end loop;

  return jsonb_build_object('programa_id', v_programa, 'grupos', to_jsonb(v_ids));
end;
$$;

revoke all on function public.guardar_curso(jsonb, jsonb) from public, anon;
grant execute on function public.guardar_curso(jsonb, jsonb) to authenticated;

-- =============================================================================
-- borrar_curso: borra un curso entero (ficha y horarios) si ningún horario tiene alumnos
-- =============================================================================
create or replace function public.borrar_curso(p_programa_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id bigint;
begin
  if not exists (select 1 from profiles where user_id = auth.uid() and is_admin = true) then
    raise exception 'Solo administración' using errcode = '42501';
  end if;
  for v_id in select id from cursos_grupales where programa_id = p_programa_id loop
    if get_curso_ocupacion(v_id::int) > 0 then
      raise exception 'El curso tiene alumnos: finalízalo en lugar de borrarlo' using errcode = '22023';
    end if;
  end loop;
  delete from cursos_grupales where programa_id = p_programa_id;
  delete from programas_curso where id = p_programa_id;
end;
$$;

revoke all on function public.borrar_curso(bigint) from public, anon;
grant execute on function public.borrar_curso(bigint) to authenticated;
