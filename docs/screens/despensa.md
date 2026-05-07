# Spec — Tela Despensa

**Rota:** `apps/mobile/app/(tabs)/despensa.tsx` (substitui `planejar.tsx`)
**Referência visual primária:** `design-ref/tab-despensa.jsx` — protótipo React de alta fidelidade da aba Despensa (criado pelo Claude Design, atualizado em 03/maio/2026, ~46KB).
**Referência visual de paleta/componentes:** demais arquivos `design-ref/*.jsx` para tokens, ícones, frames.
**PRD detalhado:** `docs/PRD-despensa-inteligente.md`

---

## Propósito

Centro de gestão doméstica do app. Conhece o que está na despensa, infere a velocidade de consumo a partir dos cupons capturados, e propõe **quando ir ao mercado** e **o que levar**, separando perecíveis de não-perecíveis para reduzir viagens, desperdício e gasto com combustível.

Substitui a antiga aba Planejar e absorve sua funcionalidade de "estimativa por loja".

---

## User flow primário

1. Usuária abre a aba Despensa
2. Vê em destaque o **cartão de próxima viagem sugerida** (data, tipo, número de itens)
3. Toca no cartão → abre a **lista sugerida** classificada por categoria e perecibilidade, com **valor unitário e total** estimados
4. Revisa, ajusta quantidades, toca no ícone de carrinho
5. **Seleciona o mercado** onde vai comprar (Assaí, Carrefour, Pão de Açúcar, etc.) → preços recalculam para aquele mercado
6. Entra no **modo viagem** — checkboxes grandes, lista por categoria, valores recalculados
7. Após a compra, escaneia o cupom (aba Capturar) → estoque é atualizado automaticamente

---

## Arquitetura interna da aba

A aba tem **5 sub-views** acessadas por navegação interna (state machine, sem mudança de rota):

| View ID | Nome | Default? | Conteúdo |
|---|---|---|---|
| `home` | Início | sim | Cartão de próxima viagem + atalhos para outras views |
| `lista` | Lista sugerida | — | Lista pré-montada agrupada por categoria, com valores e total |
| `inventario` | Inventário | — | Estoque completo, filtros por categoria, valor unitário visível |
| `economia` | Painel de economia | — | Viagens / distância / combustível — feito vs evitado |
| `viagem` | Modo viagem | — | Acessada da lista; alto contraste, com seletor de mercado |

---

## View 1 — Início (home)

### Seções

**Header:**
- Eyebrow `DESPENSA` em `tokens.champagne`, letter-spacing 2.4
- Título grande em serif itálico (`Cormorant Garamond`)
- Saudação opcional em `tokens.silver`

**Cartão hero — Próxima viagem** (fundo `tokens.blackCardGrad`, sombra `tokens.cardShadow`):
- Eyebrow: "PRÓXIMA VIAGEM" em `tokens.champagne`
- Tipo: "Reposição" ou "Compra grande" ou "Compra emergencial"
- Data sugerida: "terça, 30 abr"
- Métricas inline: "14 itens · 11 perecíveis"
- Botão CTA: "Ver lista sugerida"
- Estado vazio: "Sua despensa está em dia."

**Atalhos** (3 cards stacked, `tokens.panelGrad`):
- "Inventário" + contador (ex.: "19 itens")
- "Alertas de validade" + contador (cor `tokens.champagne` se >0)
- "Painel de economia" + resumo curto ("Abril · 4 viagens evitadas")

### Dados
- `trpc.despensa.proximaViagem.useQuery()` → `TripSuggestion | null`
- `trpc.despensa.resumoEstoque.useQuery()` → contadores

---

## View 2 — Lista sugerida (lista)

> **Mudança v3:** lista agora exibe **valor unitário e total estimado** por item, e o total geral da lista. Valores recalculam quando a usuária troca de mercado.

### Estrutura

**Header:**
- Eyebrow `LISTA SUGERIDA`
- Título serif: "Reposição · terça, 30 abr"
- Toggle Reposição / Compra grande (segmented gold)
- **Subline com mercado atual selecionado** (ex.: "Preços em: Carrefour · 2,8 km") — clicável, abre seletor de mercado

**Lista agrupada por categoria** (10 categorias canônicas):
1. Hortifruti
2. Padaria
3. Frios e laticínios
4. Açougue e peixaria
5. Congelados
6. Mercearia
7. Bebidas
8. Higiene pessoal
9. Limpeza
10. Pet

