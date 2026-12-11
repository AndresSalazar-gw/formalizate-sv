-- Forma: columnas para los estados de cada paso y las respuestas de la conversación.
-- Correr una vez en Supabase → SQL Editor. Es seguro repetirlo (if not exists).
-- Sin esta migración la app funciona igual: guarda estos datos solo en el navegador.

-- 1) Estados separados por paso. pasos.estado se mantiene ('hecho' = declarado o confirmado)
--    para que stats_gobierno() siga funcionando.
alter table public.pasos
  add column if not exists etapa text not null default 'pendiente',
  add column if not exists documentos_listos text[] not null default '{}',
  add column if not exists confirmado_fuente text;

alter table public.pasos drop constraint if exists pasos_etapa_check;
alter table public.pasos
  add constraint pasos_etapa_check
  check (etapa in ('pendiente', 'aprendido', 'preparado', 'declarado', 'confirmado'));

-- Pasos marcados como "hecho" antes de esta migración = gestión declarada por la persona.
update public.pasos set etapa = 'declarado' where estado = 'hecho' and etapa = 'pendiente';

-- 2) Respuestas completas de la conversación (etapa del negocio, dónde trabaja, papeles, objetivo…).
alter table public.negocios
  add column if not exists respuestas jsonb;

-- 3) "Marcar no es confirmar": la persona no puede poner 'confirmado' desde la app.
--    Solo el equipo (service_role, con evidencia y fuente) registra la confirmación oficial.
create or replace function public.pasos_no_autoconfirmar()
returns trigger
language plpgsql
as $$
begin
  if new.etapa = 'confirmado'
     and (tg_op = 'INSERT' or old.etapa is distinct from 'confirmado')
     and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'La confirmación oficial solo la registra el equipo, con evidencia y fuente.';
  end if;
  if tg_op = 'UPDATE' and old.etapa = 'confirmado' and new.etapa <> 'confirmado'
     and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Un paso confirmado oficialmente no se cambia desde la app.';
  end if;
  return new;
end;
$$;

drop trigger if exists pasos_no_autoconfirmar on public.pasos;
create trigger pasos_no_autoconfirmar
  before insert or update on public.pasos
  for each row execute function public.pasos_no_autoconfirmar();
