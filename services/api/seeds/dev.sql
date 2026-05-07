-- Seed de desenvolvimento — dados fictícios para Uberlândia/MG
-- Usuária real mora em Uberlândia; cupons são de NFC-e mineira.
-- Execute APENAS em ambiente local (dev). Nunca em produção.

begin;

-- ─── Usuário de teste ─────────────────────────────────────────────────────────
insert into users (id, clerk_id, email, nome) values (
  '00000000-0000-0000-0000-000000000001',
  'user_dev_seed_001',
  'dev@cupomteca.app',
  'Dev Cupomteca'
) on conflict (clerk_id) do nothing;

-- economia_config criada pelo trigger, mas garantimos o default aqui
insert into economia_config (user_id) values (
  '00000000-0000-0000-0000-000000000001'
) on conflict (user_id) do nothing;

-- ─── Lojas (Uberlândia/MG) ────────────────────────────────────────────────────
-- CNPJs fictícios com dígitos verificadores válidos
insert into lojas (id, cnpj, nome_fantasia, razao_social, municipio, uf) values
  (
    '10000000-0000-0000-0000-000000000001',
    '11.222.333/0001-81',
    'Mart Minas',
    'MART MINAS COMERCIO DE ALIMENTOS LTDA',
    'Uberlândia', 'MG'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    '22.333.444/0001-81',
    'Mix Matheus',
    'MIX MATHEUS ATACAREJO LTDA',
    'Uberlândia', 'MG'
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    '33.444.555/0001-81',
    'Supermercado Bahamas',
    'BAHAMAS SUPERMERCADOS SA',
    'Uberlândia', 'MG'
  )
on conflict (cnpj) do nothing;

-- ─── Cupons NFC-e (3 — um por loja, chaves fictícias formato MG) ─────────────
-- Chave NFC-e: 44 dígitos — cUF(31=MG) + AAMM + CNPJ + mod + nNF + serie + cNF + cDV
insert into cupons (id, user_id, loja_id, chave_nfe, data_emissao, valor_total, forma_pagamento, status) values
  (
    '20000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    '31260411222333000181650010000001011234567891',
    now() - interval '25 days',
    212.40, 'PIX', 'processado'
  ),
  (
    '20000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000002',
    '31260422333444000181650010000002021234567892',
    now() - interval '14 days',
    148.70, 'Débito', 'processado'
  ),
  (
    '20000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000003',
    '31260433444555000181650010000003031234567893',
    now() - interval '3 days',
    89.30, 'PIX', 'processado'
  )
on conflict (chave_nfe) do nothing;

-- ─── Itens dos cupons ─────────────────────────────────────────────────────────
-- Cupom 1 — Mart Minas (compra grande, atacarejo)
insert into cupom_itens (cupom_id, descricao, quantidade, unidade, valor_unitario, valor_total) values
  ('20000000-0000-0000-0000-000000000001', 'ARROZ PARBOILIZADO 5KG TIO JOAO',  1,   'un', 27.90, 27.90),
  ('20000000-0000-0000-0000-000000000001', 'FEIJAO CARIOCA CAMIL KG',           2,   'kg',  9.50, 19.00),
  ('20000000-0000-0000-0000-000000000001', 'OLEO DE SOJA LIZA 900ML',           2,   'un',  8.20, 16.40),
  ('20000000-0000-0000-0000-000000000001', 'CAFE PILAO TORRADO 500G',           2,   'un', 22.90, 45.80),
  ('20000000-0000-0000-0000-000000000001', 'ACUCAR CRISTAL UNIAO KG',           2,   'kg',  5.30, 10.60),
  ('20000000-0000-0000-0000-000000000001', 'DETERGENTE YPÊ NEUTRO 500ML',       3,   'un',  2.80,  8.40),
  ('20000000-0000-0000-0000-000000000001', 'SABAO EM PO OMO 1KG',               2,   'un', 23.50, 47.00),
  ('20000000-0000-0000-0000-000000000001', 'AGUA MINERAL CRYSTAL 1,5L',         6,   'un',  2.90, 17.40),
  ('20000000-0000-0000-0000-000000000001', 'SHAMPOO SEDA 400ML',                1,   'un', 19.90, 19.90);

