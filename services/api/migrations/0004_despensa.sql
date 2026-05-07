-- 0004 — despensa: categorias (seed fixo), inventário, consumo, mercados, economia, viagens
-- Depende de: 0001, 0002, 0003

-- ─── Categorias canônicas (seed fixo, read-only na app) ──────────────────────
create table if not exists categorias_despensa (
  id                      text primary key,
  nome                    text not null,
  ordem_circulacao        integer not null,
  perecibilidade_padrao   text not null check (perecibilidade_padrao in ('curta', 'media', 'nao')),
  cor_token               text not null,
  created_at              timestamptz not null default now()
);

insert into categorias_despensa (id, nome, ordem_circulacao, perecibilidade_padrao, cor_token)
values
  ('hortifruti', 'Hortifruti',         1, 'curta', 'catCasa'),
  ('padaria',    'Padaria',            2, 'curta', 'catRestaurante'),
  ('frios',      'Frios e laticínios', 3, 'media', 'catMercado'),
  ('acougue',    'Açougue e peixaria', 4, 'curta', 'catRestaurante'),
  ('congelados', 'Congelados',         5, 'nao',   'catMercado'),
  ('mercearia',  'Mercearia',          6, 'nao',   'catMercado'),
  ('bebidas',    'Bebidas',            7, 'nao',   'catMercado'),
  ('higiene',    'Higiene pessoal',    8, 'nao',   'catFarmacia'),
  ('limpeza',    'Limpeza',            9, 'nao',   'catCasa'),
  ('pet',        'Pet',               10, 'nao',   'catOutros')
on conflict (id) do nothing;

-- Adiciona FK de produtos_sku para categorias_despensa (agora que a tabela existe)
do $$ begin
  alter table produtos_sku
    add constraint produtos_sku_categoria_id_fk
    foreign key (categoria_id) references categorias_despensa (id);
exception when duplicate_object then null;
end $$;

-- ─── Inventário do usuário ────────────────────────────────────────────────────
create table if not exists pantry_items (
  id                uuid primary key default uuid_generate_v4(),
  user_id           uuid not null references users (id) on delete cascade,
  sku_id            uuid references produtos_sku (id),
  nome              text not null,
  categoria_id      text not null references categorias_despensa (id),
  perecibilidade    text not null check (perecibilidade in ('curta', 'media', 'nao')),
  quantidade        numeric(10,3) not null default 0,
  unidade           text not null check (unidade in ('kg', 'g', 'un', 'l', 'ml')),
  validade          date,
  localizacao       text check (localizacao in ('geladeira', 'freezer', 'armario', 'despensa')),
  marca_preferida   text,
  ativo             boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists pantry_items_user_ativo_idx    on pantry_items (user_id, ativo);
create index if not exists pantry_items_user_validade_idx on pantry_items (user_id, validade)
  where validade is not null;
create index if not exists pantry_items_user_cat_idx      on pantry_items (user_id, categoria_id);

-- ─── Eventos de consumo (event sourcing leve — alimenta o motor) ─────────────
create table if not exists consumption_events (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references users (id) on delete cascade,
  pantry_item_id  uuid not null references pantry_items (id) on delete cascade,
  tipo            text not null check (tipo in ('entrada', 'saida', 'vencimento', 'ajuste')),
  quantidade      numeric(10,3) not null,
  origem          text not null check (origem in ('cupom', 'manual', 'voz', 'sistema')),
  cupom_id        uuid references cupons (id),
  confianca       numeric(3,2) not null default 1.00 check (confianca between 0 and 1),
  data_evento     timestamptz not null default now(),
  observacao      text
);

create index if not exists consumption_events_item_date_idx on consumption_events
  (user_id, pantry_item_id, data_evento desc);
create index if not exists consumption_events_cupom_idx on consumption_events (cupom_id)
  where cupom_id is not null;

-- ─── Mercados favoritos ───────────────────────────────────────────────────────
create table if not exists mercados_favoritos (
  id                           uuid primary key default uuid_generate_v4(),
  user_id                      uuid not null references users (id) on delete cascade,
  loja_id                      uuid references lojas (id),
  nome                         text not null,
  distancia_km                 numeric(5,2),
  ordem_circulacao_categorias  jsonb,
  prioridade                   integer,
  ativo                        boolean not null default true,
  created_at                   timestamptz not null default now()
);

create index if not exists mercados_user_ativo_idx     on mercados_favoritos (user_id, ativo);
create index if not exists mercados_user_prio_idx      on mercados_favoritos (user_id, prioridade)
  where prioridade is not null;

-- ─── Configuração de economia (1:1 com user) ─────────────────────────────────
create table if not exists economia_config (
  user_id                uuid primary key references users (id) on delete cascade,
  baseline_viagens_mes   integer not null default 8,
  distancia_ida_volta_km numeric(5,2) not null default 9.0,
  combustivel_em_uso     text not null default 'gasolina'
                           check (combustivel_em_uso in ('gasolina', 'alcool')),
  preco_gasolina         numeric(5,2) not null default 6.10,
  kml_gasolina           numeric(4,1) not null default 12.0,
  preco_alcool           numeric(5,2) not null default 4.50,
  kml_alcool             numeric(4,1) not null default 8.5,
  updated_at             timestamptz not null default now()
);

-- ─── Viagens ─────────────────────────────────────────────────────────────────
create table if not exists trips (
  id                          uuid primary key default uuid_generate_v4(),
  user_id                     uuid not null references users (id) on delete cascade,
  mercado_id                  uuid references mercados_favoritos (id),
  tipo                        text not null
                                check (tipo in ('reposicao', 'grande', 'emergencial')),
  status                      text not null default 'sugerida'
                                check (status in ('sugerida', 'planejada', 'realizada', 'descartada')),
  data_sugerida               date,
  data_realizada              date,
  num_itens_sugeridos         integer not null default 0,
  num_itens_comprados         integer,
  cupom_id                    uuid references cupons (id),
  km_estimados                numeric(5,2),
  combustivel_estimado_l      numeric(5,2),
  combustivel_litros_consumidos numeric(5,2),
  valor_combustivel_brl       numeric(7,2),
  metadata                    jsonb,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

create index if not exists trips_user_status_idx    on trips (user_id, status, data_sugerida);
create index if not exists trips_user_realizada_idx on trips (user_id, data_realizada desc)
  where data_realizada is not null;
