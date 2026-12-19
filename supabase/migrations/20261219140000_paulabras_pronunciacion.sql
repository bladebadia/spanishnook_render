-- Pronunciación de cada Paulabra, opcional. Solo añade dos columnas.
-- fonetica: transcripción que se lee junto al título; vacía = no sale.
-- pronunciacion: { url, ruta } del audio en el bucket paulabras; null = sin botón de escuchar.
alter table public.paulabras add column if not exists fonetica text not null default '';
alter table public.paulabras add column if not exists pronunciacion jsonb;

alter table public.paulabras drop constraint if exists paulabras_fonetica_larga;
alter table public.paulabras add constraint paulabras_fonetica_larga
  check (char_length(fonetica) <= 160);

alter table public.paulabras drop constraint if exists paulabras_pronunciacion_valida;
alter table public.paulabras add constraint paulabras_pronunciacion_valida
  check (pronunciacion is null
    or (jsonb_typeof(pronunciacion) = 'object'
      and coalesce(pronunciacion ->> 'url', '') like 'https://%'));