-- Cupom 2 — Mix Matheus (reposição semanal, atacarejo local)
insert into cupom_itens (cupom_id, descricao, quantidade, unidade, valor_unitario, valor_total) values
  ('20000000-0000-0000-0000-000000000002', 'TOMATE ITALIANO KG',                1,   'kg',  7.90,  7.90),
  ('20000000-0000-0000-0000-000000000002', 'BANANA PRATA KG',                   1.5, 'kg',  5.90,  8.85),
  ('20000000-0000-0000-0000-000000000002', 'CEBOLA NACIONAL KG',                1.5, 'kg',  5.50,  8.25),
  ('20000000-0000-0000-0000-000000000002', 'LEITE INTEGRAL ITAMBE 1L',          6,   'un',  5.70, 34.20),
  ('20000000-0000-0000-0000-000000000002', 'IOGURTE NATURAL VIGOR 170G',        4,   'un',  3.40, 13.60),
  ('20000000-0000-0000-0000-000000000002', 'PAPEL HIGIENICO NEVE 12UN',         1,   'un', 24.90, 24.90),
  ('20000000-0000-0000-0000-000000000002', 'ALFACE AMERICANA UN',               2,   'un',  3.90,  7.80),
  ('20000000-0000-0000-0000-000000000002', 'FILE DE FRANGO RESFRIADO KG',       1,   'kg', 18.90, 18.90),
  ('20000000-0000-0000-0000-000000000002', 'QUEIJO MINAS FRESCAL KG',           0.4, 'kg', 36.50, 14.60);

-- Cupom 3 — Supermercado Bahamas (emergencial pequeno)
insert into cupom_itens (cupom_id, descricao, quantidade, unidade, valor_unitario, valor_total) values
  ('20000000-0000-0000-0000-000000000003', 'PAO FRANCES KG',                   0.5, 'kg', 16.90,  8.45),
  ('20000000-0000-0000-0000-000000000003', 'TOMATE CEREJA BANDEJA 300G',       1,   'un',  6.90,  6.90),
  ('20000000-0000-0000-0000-000000000003', 'LEITE INTEGRAL ITAMBE 1L',         2,   'un',  6.20, 12.40),
  ('20000000-0000-0000-0000-000000000003', 'IOGURTE NATURAL VIGOR 170G',       2,   'un',  3.90,  7.80),
  ('20000000-0000-0000-0000-000000000003', 'QUEIJO MINAS FRESCAL KG',          0.3, 'kg', 38.90, 11.67),
  ('20000000-0000-0000-0000-000000000003', 'BANANA PRATA KG',                  1,   'kg',  6.40,  6.40),
  ('20000000-0000-0000-0000-000000000003', 'ALFACE CRESPA UN',                 1,   'un',  4.20,  4.20),
  ('20000000-0000-0000-0000-000000000003', 'CENOURA BABY KG',                  0.5, 'kg',  6.90,  3.45);

-- ─── Preços observados (derivados dos cupons capturados) ─────────────────────
insert into precos_observados (user_id, descricao_raw, loja_id, valor_unitario, unidade, data_observacao)
select
  '00000000-0000-0000-0000-000000000001',
  ci.descricao,
  c.loja_id,
  ci.valor_unitario,
  ci.unidade,
  c.data_emissao
from cupom_itens ci
join cupons c on c.id = ci.cupom_id
where c.user_id = '00000000-0000-0000-0000-000000000001';

-- ─── Mercados favoritos (as 3 lojas, com distâncias típicas de Uberlândia) ───
insert into mercados_favoritos (id, user_id, loja_id, nome, distancia_km, prioridade, ativo) values
  (
    '30000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000003',
    'Bahamas', 1.8, 1, true
  ),
  (
    '30000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000002',
    'Mix Matheus', 3.2, 2, true
  ),
  (
    '30000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'Mart Minas', 5.5, 3, true
  )
on conflict do nothing;

-- ─── Inventário inicial (19 itens — espelho exato do INVENTARIO_INICIAL do protótipo) ─
insert into pantry_items
  (id, user_id, nome, categoria_id, perecibilidade, quantidade, unidade, ativo, validade)