Cada **linha de item**:
```
○  Tomate                          500 g
   R$ 8,90/kg            R$ 4,45    ●
```
- Checkbox circular (visual apenas nesta view; checagem real é em modo viagem)
- Nome do item
- Quantidade (ex.: "500 g", "2 un")
- **Valor unitário** em `tokens.mono`, `tokens.silver`, sufixo `/kg` ou `/un`
- **Total da linha** em `tokens.mono`, `tokens.white`, peso 600
- Ponto dourado se perecível

**Rodapé fixo (acima do tab bar):**
- Total estimado da lista em `tokens.display`, dourado
- Botão circular com ícone de carrinho → abre **seletor de mercado** (modal bottom-sheet) e depois entra no modo viagem
- Botão pill "Enviar para Lista de Compras" (ação secundária — mantém compatibilidade)

### Dados
- `trpc.despensa.listaSugerida.useQuery({ tipo, mercadoId })`
- O `mercadoId` é mantido em estado local da aba e persistido em `AsyncStorage` para sobreviver a reabertura
- Se item não tem preço observado para aquele mercado: exibir "—" no valor unitário e marcar a linha com badge `sem preço aqui`

---

## View 3 — Modo viagem (viagem)

> **Mudança v3:** **seleção de mercado obrigatória** antes de entrar no modo viagem. Modal aparece ao tocar no ícone de carrinho. Os preços do modo viagem são os do mercado selecionado.

### Fluxo de entrada

1. Usuária está na View 2 (lista) e toca no ícone de carrinho
2. **Bottom sheet "Qual mercado?"** abre:
   - Lista de mercados do histórico do usuário (extraídos de `cupons` já processados, deduplicados por `loja_id`)
   - Cada item: nome do mercado, distância (se cadastrada em `mercados_favoritos`), badge "Mais barato pra esta lista" no que tem menor total
   - Opção "Outro" → abre formulário rápido para cadastrar mercado novo
3. Ao selecionar → entra no modo viagem com preços daquele mercado

### Estrutura do modo viagem

- Header: botão "Sair do modo viagem", título serif "No mercado", contador `done/total` em dourado
- Barra de progresso dourada (gradiente)
- **Subline com mercado selecionado** (ex.: "Carrefour · 2,8 km") — clicável, troca de mercado mid-trip
- Lista agrupada por categoria com sticky headers
- Cada item:
  - Checkbox grande 28×28 (`tokens.champagne` quando marcado)
  - Nome em fonte 17px, peso 600
  - Quantidade em mono
  - **Valor unitário e total da linha** em mono, no mesmo padrão da View 2
- Rodapé: **total acumulado em tempo real** dos itens marcados (usuária vê quanto já está no carrinho conforme caminha)

### Trocar de mercado mid-trip

Toque no subline → reabre o bottom sheet → ao confirmar, valores recalculam, mas **marcações de checkbox são preservadas**.

---

## View 4 — Inventário (inventario)

> **Mudança v3:** linhas do inventário agora mostram o **valor unitário** do item (último preço observado nos cupons capturados, independente do mercado — é o "preço médio do que você costuma pagar").

### Estrutura

**Header:**
- Eyebrow `INVENTÁRIO · 19 ITENS`
- Título serif: "Sua despensa"

**Filtros** (chips horizontais com scroll):
- Todos · Hortifruti · Padaria · Frios · Açougue · Congelados · Mercearia · Bebidas · Higiene · Limpeza · Pet

**Lista (FlashList) — cada linha:**
```
┌────────────────────────────────────────────────────┐
│ Iogurte natural                          [- 4 +]   │
│ frios · vence em 2d        R$ 3,20/un  ·  R$ 12,80 │
└────────────────────────────────────────────────────┘
```
- Nome do item
- Categoria + perecibilidade (ou "vence em Nd" em `tokens.champagne` se ≤3d)
- **Valor unitário em mono** (último preço observado, qualquer mercado, com sufixo `/un` ou `/kg`)
- **Total em estoque** = quantidade × valor unitário
- Stepper +/− para ajustar quantidade
- Status "acabou" quando qtd ≤ 0 — linha fica esmaecida, valor total some

**Estado vazio (sem cupons capturados):**
- "Sem dados de preço — capture cupons para ver valores."
- Linha mostra apenas nome + qtd, sem coluna de valor

**Botão flutuante "Adicionar item"** (canto inferior, dashed champagne)

### Cálculo do valor unitário exibido

Para cada `pantry_item`:
- Buscar o último `precos_observados.preco` ligado ao mesmo `sku_id`
- Se não houver SKU vinculado, usar o último `cupom_itens.valor_unitario` cuja `descricao_original` casa com o nome do item
- Se nada disponível, exibir "—"

### Dados
- `trpc.despensa.estoque.useInfiniteQuery({ filtroCat?, cursor })` — agora retorna `precoUnitario` e `valorEstoque` por item

