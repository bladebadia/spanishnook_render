-- Juego de Paulabras: adivinar el significado entre tres antes de ver la explicación.
-- juego: { correcta: texto, falsas: [texto, texto] }; null = la entrada sale sin juego.
-- Solo añade una columna; los permisos son los de la tabla.
alter table public.paulabras add column if not exists juego jsonb;

alter table public.paulabras drop constraint if exists paulabras_juego_valido;
alter table public.paulabras add constraint paulabras_juego_valido check (
  juego is null
  or coalesce(
    jsonb_typeof(juego -> 'correcta') = 'string' and jsonb_typeof(juego -> 'falsas') = 'array',
    false
  )
);