values
  -- mercearia (não-perecíveis)
  ('40000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001','Arroz parboilizado',   'mercearia', 'nao',   5.0,  'kg', true,  null),
  ('40000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001','Feijão carioca',       'mercearia', 'nao',   2.0,  'kg', true,  null),
  ('40000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000001','Açúcar refinado',      'mercearia', 'nao',   1.0,  'kg', true,  null),
  ('40000000-0000-0000-0000-000000000004','00000000-0000-0000-0000-000000000001','Óleo de soja',         'mercearia', 'nao',   2.0,  'un', true,  null),
  ('40000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000001','Café Pilão 500g',      'mercearia', 'nao',   1.0,  'un', true,  null),
  -- frios
  ('40000000-0000-0000-0000-000000000006','00000000-0000-0000-0000-000000000001','Iogurte natural',      'frios',     'curta', 4.0,  'un', true,  (current_date + 2)),
  ('40000000-0000-0000-0000-000000000007','00000000-0000-0000-0000-000000000001','Queijo minas',         'frios',     'curta', 200,  'g',  true,  null),
  ('40000000-0000-0000-0000-000000000008','00000000-0000-0000-0000-000000000001','Leite Itambé 1L',      'frios',     'media', 6.0,  'un', true,  null),
  -- hortifruti
  ('40000000-0000-0000-0000-000000000009','00000000-0000-0000-0000-000000000001','Tomate',               'hortifruti','curta', 0.0,  'g',  false, null),
  ('40000000-0000-0000-0000-000000000010','00000000-0000-0000-0000-000000000001','Banana prata',         'hortifruti','curta', 0.5,  'kg', true,  null),
  ('40000000-0000-0000-0000-000000000011','00000000-0000-0000-0000-000000000001','Alface americana',     'hortifruti','curta', 0.0,  'un', false, null),
  ('40000000-0000-0000-0000-000000000012','00000000-0000-0000-0000-000000000001','Cebola',               'hortifruti','media', 1.2,  'kg', true,  null),
  -- padaria
  ('40000000-0000-0000-0000-000000000013','00000000-0000-0000-0000-000000000001','Pão francês',          'padaria',   'curta', 0.0,  'g',  false, null),
  -- açougue
  ('40000000-0000-0000-0000-000000000014','00000000-0000-0000-0000-000000000001','Filé de frango',       'acougue',   'curta', 0.0,  'kg', false, null),
  -- limpeza
  ('40000000-0000-0000-0000-000000000015','00000000-0000-0000-0000-000000000001','Detergente neutro',    'limpeza',   'nao',   2.0,  'un', true,  null),
  ('40000000-0000-0000-0000-000000000016','00000000-0000-0000-0000-000000000001','Sabão em pó',          'limpeza',   'nao',   1.0,  'un', true,  null),
  -- higiene
  ('40000000-0000-0000-0000-000000000017','00000000-0000-0000-0000-000000000001','Shampoo',              'higiene',   'nao',   2.0,  'un', true,  null),
  ('40000000-0000-0000-0000-000000000018','00000000-0000-0000-0000-000000000001','Papel higiênico',      'higiene',   'nao',   8.0,  'un', true,  null),
  -- bebidas
  ('40000000-0000-0000-0000-000000000019','00000000-0000-0000-0000-000000000001','Água mineral 1,5L',    'bebidas',   'nao',   6.0,  'un', true,  null)
on conflict do nothing;

-- ─── Eventos sintéticos (30 dias) — alimenta o motor de previsão ─────────────
do $$
declare
  uid uuid := '00000000-0000-0000-0000-000000000001';
  d   date;