---

## View 5 — Painel de economia (economia)

> **Mudança v3 — esta view foi totalmente redesenhada.** Agora mostra **três pares de "feito vs poupado"** em vez de só os números poupados, com **cálculo real de combustível** baseado em parâmetros configurados pela usuária.

### Header
- Eyebrow `ECONOMIA · ABRIL · 2026`
- Título serif: "O que ficou em casa"
- Botão de engrenagem no canto superior direito → abre **modal de configuração** (ver abaixo)

### Três cards lado-a-lado (ou empilhados em telas estreitas)

Cada card é dividido em 2 colunas: **esquerda = realizado**, **direita = poupado**. Separador de linha vertical fina dourada no meio.

**Card 1 — Viagens**
| Esquerda | Direita |
|---|---|
| Eyebrow: "feitas" | Eyebrow: "evitadas" |
| Número grande em serif: `4` | Número grande em serif: `4` |
| Sub: "viagens ao mercado" | Sub: "graças à despensa" |

**Card 2 — Distância**
| Esquerda | Direita |
|---|---|
| Eyebrow: "percorrida" | Eyebrow: "poupada" |
| Número grande: `36 km` | Número grande: `36 km` |
| Sub: "9 km ida e volta × 4 viagens" | Sub: "sem viagens extras" |

**Card 3 — Combustível**
| Esquerda | Direita |
|---|---|
| Eyebrow: "consumido" | Eyebrow: "economizado" |
| Número grande: `3,0 L` | Número grande: `3,0 L` |
| Sub: `R$ 18,30 · gasto real` | Sub: `R$ 18,30 · poupados` |

> Os valores em reais aparecem se a usuária configurou o preço do combustível. Caso não, exibir só os litros.

### Bloco "Combustível em uso"
Faixa horizontal abaixo dos cards com:
- Badge `G` (gasolina) ou `A` (álcool) em circle dourado
- Label: "Gasolina · R$ 6,10/L · 12,0 km/L"
- Botão pequeno "Editar" → abre modal de configuração

### Histórico mensal (lista)
Últimos 6 meses, cada linha:
```
Março        ●●●  3 viagens         27 km
Fevereiro    ●●   2 viagens         18 km
Janeiro      ●    1 viagem           9 km
```

### Modal de configuração (Engrenagem)

Bottom sheet com formulário:

**Seção: Distância**
- Campo: "Distância ida e volta" — number input com sufixo `km`, step 0.5

**Seção: Combustível em uso**
- Toggle horizontal: `Gasolina | Álcool` (segmented)
- Se Gasolina:
  - Campo "Preço" — sufixo `R$/L`, step 0.01
  - Campo "Consumo" — sufixo `km/L`, step 0.1
- Se Álcool:
  - Campo "Preço" — sufixo `R$/L`, step 0.01
  - Campo "Consumo" — sufixo `km/L`, step 0.1
- (Mesmo se a usuária usa só um, mantém os dois conjuntos de campos para troca rápida)

**Seção: Baseline de viagens**
- Campo "Viagens/mês antes do app" — number input, default 8 (puxado de telemetria do primeiro mês)

**Persistência:** os valores são salvos por usuário em `economia_config` (tabela nova — ver `adr/0004`). No protótipo HTML estão em `localStorage`; no app real vão para Supabase com fallback offline em `AsyncStorage`.

### Cálculos (motor puro — `packages/despensa-core`)

```ts
// Inputs configurados:
//   baseline (viagens/mês de referência),
//   realizadas (viagens com cupom escaneado este mês),
//   distanciaIdaVolta (km),
//   combustivel ('gasolina' | 'alcool'),
//   precoGasolina, kmlGasolina,
//   precoAlcool, kmlAlcool
//
// Outputs derivados:
function calcEconomiaMensal(input): EconomiaMensal {
  const evitadas = Math.max(0, input.baseline - input.realizadas);
  const distFeita = input.realizadas * input.distanciaIdaVolta;
  const distPoupada = evitadas * input.distanciaIdaVolta;
  const kml = input.combustivel === 'alcool' ? input.kmlAlcool : input.kmlGasolina;
  const preco = input.combustivel === 'alcool' ? input.precoAlcool : input.precoGasolina;
  const litrosConsumidos = kml > 0 ? distFeita / kml : 0;
  const litrosEconomizados = kml > 0 ? distPoupada / kml : 0;
  const reaisGastos = litrosConsumidos * preco;
  const reaisEconomizados = litrosEconomizados * preco;
  return {
    viagens: { feitas: input.realizadas, evitadas },
    distancia: { percorridaKm: distFeita, poupadaKm: distPoupada },
    combustivel: {
      consumidoL: litrosConsumidos,
      economizadoL: litrosEconomizados,
      reaisGastos,
      reaisEconomizados,
      tipo: input.combustivel,
      precoPorLitro: preco,
      kml,
    },
  };
}
```

