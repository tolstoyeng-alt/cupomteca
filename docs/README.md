# Cupomteca v3 — Pacote de integração da Despensa Inteligente

Este pacote estende o handoff do Cupomteca para incluir a aba **Despensa Inteligente** (que substitui a antiga aba Planejar), Docker e três aprimoramentos de produto:

1. **Painel de economia com cálculo real de combustível** — três pares de "feito vs poupado" (viagens, distância, combustível) com configuração de preço e km/L para gasolina e álcool
2. **Valor unitário e total no inventário e na lista sugerida** — visibilidade financeira em todos os pontos
3. **Seleção de mercado no fluxo do carrinho** — bottom sheet com mercados do histórico, recálculo de preços, comparação entre lojas

---

## O que mudou em relação à v2

| Arquivo | Status | Por quê |
|---|---|---|
| `CLAUDE.md` | **Substituir** | Aponta para `tab-despensa.jsx` como referência visual primária da Despensa |
| `TASKS.md` | **Substituir** | T065/T067/T068/T069/T070 atualizadas; nova T073 (calcEconomiaMensal); T060 ganha tipos novos |
| `screens/despensa.md` | **Substituir** | Especifica valores na lista/inventário, seletor de mercado, painel de economia redesenhado |
| `adr/0004-schema-despensa.md` | **Substituir** | Nova tabela `economia_config`; trip ganha colunas de combustível |
| `docs/PRD-despensa-inteligente.md` | **Substituir** | RF-15 redesenhado; novos RF-23 (valor unitário) e RF-24 (seleção de mercado) |
| `docker-compose.yml` | Inalterado | — |
| `docs/dev-setup.md` | Inalterado | — |

---

## Os três aprimoramentos em detalhe

### 1. Painel de economia com cálculo real de combustível

**Antes (v2):** painel mostrava só "viagens evitadas, km poupados, litros economizados" — números calculados internamente sem participação da usuária.

**Agora (v3):** três cards lado-a-lado, cada um com **dois lados** (realizado vs poupado):

```
┌────────────────────┬────────────────────┐
│ feitas             │ evitadas           │
│   4                │   4                │
│ viagens ao mercado │ graças à despensa  │
└────────────────────┴────────────────────┘

┌────────────────────┬────────────────────┐
│ percorrida         │ poupada            │
│  36 km             │  36 km             │
│ 9 km × 4 viagens   │ sem viagens extras │
└────────────────────┴────────────────────┘

┌────────────────────┬────────────────────┐
│ consumido          │ economizado        │
│  3,0 L             │  3,0 L             │
│ R$ 18,30 gasto     │ R$ 18,30 poupados  │
└────────────────────┴────────────────────┘
```

A usuária configura, num modal acessado pela engrenagem:
- Distância ida e volta da casa ao mercado (km)
- Combustível em uso (Gasolina / Álcool)
- Para Gasolina: preço (R$/L) e consumo (km/L)
- Para Álcool: preço (R$/L) e consumo (km/L)
- Baseline de viagens/mês antes do app

Os cálculos vivem em `packages/despensa-core/economia.ts` (TDD estrito, função `calcEconomiaMensal`). Nova tabela `economia_config` (1:1 com user) guarda os parâmetros.

### 2. Valor unitário e total

**Inventário:** cada linha agora mostra o último preço observado para aquele item (qualquer mercado) e o valor total em estoque (qtd × preço unitário).

**Lista sugerida:** cada linha mostra o preço unitário **no mercado selecionado** e o total da linha. Rodapé mostra o total geral da lista.

**Modo viagem:** mesmos valores, mais um total acumulado em tempo real à medida que itens são marcados — a usuária vê quanto já está no carrinho.

Quando não há preço observado (item novo, ou mercado sem registro daquele item), exibe "—" e o total da lista exclui o item.

### 3. Seleção de mercado no fluxo do carrinho

**Antes (v2):** ao tocar no carrinho na lista sugerida, ia direto pro modo viagem com preços "médios".

**Agora (v3):** ao tocar no carrinho, abre um bottom sheet **"Qual mercado?"** com:
- Mercados extraídos automaticamente do histórico de cupons do usuário (Assaí, Carrefour, Pão de Açúcar, etc.)
- Distância de cada um (se cadastrada em `mercados_favoritos`)
- Total estimado da lista em cada mercado
- Badge "Mais barato pra esta lista" no menor total
- Opção "Outro" para cadastrar mercado novo inline

Após selecionar, os preços de toda a lista (e do modo viagem subsequente) recalculam para aquele mercado. A escolha persiste em AsyncStorage para a próxima sessão.

A usuária pode trocar de mercado mid-trip — checkboxes são preservados, valores recalculam.

---

## Como aplicar este pacote

### Passo 1 — Backup do handoff atual
Copie a pasta `handoff/` atual para `handoff-v2-backup/`.

### Passo 2 — Substituir os arquivos atualizados
Sobrescreva os 5 arquivos listados na tabela acima com os deste pacote.

### Passo 3 — Quando criar o repositório real

1. `git init cupomteca && cd cupomteca`
2. Copie `CLAUDE.md` para a raiz
3. Crie `docs/` e copie:
   - `TASKS.md` → `docs/TASKS.md`
   - `screens/*.md` → `docs/screens/`
   - `adr/*.md` → `docs/adr/`
   - `PRD-despensa-inteligente.md` → `docs/PRD-despensa-inteligente.md`
   - `dev-setup.md` → `docs/dev-setup.md`
4. Copie `docker-compose.yml` para a raiz
5. Crie `design-ref/` e copie **todos os arquivos do protótipo** (incluindo o novo `tab-despensa.jsx` ~46KB) para lá
6. Abra o Claude Code na raiz e diga: **"Leia CLAUDE.md e docs/TASKS.md. Vamos começar pela tarefa T000."**

---

## Sequência recomendada de execução

```
T000 (Docker)
  ↓
T001 → T002 → T003 → T004     [Fase 0 — Fundações]
  ↓
T010 → T011 → T012 → T013 → T014   [Fase 1 — MVP Captura]
  ↓
T060 → T061 → T062 → T063 → T064 → T073   [Fase 1.5 — Motor da Despensa, TDD estrito]
  ↓
T065 → T066 → T067 → T068 → T069 → T070 → T071 → T072   [Fase 1.5 — UI da Despensa]
  ↓
[ MVP ENTREGUE — beta na mão da esposa ]
  ↓
T020+ → T040+ → T050+    [Fases 2, 4, 5 — pós-MVP]
```

**Estimativa total até MVP:** ~10–11 semanas

---

## Princípios para conduzir o Claude Code

1. **Leia `CLAUDE.md` primeiro** — o Claude Code já faz isso automaticamente, mas você confirme.
2. **Uma tarefa por sessão.** Não pule etapas, não tente várias ao mesmo tempo.
3. **TDD onde marcado.** Vermelho → Verde → Refatorar. Commit em cada etapa.
4. **Não conserte código manualmente quando o Claude errar.** Explique o erro em palavras e deixe ele corrigir.
5. **`pnpm check && pnpm test`** antes de aceitar uma tarefa como concluída.
6. **Commit conventional** ao fim de cada bloco lógico.
7. **Atualize `CLAUDE.md`** se mudou alguma decisão estrutural.
