# ADR 0004 — Schema Postgres: extensão para Despensa

**Status:** Aceita
**Data:** 2026-04-30 (atualizado 2026-05-03 — v3)
**Estende:** ADR 0003 (schema base)

## Contexto

A aba Despensa precisa rastrear inventário, eventos de consumo, mercados favoritos, viagens recomendadas e **configuração pessoal de combustível** (para o painel de economia). Estas tabelas são **adicionais** ao schema base (não alteram tabelas existentes).

## Mudanças da v3

- Adicionada tabela `economia_config` (1:1 com user) para guardar parâmetros de cálculo de combustível
- `mercados_favoritos.consumo_veiculo_km_l` removido — agora vive em `economia_config`
- `trips` ganhou colunas `combustivel_litros_consumidos` e `valor_combustivel_brl` para registro histórico

## Decisão

Adicionar 6 tabelas novas, mantendo as convenções do schema base (snake_case PT-BR, RLS por `user_id = auth.uid()`, índices em campos de busca).

## Schema completo das tabelas novas

```sql
-- ─── Categorias canônicas (seed fixo) ─────────────────────────
create table categorias_despensa (
  id text primary key,                  -- 'hortifruti', 'mercearia', etc.
  nome text not null,
  ordem_circulacao integer not null,    -- ordem padrão no mercado (1 = primeiro)
  perecibilidade_padrao text not null,  -- 'curta' | 'media' | 'nao'
  cor_token text not null,              -- referência ao token (cat_mercado, cat_casa, ...)
  created_at timestamptz default now()
);

insert into categorias_despensa (id, nome, ordem_circulacao, perecibilidade_padrao, cor_token) values
  ('hortifruti',  'Hortifruti',          1, 'curta', 'catCasa'),
  ('padaria',     'Padaria',             2, 'curta', 'catRestaurante'),
  ('frios',       'Frios e laticínios',  3, 'media', 'catMercado'),
  ('acougue',     'Açougue e peixaria',  4, 'curta', 'catRestaurante'),
  ('congelados',  'Congelados',          5, 'nao',   'catMercado'),
  ('mercearia',   'Mercearia',           6, 'nao',   'catMercado'),
  ('bebidas',     'Bebidas',             7, 'nao',   'catMercado'),
  ('higiene',     'Higiene pessoal',     8, 'nao',   'catFarmacia'),
  ('limpeza',     'Limpeza',             9, 'nao',   'catCasa'),
  ('pet',         'Pet',                10, 'nao',   'catOutros');

-- ─── Itens da despensa (inventário do usuário) ───────────────
create table pantry_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  sku_id uuid references produtos_sku(id),       -- pode ser null se item não normalizado
  nome text not null,                             -- "Tomate" ou nome livre se sem SKU
  categoria_id text not null references categorias_despensa(id),
  perecibilidade text not null,                   -- 'curta' | 'media' | 'nao'
  quantidade numeric(10,3) not null default 0,
  unidade text not null,                          -- 'kg', 'g', 'un', 'l', 'ml'
  validade date,                                  -- só para perecíveis
  localizacao text,                               -- 'geladeira', 'freezer', 'armario', 'despensa'
  marca_preferida text,
  ativo boolean not null default true,            -- false = "acabou", mantém histórico
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index on pantry_items (user_id, ativo);
create index on pantry_items (user_id, validade) where validade is not null;
create index on pantry_items (user_id, categoria_id);

-- ─── Eventos de consumo (saídas e entradas) ──────────────────
-- Alimenta o motor de previsão de velocidade de consumo.
create table consumption_events (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  pantry_item_id uuid not null references pantry_items(id) on delete cascade,
  tipo text not null,                             -- 'entrada' | 'saida' | 'vencimento' | 'ajuste'
  quantidade numeric(10,3) not null,
  origem text not null,                           -- 'cupom' | 'manual' | 'voz' | 'sistema'
  cupom_id uuid references cupons(id),            -- null se não veio de cupom
  confianca numeric(3,2) not null default 1.00,   -- 0.00-1.00, peso para o motor
  data_evento timestamptz not null default now(),
  observacao text
);
create index on consumption_events (user_id, pantry_item_id, data_evento desc);
create index on consumption_events (cupom_id) where cupom_id is not null;

-- ─── Mercados favoritos do usuário ────────────────────────────
-- Usado para roteiro e seleção de mercado no fluxo do carrinho.
-- Mercados também podem ser criados implicitamente quando a usuária
-- captura cupom de uma loja nova.
create table mercados_favoritos (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  loja_id uuid references lojas(id),              -- null se mercado custom (ex.: "feirinha do bairro")
  nome text not null,                             -- "Pão de Açúcar Bairro X"
  distancia_km numeric(5,2),                      -- da residência (opcional)
  ordem_circulacao_categorias jsonb,              -- override do default. Ex: ["padaria", "hortifruti", ...]
  prioridade integer,                             -- 1, 2, 3 entre os favoritos manuais
  ativo boolean not null default true,
  created_at timestamptz default now()
);
create index on mercados_favoritos (user_id, ativo);
create index on mercados_favoritos (user_id, prioridade) where prioridade is not null;

-- ─── Configuração de economia (1:1 com user) ─────────────────  [NOVO v3]
create table economia_config (
  user_id uuid primary key references users(id) on delete cascade,
  baseline_viagens_mes integer not null default 8,    -- viagens/mês de referência
  distancia_ida_volta_km numeric(5,2) not null default 9.0,
  combustivel_em_uso text not null default 'gasolina', -- 'gasolina' | 'alcool'
  preco_gasolina numeric(5,2) not null default 6.10,
  kml_gasolina numeric(4,1) not null default 12.0,
  preco_alcool numeric(5,2) not null default 4.50,
  kml_alcool numeric(4,1) not null default 8.5,
  updated_at timestamptz default now()
);

-- ─── Viagens (registradas e recomendadas) ────────────────────
create table trips (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  mercado_id uuid references mercados_favoritos(id),
  tipo text not null,                             -- 'reposicao' | 'grande' | 'emergencial'
  status text not null default 'sugerida',        -- 'sugerida' | 'planejada' | 'realizada' | 'descartada'
  data_sugerida date,
  data_realizada date,
  num_itens_sugeridos integer not null default 0,
  num_itens_comprados integer,
  cupom_id uuid references cupons(id),            -- preenchido se a usuária escaneou cupom da viagem
  km_estimados numeric(5,2),
  combustivel_estimado_l numeric(5,2),
  combustivel_litros_consumidos numeric(5,2),     -- preenchido após realizada [NOVO v3]
  valor_combustivel_brl numeric(7,2),             -- preenchido após realizada [NOVO v3]
  metadata jsonb,                                 -- detalhes do motor que gerou a sugestão
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index on trips (user_id, status, data_sugerida);
create index on trips (user_id, data_realizada desc) where data_realizada is not null;

-- ─── RLS (obrigatório em todas) ──────────────────────────────
alter table pantry_items enable row level security;
alter table consumption_events enable row level security;
alter table mercados_favoritos enable row level security;
alter table economia_config enable row level security;
alter table trips enable row level security;
-- categorias_despensa é seed fixo, leitura pública.
alter table categorias_despensa enable row level security;

create policy pantry_items_owner on pantry_items
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy consumption_events_owner on consumption_events
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy mercados_favoritos_owner on mercados_favoritos
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy economia_config_owner on economia_config
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy trips_owner on trips
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy categorias_despensa_read on categorias_despensa
  for select using (true);

-- ─── Triggers úteis ───────────────────────────────────────────
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger pantry_items_set_updated_at
  before update on pantry_items
  for each row execute function set_updated_at();

create trigger trips_set_updated_at
  before update on trips
  for each row execute function set_updated_at();

create trigger economia_config_set_updated_at
  before update on economia_config
  for each row execute function set_updated_at();

-- Desativa item quando quantidade chega a zero
create or replace function deactivate_when_empty()
returns trigger as $$
begin
  if new.quantidade <= 0 then
    new.ativo = false;
  end if;
  return new;
end;
$$ language plpgsql;

create trigger pantry_items_deactivate_when_empty
  before update on pantry_items
  for each row execute function deactivate_when_empty();

-- Cria economia_config default ao criar usuário
create or replace function create_economia_config_for_new_user()
returns trigger as $$
begin
  insert into economia_config (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$ language plpgsql;

create trigger users_create_economia_config
  after insert on users
  for each row execute function create_economia_config_for_new_user();
```

## Consequências

### Positivas
- Schema fechado, validável por testes de integração.
- Categorias e mercados são entidades próprias — facilita futura internacionalização.
- `consumption_events` é a fonte de verdade do motor de previsão (event sourcing leve).
- `economia_config` 1:1 com user simplifica a UI (não precisa lidar com múltiplos veículos por enquanto).
- Índices cobrem as queries quentes (próxima viagem, validades, estoque por categoria, mercados ativos).

### Riscos
- `consumption_events` cresce rápido (1 por item × dezenas de cupons/mês). Mitigação: arquivar eventos > 18 meses em tabela `consumption_events_archive` no fim da fase 1.
- `categorias_despensa` é seed fixo agora — se evoluir, criar migration nomeada (não editar a 0004).
- Múltiplos veículos por usuário não é suportado — feature explícita pós-MVP, exigirá migration que extrai `economia_config` para `vehicles + user_default_vehicle_id`.

### Migração de dados
Sem migração necessária no MVP — tabelas novas, dados começam do zero. Cupons já capturados ANTES da Despensa entrar não retroalimentam o estoque automaticamente (decisão consciente: evitar surpresa de "como esse item foi parar aqui?").
