-- Nivel de cada Paulabra (A1 a C2); null = sin nivel. Solo añade una columna.
alter table public.paulabras add column if not exists nivel text;

alter table public.paulabras drop constraint if exists paulabras_nivel_valido;
alter table public.paulabras add constraint paulabras_nivel_valido
  check (nivel is null or nivel in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2'));
