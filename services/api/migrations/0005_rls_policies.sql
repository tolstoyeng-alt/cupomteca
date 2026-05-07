-- 0005 — Row Level Security em todas as tabelas
-- Depende de: 0001, 0002, 0003, 0004
-- Em Postgres local (superuser) RLS é bypassado por padrão — ativa só para testes de auth.
-- Em Supabase cloud os policies são aplicados via JWT do Clerk.

alter table users                enable row level security;
alter table lojas                enable row level security;
alter table produtos_sku         enable row level security;
alter table produto_aliases      enable row level security;
alter table cupons               enable row level security;
alter table cupom_itens          enable row level security;
alter table precos_observados    enable row level security;
alter table categorias_despensa  enable row level security;
alter table pantry_items         enable row level security;
alter table consumption_events   enable row level security;
alter table mercados_favoritos   enable row level security;
alter table economia_config      enable row level security;
alter table trips                enable row level security;

-- users: cada usuário vê apenas o próprio registro
drop policy if exists users_owner on users;
create policy users_owner on users
  for all using (id = auth.uid()) with check (id = auth.uid());

-- lojas e produtos: leitura pública (dados públicos de mercado)
drop policy if exists lojas_read on lojas;
create policy lojas_read on lojas for select using (true);

drop policy if exists produtos_sku_read on produtos_sku;
create policy produtos_sku_read on produtos_sku for select using (true);

drop policy if exists produto_aliases_read on produto_aliases;
create policy produto_aliases_read on produto_aliases for select using (true);

-- categorias_despensa: leitura pública
drop policy if exists categorias_despensa_read on categorias_despensa;
create policy categorias_despensa_read on categorias_despensa for select using (true);

-- cupons: isolado por usuário
drop policy if exists cupons_owner on cupons;
create policy cupons_owner on cupons
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- cupom_itens: acesso via join com cupons (owner do cupom)
drop policy if exists cupom_itens_owner on cupom_itens;
create policy cupom_itens_owner on cupom_itens
  for all using (
    exists (select 1 from cupons c where c.id = cupom_itens.cupom_id and c.user_id = auth.uid())
  );

-- precos_observados: isolado por usuário
drop policy if exists precos_observados_owner on precos_observados;
create policy precos_observados_owner on precos_observados
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- despensa: todas isoladas por usuário
drop policy if exists pantry_items_owner on pantry_items;
create policy pantry_items_owner on pantry_items
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists consumption_events_owner on consumption_events;
create policy consumption_events_owner on consumption_events
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists mercados_favoritos_owner on mercados_favoritos;
create policy mercados_favoritos_owner on mercados_favoritos
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists economia_config_owner on economia_config;
create policy economia_config_owner on economia_config
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists trips_owner on trips;
create policy trips_owner on trips
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
