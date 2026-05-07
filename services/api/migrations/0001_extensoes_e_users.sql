-- 0001 — extensões, schema auth stub e tabela users
-- Depende de: nada

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- Stub do schema auth para RLS funcionar em Postgres local sem Supabase.
-- Em produção (Supabase) este schema já existe e esta função é ignorada.
create schema if not exists auth;

create or replace function auth.uid() returns uuid
language sql stable as $$
  select coalesce(
    nullif(current_setting('request.jwt.sub', true), ''),
    '00000000-0000-0000-0000-000000000000'
  )::uuid;
$$;

-- Tabela de usuários (sincronizada pelo webhook do Clerk via T003)
create table if not exists users (
  id           uuid primary key default uuid_generate_v4(),
  clerk_id     text unique not null,
  email        text not null,
  nome         text,
  avatar_url   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists users_clerk_id_idx on users (clerk_id);
create index if not exists users_email_idx     on users (email);
