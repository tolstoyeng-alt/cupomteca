-- 0006 — Triggers e funções auxiliares
-- Depende de: 0001–0005

-- ─── updated_at automático ────────────────────────────────────────────────────
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace trigger users_set_updated_at
  before update on users
  for each row execute function set_updated_at();

create or replace trigger pantry_items_set_updated_at
  before update on pantry_items
  for each row execute function set_updated_at();

create or replace trigger trips_set_updated_at
  before update on trips
  for each row execute function set_updated_at();

create or replace trigger economia_config_set_updated_at
  before update on economia_config
  for each row execute function set_updated_at();

-- ─── Desativa pantry_item quando quantidade cai a zero ───────────────────────
create or replace function deactivate_when_empty()
returns trigger language plpgsql as $$
begin
  if new.quantidade <= 0 then
    new.ativo = false;
  end if;
  return new;
end;
$$;

create or replace trigger pantry_items_deactivate_when_empty
  before update on pantry_items
  for each row execute function deactivate_when_empty();

-- ─── Cria economia_config default ao cadastrar usuário ───────────────────────
create or replace function create_economia_config_for_new_user()
returns trigger language plpgsql as $$
begin
  insert into economia_config (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create or replace trigger users_create_economia_config
  after insert on users
  for each row execute function create_economia_config_for_new_user();
