-- 0002 — lojas, SKUs e aliases de produtos
-- Depende de: 0001

create table if not exists lojas (
  id            uuid primary key default uuid_generate_v4(),
  cnpj          text unique not null,
  nome_fantasia text,
  razao_social  text not null,
  endereco      text,
  municipio     text,
  uf            text,
  created_at    timestamptz not null default now()
);

create index if not exists lojas_cnpj_idx      on lojas (cnpj);
create index if not exists lojas_municipio_idx on lojas (municipio, uf);

-- SKU canônico (normalizado pelo worker via LLM ou código de barras)
create table if not exists produtos_sku (
  id            uuid primary key default uuid_generate_v4(),
  codigo_barras text unique,
  marca         text,
  produto_base  text not null,
  tamanho       text,
  unidade       text,
  -- categoria_id será referenciada com FK em 0005 (categorias_despensa criada em 0004)
  categoria_id  text,
  created_at    timestamptz not null default now()
);

create index if not exists produtos_sku_codigo_barras_idx on produtos_sku (codigo_barras)
  where codigo_barras is not null;
create index if not exists produtos_sku_trigram_idx on produtos_sku
  using gin (produto_base gin_trgm_ops);

-- Apelidos brutos de cupons mapeados para SKUs (fuzzy match + LLM)
create table if not exists produto_aliases (
  id             uuid primary key default uuid_generate_v4(),
  sku_id         uuid not null references produtos_sku (id) on delete cascade,
  descricao_raw  text not null,
  fonte          text not null check (fonte in ('cupom', 'llm', 'manual')),
  confianca      numeric(3,2) not null default 1.00
                   check (confianca between 0 and 1),
  created_at     timestamptz not null default now()
);

create index if not exists produto_aliases_sku_idx on produto_aliases (sku_id);
create index if not exists produto_aliases_trigram_idx on produto_aliases
  using gin (descricao_raw gin_trgm_ops);
