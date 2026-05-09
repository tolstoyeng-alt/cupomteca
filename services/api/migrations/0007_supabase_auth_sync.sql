-- 0007 — Sincronização auth.users → public.users (Supabase Auth nativo)
-- Depende de: 0001_extensoes_e_users.sql
--
-- Remove a coluna clerk_id (não utilizada com Supabase Auth) e cria o trigger
-- on_auth_user_created que popula public.users automaticamente no momento do
-- cadastro, sem necessidade de webhook externo.
--
-- COMPORTAMENTO EM CASO DE FALHA:
--   A função não possui bloco EXCEPTION. Se a inserção em public.users falhar
--   por qualquer razão (violação de unique, check constraint, etc.), o
--   PostgreSQL reverte a transação inteira — incluindo a criação em auth.users.
--   Isso garante a invariante: não existe usuário em auth.users sem um profile
--   correspondente em public.users.
--
-- SECURITY DEFINER + SET search_path:
--   O trigger dispara no contexto do schema auth, que não tem permissão de
--   escrita em public.users. SECURITY DEFINER eleva o contexto de execução ao
--   owner da função (postgres/supabase_admin). SET search_path = public, pg_temp
--   fixa o search path antes da execução, eliminando o vetor de SQL injection
--   por search path manipulation (um atacante não consegue interpor um schema
--   malicioso antes de public).

-- ──────────────────────────────────────────────────────────────
-- 1. Remover coluna clerk_id (substituída por id = auth.users.id)
-- ──────────────────────────────────────────────────────────────

drop index if exists users_clerk_id_idx;

alter table public.users
  drop column if exists clerk_id;

-- ──────────────────────────────────────────────────────────────
-- 2. Função do trigger (SECURITY DEFINER + search_path fixo)
-- ──────────────────────────────────────────────────────────────

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.users (id, email, created_at, updated_at)
  values (
    new.id,
    new.email,
    coalesce(new.created_at, now()),
    now()
  );
  return new;
end;
$$;

-- ──────────────────────────────────────────────────────────────
-- 3. Trigger em auth.users
-- ──────────────────────────────────────────────────────────────

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute procedure public.handle_new_auth_user();
