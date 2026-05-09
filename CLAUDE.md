# Cupomteca — Guia para Claude Code

Este arquivo é carregado automaticamente em todas as conversas do Claude Code neste repositório. Mantenha-o curto, factual e sempre atualizado.

---

## O que é o Cupomteca

App mobile que transforma cupons fiscais (NFC-e) em inteligência financeira e doméstica: captura via QR code, organiza o histórico, compara preços entre mercados, **gerencia a despensa** e **planeja as próximas compras de forma a reduzir viagens ao mercado, desperdício de perecíveis e gasto com combustível**.

**Público:** consumidor final brasileiro que quer economizar em compras recorrentes (mercado, farmácia, hortifruti) e otimizar o abastecimento doméstico.

**Estado atual:** protótipo HTML de alta fidelidade em `/design-ref/` — é a fonte de verdade visual e de interação para todas as 6 abas, **incluindo a Despensa** (arquivo `tab-despensa.jsx`, ~46KB, 818 linhas).

---

## As 6 abas do app

| Aba | Propósito | Referência visual |
|---|---|---|
| Capturar | Scan de QR code de NFC-e | `design-ref/tab-capturar.jsx` |
| Dashboard | Visão executiva de gastos | `design-ref/tab-dashboard.jsx` |
| Histórico | Lista cronológica de cupons | `design-ref/tab-historico.jsx` |
| Preços | Comparação entre lojas | `design-ref/tab-precos.jsx` |
| **Despensa** | **Inventário + lista inteligente + previsão de viagens + economia de combustível** | **`design-ref/tab-despensa.jsx`** |
| Insights | Cards gerados por IA | `design-ref/tab-insights.jsx` |

**Importante:** a aba Planejar do protótipo HTML foi **descontinuada e substituída pela Despensa**. O arquivo `tab-planejamento.jsx` permanece em `design-ref/` apenas como histórico (NÃO portar). A funcionalidade de "estimativa por loja" do Planejar foi absorvida pela Despensa via seleção explícita de mercado no fluxo do carrinho.

---

## Stack oficial

| Camada | Tecnologia | Notas |
|---|---|---|
| Mobile | Expo SDK 52 + React Native | iOS + Android, um codebase |
| Navegação | Expo Router (file-based) | — |
| UI | Componentes próprios em `packages/ui` | Baseados nos tokens do protótipo |
| Estado | Zustand + TanStack Query | Zustand para UI, Query para server state |
| Backend | Hono + tRPC | Deploy em Cloudflare Workers |
| DB | Postgres via Supabase | Row-Level Security obrigatório; Supabase Cloud (sa-east-1) desde o MVP |
| Auth | Supabase Auth | Google + Apple + magic link; auth.uid() nativo no RLS, sem mapeamento externo |
| Storage | Supabase Storage | Fotos dos cupons |
| Monorepo | Turborepo + pnpm | — |
| Linting | Biome | Substitui ESLint + Prettier |
| Testes | Vitest (lib) + Detox (E2E mobile) | — |
| **Ambiente dev** | **Docker Compose** | **Isolamento — ver `docker-compose.yml`** |

**Não trocar a stack sem discussão explícita.**

---

## Estrutura do monorepo

```
cupomteca/
├── apps/
│   ├── mobile/          # Expo app (iOS + Android)
│   └── web/             # Next.js landing + dashboard web (fase 2)
├── packages/
│   ├── ui/              # Componentes React Native compartilhados
│   ├── tokens/          # Design tokens (cores, tipo, espaçamento)
│   ├── types/           # TS types + schemas Zod compartilhados
│   ├── api-client/      # Cliente tRPC tipado
│   └── despensa-core/   # Motor puro: previsão, classificação, sugestão de viagem, economia
├── services/
│   ├── api/             # Hono + tRPC (Cloudflare Workers)
│   ├── nfce-parser/     # Scraper SEFAZ por estado
│   └── worker/          # Jobs async (OCR fallback, normalização SKU, previsão diária)
├── design-ref/          # Protótipo HTML — fonte de verdade visual (read-only)
├── docs/                # Specs de tela, arquitetura, ADRs, PRDs
└── docker-compose.yml   # Ambiente local isolado
```

---

## Convenções

### Código
- **TypeScript strict** sempre. `any` só com comentário justificando.
- **Zod para todos os schemas de entrada/saída de API e de parsers.**
- Componentes em PascalCase, hooks em camelCase com prefixo `use`.
- Arquivos de componente: `ComponentName.tsx` (não `index.tsx`).
- Um componente por arquivo.

### UI
- **Nunca inventar cores.** Sempre importar de `@cupomteca/tokens`.
- Tipografia: `display` (Space Grotesk) para números e títulos, `body` (Inter) para texto, `mono` (JetBrains Mono) para valores tabulares (preços, quantidades), `serif` (Cormorant Garamond) para títulos itálicos de seção.
- Paleta padrão: **Obsidian** (preto premium). Ver `packages/tokens/src/palette.ts`.
- Acento padrão: **Champagne** (`oklch(0.84 0.07 85)`). Usuário pode trocar em Configurações.

