-- Las funciones nuevas nacían ejecutables por cualquiera: el permiso por defecto de PUBLIC solo se
-- quita a nivel global, no con "in schema public" (como hacía 20261219100000). No cambia las
-- funciones que ya existen.
alter default privileges for role postgres revoke execute on functions from public;