begin
  for i in 0..29 loop
    d := current_date - i;

    -- Perecíveis de curta duração: a cada 2-3 dias
    if i % 3 = 0 then
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, data_evento, confianca)
      values (uid, '40000000-0000-0000-0000-000000000006', 'saida', 1,  'manual', d, 0.9);
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, data_evento, confianca)
      values (uid, '40000000-0000-0000-0000-000000000007', 'saida', 50, 'manual', d, 0.85);
    end if;

    if i % 2 = 0 then
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, data_evento, confianca)
      values (uid, '40000000-0000-0000-0000-000000000010', 'saida', 0.2, 'manual', d, 0.9);
    end if;

    -- Perecíveis de média duração: a cada 4 dias
    if i % 4 = 0 then
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, data_evento, confianca)
      values (uid, '40000000-0000-0000-0000-000000000008', 'saida', 1,   'manual', d, 0.95);
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, data_evento, confianca)
      values (uid, '40000000-0000-0000-0000-000000000012', 'saida', 0.3, 'manual', d, 0.8);
    end if;

    -- Não-perecíveis: semanalmente
    if i % 7 = 0 then
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, data_evento, confianca)
      values (uid, '40000000-0000-0000-0000-000000000001', 'saida', 0.5,  'manual', d, 1.0);
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, data_evento, confianca)
      values (uid, '40000000-0000-0000-0000-000000000002', 'saida', 0.3,  'manual', d, 1.0);
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, data_evento, confianca)
      values (uid, '40000000-0000-0000-0000-000000000004', 'saida', 0.25, 'manual', d, 0.9);
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, data_evento, confianca)
      values (uid, '40000000-0000-0000-0000-000000000005', 'saida', 0.1,  'manual', d, 0.9);
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, data_evento, confianca)
      values (uid, '40000000-0000-0000-0000-000000000015', 'saida', 0.25, 'manual', d, 0.85);
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, data_evento, confianca)
      values (uid, '40000000-0000-0000-0000-000000000019', 'saida', 1,    'manual', d, 1.0);
    end if;

    -- Entradas dos 3 cupons
    if i = 25 then
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, cupom_id, data_evento)
      values
        (uid, '40000000-0000-0000-0000-000000000001', 'entrada', 1,   'cupom', '20000000-0000-0000-0000-000000000001', d),
        (uid, '40000000-0000-0000-0000-000000000002', 'entrada', 2,   'cupom', '20000000-0000-0000-0000-000000000001', d),
        (uid, '40000000-0000-0000-0000-000000000004', 'entrada', 2,   'cupom', '20000000-0000-0000-0000-000000000001', d),
        (uid, '40000000-0000-0000-0000-000000000005', 'entrada', 2,   'cupom', '20000000-0000-0000-0000-000000000001', d),
        (uid, '40000000-0000-0000-0000-000000000015', 'entrada', 3,   'cupom', '20000000-0000-0000-0000-000000000001', d),
        (uid, '40000000-0000-0000-0000-000000000017', 'entrada', 1,   'cupom', '20000000-0000-0000-0000-000000000001', d),
        (uid, '40000000-0000-0000-0000-000000000019', 'entrada', 6,   'cupom', '20000000-0000-0000-0000-000000000001', d);
    end if;

    if i = 14 then
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, cupom_id, data_evento)
      values
        (uid, '40000000-0000-0000-0000-000000000008', 'entrada', 6,   'cupom', '20000000-0000-0000-0000-000000000002', d),
        (uid, '40000000-0000-0000-0000-000000000006', 'entrada', 4,   'cupom', '20000000-0000-0000-0000-000000000002', d),
        (uid, '40000000-0000-0000-0000-000000000010', 'entrada', 1.5, 'cupom', '20000000-0000-0000-0000-000000000002', d),
        (uid, '40000000-0000-0000-0000-000000000018', 'entrada', 1,   'cupom', '20000000-0000-0000-0000-000000000002', d);
    end if;

    if i = 3 then
      insert into consumption_events (user_id, pantry_item_id, tipo, quantidade, origem, cupom_id, data_evento)
      values
        (uid, '40000000-0000-0000-0000-000000000008', 'entrada', 2,   'cupom', '20000000-0000-0000-0000-000000000003', d),
        (uid, '40000000-0000-0000-0000-000000000006', 'entrada', 2,   'cupom', '20000000-0000-0000-0000-000000000003', d),
        (uid, '40000000-0000-0000-0000-000000000010', 'entrada', 1,   'cupom', '20000000-0000-0000-0000-000000000003', d);
    end if;

  end loop;
end;
$$;

-- ─── Viagem realizada (compra grande no Mart Minas há 25 dias) ───────────────
insert into trips (user_id, mercado_id, tipo, status, data_sugerida, data_realizada, num_itens_sugeridos, num_itens_comprados, cupom_id, km_estimados) values (
  '00000000-0000-0000-0000-000000000001',
  '30000000-0000-0000-0000-000000000003',
  'grande',
  'realizada',
  current_date - 26,
  current_date - 25,
  9, 9,
  '20000000-0000-0000-0000-000000000001',
  11.0
) on conflict do nothing;

commit;