Esta função é alvo de TDD estrito. Cobertura mínima 95%. Testes obrigatórios:
- baseline = realizadas → tudo zero do lado "evitado/poupado"
- baseline = 0 → não pode dividir por zero
- kml = 0 → litros = 0 (não infinito)
- realizadas > baseline → evitadas = 0 (clamp)
- mudança de gasolina para álcool recalcula tudo

### Dados
- `trpc.despensa.economiaMensal.useQuery({ mes })` — retorna `EconomiaMensal` já calculado server-side
- `trpc.despensa.economiaConfig.useQuery()` / `salvarConfig.useMutation()`

---

## Integrações com outras abas

### Capturar → Despensa
Cupom processado → itens entram **automaticamente** em `pantry_items`, com:
- Categoria sugerida pela base de produtos
- Perecibilidade sugerida pela base
- Validade NÃO sugerida (cupom não tem)
- Quantidade conforme cupom
- **Valor unitário** registrado em `precos_observados` (alimenta o inventário e a lista)

**Banner pós-captura:** "12 itens adicionados à sua despensa" + botão "Revisar".

### Histórico → Despensa
Cada cupom tem ação "Ver no estoque" — abre Despensa com filtro nos itens daquele cupom.

### Preços → Despensa
A Despensa usa `precos_observados` (mesma tabela que alimenta a aba Preços) para: valor unitário no inventário, valor por linha na lista sugerida, comparação entre mercados no seletor.

### Insights → Despensa
Insights podem gerar cards específicos: "Você está comprando leite a cada 4 dias mas só consome a cada 6 — considere reduzir a quantidade."

---

## Estados da tela

| Estado | View Início | Tratamento |
|---|---|---|
| `vazio` | Estoque com 0 itens | "Capture seu primeiro cupom para começar" + CTA para Capturar |
| `aprendendo` | < 30 dias de dados | Banner: "A Despensa está aprendendo seu ritmo nos primeiros 30 dias." |
| `previsao_pronta` | ≥ 30 dias de dados | Cartão de próxima viagem aparece |
| `dispensa_em_dia` | Sem itens críticos | "Sua despensa está em dia. Próxima sugestão: ~7 dias." |
| `sem_precos` | Inventário com itens mas sem cupons | Inventário oculta colunas de valor; lista usa "—" |

---

## Edge cases

- Item escaneado via cupom já existe no estoque → soma quantidade.
- Item perecível com validade definida e em estoque < 30% da última compra → entra automaticamente na próxima lista.
- Usuária baixa estoque manualmente sem cupom → consumo computado mas com peso menor (confiança 0.7 em vez de 1.0).
- Mercado não cadastrado → bottom sheet permite cadastrar inline; estimativa por loja só com mercados conhecidos.
- Item da lista sem preço observado em nenhum mercado → exibir "—" e badge `sem dados`; total da lista exclui o item.
- Sem internet → últimas previsões e preços são cacheados; lista funciona offline; sync ao voltar.
- Usuária mudou de cidade / fez viagem → valores podem ficar fora da realidade local; banner sutil "Preços baseados em compras anteriores".

---

## Componentes novos a criar em `packages/ui`

- `<TripSuggestionCard />` — cartão hero da próxima viagem
- `<PantryItemRow withPrice />` — linha de item de estoque com valor unitário + total
- `<ShoppingListRow withPrice />` — linha da lista sugerida com valor unitário + total
- `<CategoryGroupedList />` — lista agrupada por categoria com sticky headers
- `<PerishableDot />` — ponto dourado de 5px
- `<MarketSelectorSheet />` — bottom sheet de seleção de mercado (NOVO v3)
- `<EconomyDualCard />` — card "feito vs poupado" usado nos 3 painéis (NOVO v3)
- `<EconomyConfigSheet />` — modal de configuração de combustível (NOVO v3)
- `<TripModeScreen />` — tela em modo viagem (alto contraste)
- `<SegmentedControl />` — controle de 2 segmentos (Reposição / Compra grande)
- `<CategoryFilterChips />` — chips horizontais de filtro

---

## Componentes a depreciar

- `<TabPlanejamento>` (de `tab-planejamento.jsx`) — substituído pela Despensa, mas a lógica de estimativa por loja vira parte da View 2 (Lista) com seleção explícita de mercado.
