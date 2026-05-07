-- 0003 — cupons fiscais, itens e preços observados
-- Depende de: 0001, 0002

create table if not exists cupons (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references users (id) on delete cascade,
  loja_id          uuid not null references lojas (id),
  chave_nfe        text unique not null,           -- 44 dígitos da NFC-e
  qr_url           text,                           -- URL original do QR code
  qr_url_crypt     bytea,                          -- QR URL cifrado em repouso (pgcrypto)
  data_emissao     timestamptz not null,
  valor_total      numeric(10,2) not null,
  forma_pagamento  text,
  status           text not null default 'processado'
                     check (status in ('processando', 'processado', 'erro')),
  erro_msg         text,
  created_at       timestamptz not null default now()
);

create index if not exists cupons_user_id_idx       on cupons (user_id, data_emissao desc);
create index if not exists cupons_loja_id_idx       on cupons (loja_id);
create index if not exists cupons_chave_nfe_idx     on cupons (chave_nfe);

create table if not exists cupom_itens (
  id              uuid primary key default uuid_generate_v4(),
  cupom_id        uuid not null references cupons (id) on delete cascade,
  sku_id          uuid references produtos_sku (id),   -- null até worker normalizar
  codigo_produto  text,
  descricao       text not null,
  quantidade      numeric(10,3) not null,
  unidade         text not null,
  valor_unitario  numeric(10,3) not null,
  valor_total     numeric(10,2) not null,
  created_at      timestamptz not null default now()
);

create index if not exists cupom_itens_cupom_id_idx on cupom_itens (cupom_id);
create index if not exists cupom_itens_sku_id_idx   on cupom_itens (sku_id)
  where sku_id is not null;

-- Preços observados por usuário × loja × produto (alimenta comparação e lista da Despensa)
create table if not exists precos_observados (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references users (id) on delete cascade,
  sku_id           uuid references produtos_sku (id),
  descricao_raw    text not null,                    -- fallback se sem SKU normalizado
  loja_id          uuid not null references lojas (id),
  cupom_item_id    uuid references cupom_itens (id) on delete set null,
  valor_unitario   numeric(10,3) not null,
  unidade          text not null,
  data_observacao  timestamptz not null default now()
);

create index if not exists precos_user_sku_loja_idx on precos_observados
  (user_id, sku_id, loja_id, data_observacao desc)
  where sku_id is not null;
create index if not exists precos_user_loja_idx on precos_observados
  (user_id, loja_id, data_observacao desc);