### Despensa — convenções específicas
- A aba é a **principal interação não-cupom** do app: deve abrir rápido (< 800ms cold start) e mostrar a recomendação de viagem em destaque.
- **Sempre separar** perecíveis e não-perecíveis na UI — é a regra fundamental do produto.
- Ponto dourado de 5px (`tokens.champagne`) ao lado de itens perecíveis.
- Inventário usa FlashList (pode ter centenas de itens).
- O motor (`packages/despensa-core`) é **puro TypeScript, zero side effects, 100% coberto por testes**. Nada de chamadas a banco dentro dele.
- **Valores monetários sempre em mono** (`JetBrains Mono`), com tabular figures.
- **Seleção de mercado é estado da aba**, persistido em AsyncStorage chave `cupomteca:despensa:mercadoId`.

### Dados fiscais e de despensa (LGPD — crítico)
- **Nunca logar** CPF, CNPJ completo, valores ou nomes de itens em console/Sentry.
- Logs devem mascarar: `CPF ***.***.***-12`, `R$ ***,**`.
- Dados fiscais ficam em tabelas com RLS: usuário só vê os próprios.
- **Dados da despensa também são pessoais** (revelam hábitos de consumo, dieta, ausências) — mesmo tratamento de RLS e máscara em logs.
- Criptografar QR code original em repouso (pgcrypto).

### Commits
- Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`.
- Escopo: `feat(mobile): ...`, `fix(parser-mg): ...`, `feat(despensa): ...`, `feat(despensa-core): ...`.
- 1 feature isolada por commit. Peça pro Claude Code commitar após cada bloco.

---

## Comandos úteis

```bash
# Setup (primeira vez)
docker compose up -d            # sobe Postgres local + serviços auxiliares
pnpm install
pnpm run db:migrate
pnpm run db:seed

# Dev
pnpm dev                        # roda tudo em paralelo (turbo)
pnpm --filter mobile dev        # só o Expo
pnpm --filter api dev           # só a API
pnpm --filter despensa-core test --watch  # TDD do motor

# Build mobile
pnpm --filter mobile exec eas build --profile preview --platform ios

# Testes
pnpm test                       # todos os packages
pnpm --filter nfce-parser test  # só o parser
pnpm --filter despensa-core test --coverage  # exigir > 90% no motor

# Lint / format
pnpm check                      # biome check --write
```

---

## Guardrails para o Claude Code

1. **Não altere a stack** (Expo, Hono, Supabase, Supabase Auth) sem discutir primeiro.
2. **Não toque em `design-ref/`.** É read-only — referência visual das 6 abas.
3. **Sempre leia a spec da tela** em `docs/screens/<tela>.md` antes de implementar. Para a Despensa, ler também `docs/PRD-despensa-inteligente.md`.
4. **Parsers de NFC-e precisam de teste antes da implementação** (TDD). O parser do MVP é **MG (Minas Gerais)** — `parseMG` em `services/nfce-parser/`. Fixtures em `fixtures/mg/*.html`. Adicione 3+ páginas reais de NFC-e mineira antes de implementar.
5. **O motor da Despensa (`packages/despensa-core`) é TDD estrito.** Teste antes da função, sempre. Nunca implementar uma função do motor sem teste falhando primeiro.
6. **Nunca commite secrets.** Use `.env.local` (gitignored) e referenciar vars via `env.ts` tipado com Zod.
7. **Ao portar uma tela do protótipo:** abra o JSX em `design-ref/`, tire screenshot, compare lado a lado. Diferença > 5% em espaçamento/cor = bug.
8. **Performance:** listas com > 20 itens = FlashList (não FlatList).
9. **Acessibilidade:** todo botão precisa de `accessibilityLabel` em pt-BR.
10. **Quando errar, não corrija na mão.** Explique o erro em palavras para que o próprio Claude Code aprenda e corrija. (Regra Akita.)

---

## Workflow recomendado

Quando o usuário pedir uma feature:

1. **Pergunte qual tela ou serviço** — não assuma.
2. **Leia `docs/screens/<tela>.md`** e o JSX correspondente em `design-ref/`.
3. **Proponha plano antes de codar** (planning mode) se a feature > 1h de trabalho.
4. **Escreva testes primeiro** para parsers, lógica de negócio e tudo do motor `despensa-core`.
5. **Implemente em commits pequenos** — 1 commit por sub-feature.
6. **Rode `pnpm check` e `pnpm test`** antes de considerar pronto.
7. **Atualize `docs/`** se mudou arquitetura ou contrato de API.

---

## Links rápidos

- Protótipo (entry point): `design-ref/Analista de Cupons Fiscais.html`
- Aba Despensa (referência primária): `design-ref/tab-despensa.jsx`
- Specs de tela: `docs/screens/`
- PRD da Despensa: `docs/PRD-despensa-inteligente.md`
- Tokens: `packages/tokens/src/index.ts`
- Plano de tarefas: `docs/TASKS.md`
- ADRs (decisões arquiteturais): `docs/adr/`
