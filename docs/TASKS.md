# Cupomteca — Plano de Tarefas (v3)

Cada tarefa abaixo é formatada para você copiar e colar direto no Claude Code. As tarefas estão em ordem de dependência — não pule.

**Convenção:** `Tnnn` = ID da tarefa. Marque como concluída no final de cada sessão.

**Mudanças desta versão (v3) em relação à v2:**
- T060 (contratos do motor): tipos `MercadoOption`, `EconomiaConfig`, `EconomiaMensal`, `ListaItemComPreco` adicionados
- T065 (routers tRPC): `listaSugerida` aceita `mercadoId`; novas rotas `mercadosDisponiveis`, `economiaConfig.get/salvar`
- T067 (View Lista): linhas exibem valor unitário e total; rodapé com total geral; ícone de carrinho abre seletor de mercado
- T068 (Modo viagem): seletor de mercado obrigatório; preços recalculados conforme mercado; total acumulado em tempo real
- T069 (View Estoque): linhas exibem valor unitário e total em estoque
- T070 (View Economia): redesenhada com 3 cards "feito vs poupado" e modal de configuração de combustível
- Nova T073 (motor): função `calcEconomiaMensal` em TDD estrito

---

## Fase −1 — Setup do ambiente isolado

### T000 · Containerização do ambiente de desenvolvimento

```
Crie um docker-compose.yml na raiz do projeto que sobe em containers isolados:

1. postgres:16 — banco local com volume persistente
2. supabase/cli — para rodar migrations contra o postgres local
3. um container "dev" baseado em node:20-alpine com pnpm pré-instalado, montando o repositório como volume

O objetivo é que `docker compose up -d` deixe tudo rodando e que `docker compose exec dev bash` me dê um shell pronto pra rodar pnpm install / pnpm dev sem instalar nada na minha máquina.

Adicione um Makefile com atalhos:
- make up      → docker compose up -d
- make shell   → docker compose exec dev bash
- make db      → docker compose exec postgres psql -U postgres
- make logs    → docker compose logs -f
- make reset   → docker compose down -v && make up

Documente em docs/dev-setup.md o passo a passo para um dev novo subir o ambiente do zero em < 5 minutos.

Valide: docker compose up -d sem erros, make shell entra no container, postgres responde a psql.
```

---

## Fase 0 — Fundações

### T001 · Criar monorepo Turborepo

```
Crie um monorepo Turborepo com pnpm workspaces.

Estrutura:
- apps/mobile (Expo SDK 52 + Expo Router + TypeScript strict)
- packages/tokens (design tokens, puro TS)
- packages/types (types + schemas Zod compartilhados)
- packages/ui (componentes React Native compartilhados)
- packages/despensa-core (motor puro: previsão, classificação, economia — TDD estrito)
- services/api (Hono + tRPC, target Cloudflare Workers)

Configure:
- Biome como linter/formatter (substitui ESLint + Prettier)
- TypeScript strict em todos os packages
- .gitignore, .env.example, pnpm-workspace.yaml, turbo.json
- Scripts raiz: dev, build, check, test
- Husky + lint-staged: pre-commit roda biome + vitest --run nos packages alterados

Copie handoff/packages/tokens/index.ts para packages/tokens/src/index.ts.
NÃO rode `expo init` — crie o app Expo manualmente com as versões exatas do SDK 52.

Valide: `pnpm install && pnpm check && pnpm test` deve passar (zero testes ainda, mas o framework precisa rodar).
```

### T002 · Configurar Supabase + schema inicial

```
Configure Supabase (local via CLI rodando no container do T000 + projeto cloud).

Crie migrations SQL em services/api/migrations/:
- 0001_extensoes_e_users.sql (uuid-ossp, pgcrypto, pg_trgm + tabela users)
- 0002_lojas_e_produtos.sql (lojas, produtos_sku, produto_aliases)
- 0003_cupons.sql (cupons, cupom_itens, precos_observados)
- 0004_despensa.sql (categorias_despensa com seed, pantry_items, consumption_events, mercados_favoritos, economia_config, trips)
- 0005_rls_policies.sql (RLS em todas, policies user_id = auth.uid())
- 0006_triggers.sql (set_updated_at, deactivate_when_empty, create_economia_config_for_new_user)

Use docs/adr/0003-schema-postgres.md (cupons) e docs/adr/0004-schema-despensa.md (despensa) como fonte de verdade.

Adicione seed de desenvolvimento:
- 1 usuário de teste
- 3 cupons fictícios em mercados diferentes (SP) — Assaí, Carrefour, Pão de Açúcar
- 19 itens em pantry_items para o usuário de teste (mix de perecíveis e não-perecíveis, espelhando INVENTARIO_INICIAL do design-ref/tab-despensa.jsx)
- 3 mercados em mercados_favoritos (com distância configurada)
- 1 economia_config default
- 30 dias de consumption_events sintéticos (para o motor ter o que prever)

Scripts: `pnpm db:migrate` roda migrations; `pnpm db:seed` roda seeds; `pnpm db:reset` recria do zero.
```

### T003 · Autenticação com Supabase Auth

```
Integre Supabase Auth no app Expo.

STACK DE BIBLIOTECAS (oficial Supabase para Expo):
- @supabase/supabase-js    — cliente principal
- expo-secure-store        — persistência de sessão
- expo-auth-session        — fluxo OAuth (Google / Apple)
- expo-crypto              — geração de code verifier PKCE

Implementar auth.storage customizado usando SecureStore (pattern do quickstart
oficial do Supabase para React Native).

O QUE IMPLEMENTAR:

1. Migration 0007_supabase_auth_sync.sql (ver arquivo em services/api/migrations/).
   Rodar ANTES de qualquer cadastro: cria trigger on_auth_user_created e remove
   a coluna clerk_id que não existe mais.

2. Tela de login em app/(auth)/login.tsx com 3 botões:
   - "Entrar com Google"  (expo-auth-session + OAuth do Supabase)
   - "Entrar com Apple"   (expo-auth-session + OAuth do Supabase)
   - "Entrar com email"   (magic link via supabase.auth.signInWithOtp)
   Seguir a paleta Obsidian do protótipo.

3. Proteção de rotas: hook useSession local que envolve
   supabase.auth.onAuthStateChange; redirecionar para /login se session === null.

4. Configurar deep linking em app.json:
   { "expo": { "scheme": "cupomteca" } }
   Callback URL gerada: cupomteca://auth/callback

PASSOS MANUAIS (usuário executa — Claude guia mas não tem acesso):
Consultar docs/auth-setup.md para a sequência completa. Resumo:
  a) Supabase Dashboard → Auth → URL Configuration → Redirect URLs:
     adicionar cupomteca://auth/callback
  b) Google Cloud Console → OAuth 2.0 → Authorized redirect URIs:
     adicionar https://<project>.supabase.co/auth/v1/callback
  c) Apple Developer → Sign in with Apple → Service ID:
     mesmo redirect URI do Supabase acima

Criar docs/auth-setup.md documentando cada passo com indicação de onde clicar
em cada console (Google, Apple, Supabase Dashboard).

IMPORTANTE: o trigger create_economia_config_for_new_user em 0006_triggers.sql
dispara sobre public.users — continua funcionando sem nenhuma alteração, pois
o trigger on_auth_user_created de 0007 garante que a linha em public.users
seja criada antes.

VALIDAÇÃO:
- expo start → login com Google → redireciona para cupomteca://auth/callback
- Sessão persistida em SecureStore (sobrevive a kill do app)
- Rota protegida abre sem redirecionar quando autenticado
- Rota protegida redireciona para /login quando sessão é null
```

### T004 · API base com tRPC

```
Em services/api:
- Hono como server (target workers via wrangler)
- tRPC v11 integrado (trpcServer.fetchRequestHandler)
- Router raiz com sub-routers vazios: auth, cupons, produtos, listas, despensa, insights
- Context: extrai userId do token Clerk
- Procedure helpers: publicProcedure, protectedProcedure
- Zod para todos os inputs

Em packages/api-client:
- Cliente tRPC tipado com superjson
- React Query providers + hooks wrappers

Integre no mobile: envolva app com providers em app/_layout.tsx.

Teste: endpoint `health.ping` retorna { ok: true, userId } para usuário autenticado.
```

---

## Fase 1 — MVP Captura

### T010 · Parser NFC-e de Minas Gerais (TDD)

```
Em services/nfce-parser/:

ESCREVA TESTES PRIMEIRO com 3 páginas reais de NFC-e de MG salvas em fixtures/mg/*.html
(peça ao usuário para fornecer; use as que ele te passar — a usuária real mora em Uberlândia/MG).

Esperado do parser `parseMG(url: string): Promise<CupomFiscal>`:
{
  chave: string,             // 44 dígitos (cUF=31 para MG)
  emissao: Date,
  loja: { cnpj, nomeFantasia, razaoSocial, endereco },
  itens: [{ codigo, descricao, quantidade, unidade, valorUnitario, valorTotal }],
  valorTotal: number,
  formaPagamento: string,
}

Implementação:
- fetch da URL do QR (portal da SEFAZ-MG: nfce.fazenda.mg.gov.br)
- parse HTML com cheerio
- extrair dados via seletores estáveis (testar com as 3 fixtures)
- schema de saída validado com Zod

NÃO confie em XPath instável. Prefira data-attributes e classes estruturais.
Adicione retry com backoff exponencial (SEFAZ cai frequentemente).

Cobertura mínima: 90%.
```

### T011 · Tela Capturar (QR scanner)

```
Porte a tela Capturar do protótipo (design-ref/tab-capturar.jsx) para apps/mobile/app/(tabs)/capturar.tsx.

Use:
- expo-camera para o scanner de QR (CameraView com barcodeScannerSettings)
- Haptics no momento do scan bem-sucedido
- Animação do viewfinder como no protótipo
- Permissões: solicitar ao montar, fallback explicativo se negado
- Botão de upload de imagem com expo-image-picker (fallback OCR — por enquanto apenas mostra "em breve")

Após scan:
1. Validar URL localmente com regex (formato NFC-e)
2. Chamar mutation `cupons.capturar({ url })` — retorna cupomId
3. Navegar para app/cupom/[id].tsx com estado "processando"

A API deve enfileirar job de parse async. Por enquanto, processa síncrono mesmo.
```

### T012 · Endpoint cupons.capturar + persistência + integração com Despensa

```
Em services/api/src/routers/cupons.ts:

procedure capturar(input: { url: string }):
- Detecta estado da URL — função detectEstado(url): 'MG' | UnsupportedState
  - MG (portal nfce.fazenda.mg.gov.br): suportado no MVP
  - Outros estados: retorna erro amigável "Cupom de [estado] ainda não suportado. Em breve!"
- Chama parser correspondente (por enquanto só MG → parseMG)
- Insere cupom + itens no Postgres (transação)
- Cria registros em precos_observados para cada item (alimentando inventário/lista da Despensa)
- IMPORTANTE — INTEGRAÇÃO COM DESPENSA:
  Para cada item do cupom, chama serviço `despensa.aplicarEntradaDeCupom(userId, cupomItemId)`:
    - Tenta match com pantry_item ativo do usuário (mesmo SKU ou nome similar)
    - Se existe: soma quantidade e cria consumption_event tipo 'entrada'
    - Se não existe: cria pantry_item novo com categoria/perecibilidade da base de produtos
  Se a loja do cupom não existe em mercados_favoritos do usuário, criar registro com prioridade=null e ativo=true (mercado implícito).
  Nunca falhar a captura por causa da Despensa — se erro, log e segue.
- Retorna { id, status: 'processado', itensAdicionadosNaDespensa: number }

procedure listar, porId, deletar — como antes.

A resposta da capturar é usada pelo mobile para mostrar banner "12 itens adicionados à sua despensa".
```

### T013 · Tela Histórico

```
Porte TabHistorico do protótipo (design-ref/tab-historico.jsx) para apps/mobile/app/(tabs)/historico.tsx.

Use:
- FlashList para a lista de cupons
- useInfiniteQuery do TanStack Query + cupons.listar
- Pull to refresh
- Skeleton loaders durante primeira carga
- Empty state com CTA "Capturar primeiro cupom"
- Agrupar por mês (sticky headers)

Cada item navega para app/cupom/[id].tsx.
Swipe-to-delete com confirmação.

No detalhe do cupom, adicionar botão "Ver no estoque" que navega para Despensa filtrada nos itens daquele cupom.
```

### T014 · Tela Dashboard básico

```
Porte TabDashboard (design-ref/tab-dashboard.jsx) para apps/mobile/app/(tabs)/dashboard.tsx.

Métricas (calculadas no backend via procedure dashboard.resumo):
- Gasto do mês atual + delta % vs mês anterior
- Distribuição por categoria (mercado / farmácia / outros)
- Top 5 lojas por gasto
- Gráfico de linha dos últimos 6 meses

Gráficos: victory-native ou react-native-svg-charts.
NUNCA renderize gráficos no cliente fazendo agregação — sempre pré-agregar no backend.

Cache: 5min via TanStack Query.
```

---

## Fase 1.5 — Despensa Inteligente *(entra no MVP)*

> **Pré-requisito:** Fases 0+1 concluídas. Antes de começar esta fase, o app já deve capturar cupons e popular `pantry_items` automaticamente.
>
> **Estratégia geral:** TDD estrito no `packages/despensa-core` (motor puro), depois integração via tRPC, depois UI. Não inverter a ordem.
>
> **Referência visual primária:** `design-ref/tab-despensa.jsx` — protótipo React de alta fidelidade (~46KB). Usar como fonte de verdade para componentes, espaçamentos, microinterações.

### T060 · Motor da Despensa — esqueleto e contratos (TDD)

```
Em packages/despensa-core/src/:

PRIMEIRO escreva os arquivos de tipos e contratos (sem implementação):

// types.ts
export type Perecibilidade = 'curta' | 'media' | 'nao';
export type TipoViagem = 'reposicao' | 'grande' | 'emergencial';
export type CombustivelTipo = 'gasolina' | 'alcool';

export interface PantryItem {
  id: string;
  nome: string;
  categoriaId: string;
  perecibilidade: Perecibilidade;
  quantidade: number;
  unidade: string;
  validade?: Date;
  ativo: boolean;
  precoUnitarioUltimo?: number;       // último preço observado, qualquer mercado
}

export interface ConsumptionEvent {
  pantryItemId: string;
  tipo: 'entrada' | 'saida' | 'vencimento' | 'ajuste';
  quantidade: number;
  dataEvento: Date;
  confianca: number;
}

export interface MercadoOption {
  id: string;
  nome: string;
  distanciaKm?: number;
  totalListaEstimado?: number;        // calculado para a lista corrente
}

export interface ListaItemComPreco {
  pantryItemId: string;
  nome: string;
  categoriaId: string;
  perecibilidade: Perecibilidade;
  quantidadeSugerida: number;
  unidade: string;
  precoUnitario: number | null;       // null = sem preço observado para o mercado
  precoTotal: number | null;
  razao: string;
}

export interface TripSuggestion {
  tipo: TipoViagem;
  dataSugerida: Date;
  itens: ListaItemComPreco[];
  motivo: string;
}

export interface EconomiaConfig {
  baselineViagensMes: number;
  distanciaIdaVoltaKm: number;
  combustivelEmUso: CombustivelTipo;
  precoGasolina: number;
  kmlGasolina: number;
  precoAlcool: number;
  kmlAlcool: number;
}

export interface EconomiaMensal {
  viagens: { feitas: number; evitadas: number };
  distancia: { percorridaKm: number; poupadaKm: number };
  combustivel: {
    consumidoL: number;
    economizadoL: number;
    reaisGastos: number;
    reaisEconomizados: number;
    tipo: CombustivelTipo;
    precoPorLitro: number;
    kml: number;
  };
}

// contracts.ts (assinaturas + JSDoc, sem corpo)
export function calculateConsumptionVelocity(
  item: PantryItem,
  events: ConsumptionEvent[]
): { unidadesPorDia: number; confianca: number };

export function predictDepletionDate(
  item: PantryItem,
  velocity: number,
  today: Date
): Date | null;

export function recommendNextTrip(
  inventory: PantryItem[],
  events: ConsumptionEvent[],
  lastTripDate: Date | null,
  today: Date,
  config: { janelaMinReposicao: number; janelaMinGrande: number }
): Omit<TripSuggestion, 'itens'> | null;

export function buildShoppingList(
  inventory: PantryItem[],
  events: ConsumptionEvent[],
  tipo: TipoViagem,
  today: Date,
  precoLookup: (pantryItemId: string) => number | null
): ListaItemComPreco[];

export function classifyByMarketRoute(
  list: ListaItemComPreco[],
  ordemCategorias: string[]
): ListaItemComPreco[];

export function calcEconomiaMensal(
  realizadas: number,
  config: EconomiaConfig
): EconomiaMensal;

NÃO implemente nada. Só os tipos e assinaturas.

Valide: tsc --noEmit passa.
```

### T061 · calculateConsumptionVelocity (TDD vermelho-verde-refatorar)

```
TDD estrito. Não implementar a função sem teste falhando primeiro.

PASSO 1 (vermelho):
Em packages/despensa-core/src/__tests__/velocity.test.ts, escreva testes Vitest cobrindo:
- Item com 0 eventos retorna { unidadesPorDia: 0, confianca: 0 }
- Item com 1 evento de saída retorna confiança baixa (< 0.5)
- Item com 5+ eventos de saída em padrão regular: confiança alta (> 0.8)
- Eventos com confianca individual baixa diluem o resultado
- Apenas eventos dos últimos 90 dias são considerados
- Cálculo correto: 1kg consumido em 10 dias = 0.1 kg/dia

Rode `pnpm test`. Os testes DEVEM falhar (função ainda não existe).
COMMIT: "test(despensa-core): T061 testes de calculateConsumptionVelocity"

PASSO 2 (verde):
Implemente calculateConsumptionVelocity em packages/despensa-core/src/velocity.ts até TODOS os testes passarem. NÃO modifique os testes.

Rode `pnpm test`. Todos verdes.
COMMIT: "feat(despensa-core): T061 calculateConsumptionVelocity"

PASSO 3 (refatorar):
Revise velocity.ts: nomes claros, sem duplicação, performance ok. Mantenha 100% verde.
COMMIT: "refactor(despensa-core): T061 limpeza de velocity"
```

### T062 · predictDepletionDate (TDD)

```
Mesmo ciclo TDD do T061.

Testes a cobrir:
- Velocity = 0 retorna null (não há como prever)
- Quantidade atual = 0 retorna hoje
- 5 unidades, velocity 1/dia, today = 1/maio → retorna 6/maio
- Resultado nunca pode ser data passada
- Confiança < 0.3 também retorna null (não confiável)

Implementar em packages/despensa-core/src/depletion.ts.
```

### T063 · recommendNextTrip (TDD — função mais complexa do motor)

```
Mesmo ciclo TDD. Esta é a função coração do produto. Capriche nos testes.

Cenários a cobrir (mínimo 12 testes):

REPOSIÇÃO:
- 3+ perecíveis com previsão de esgotamento ≤ 5 dias e última viagem ≥ 4 dias atrás → sugere reposição
- Mesma situação mas última viagem há 2 dias → não sugere (janela mínima)
- Item com validade próxima entra na lista mesmo se ainda tem estoque

COMPRA GRANDE:
- ≥ 5 não-perecíveis com previsão ≤ 10 dias e última viagem ≥ 14 dias → sugere compra grande
- Mistura de perecíveis e não-perecíveis com janela compatível → prefere compra grande sobre reposição

EMERGENCIAL:
- 1 item crítico (sem estoque hoje) → marca como elegível para emergencial mas não força (é manual)

NEGATIVOS:
- Inventário vazio → null
- Inventário cheio sem itens próximos do fim → null
- Já houve viagem hoje → null

CONFIGURAÇÃO:
- janelaMinReposicao=2 muda comportamento dos testes acima

Esta função compõe predictDepletionDate e calculateConsumptionVelocity.
Implementar em packages/despensa-core/src/trip-engine.ts.
Cobertura mínima: 95%.
```

### T064 · buildShoppingList + classifyByMarketRoute (TDD)

```
Mesmo ciclo TDD. Estas duas funções juntas geram a lista final exibida ao usuário.

buildShoppingList:
- Recebe inventário, eventos, tipo de viagem e UMA FUNÇÃO precoLookup (recebe pantryItemId, retorna preço para o mercado selecionado ou null)
- Para 'reposicao': inclui só perecíveis e itens críticos
- Para 'grande': inclui não-perecíveis + perecíveis de longa duração
- Para 'emergencial': inclui só itens com previsão ≤ 1 dia
- Quantidade sugerida = consumo previsto até a próxima viagem do mesmo tipo
- Cada item tem string 'razao': "esgotando em 3 dias", "validade próxima", etc.
- precoUnitario e precoTotal preenchidos via precoLookup; quando null, manter null (UI exibe "—")

classifyByMarketRoute:
- Reordena a lista pela ordem das categorias informada
- Itens com categoria fora da ordem vão para o final
- Estável (mantém ordem dos itens dentro da mesma categoria)

Implementar em buildList.ts e classifier.ts.
```

### T073 · calcEconomiaMensal (TDD — motor de economia)  [NOVA v3]

```
TDD estrito. Esta função alimenta o painel de economia.

Em packages/despensa-core/src/__tests__/economia.test.ts:

PASSO 1 (vermelho) — testes a escrever:
- baseline=8, realizadas=4, dist=9, gasolina, preço=6.10, kml=12 →
    viagens.feitas=4, viagens.evitadas=4
    distancia.percorridaKm=36, distancia.poupadaKm=36
    combustivel.consumidoL=3.0, combustivel.economizadoL=3.0
    combustivel.reaisGastos=18.30, combustivel.reaisEconomizados=18.30
- baseline=8, realizadas=8 (igual baseline) → tudo do lado evitado=0
- baseline=8, realizadas=12 (maior que baseline) → evitadas=0 (clamp), litros economizados=0
- baseline=0 → tudo zero, não pode dividir por zero
- kml=0 → litros=0 (não Infinity)
- combustivel='alcool' usa precoAlcool e kmlAlcool, ignora gasolina
- mudança de combustível recalcula tudo (chamar 2x com configs diferentes)

PASSO 2 (verde):
Implementar calcEconomiaMensal em packages/despensa-core/src/economia.ts seguindo o pseudo-código de docs/screens/despensa.md (View 5, seção "Cálculos").

PASSO 3 (refatorar):
Garantir que números financeiros são arredondados para 2 casas decimais (Math.round(x*100)/100). Litros: 1 casa decimal.

Cobertura mínima: 100% (função simples, totalmente testável).
```

### T065 · Routers tRPC da Despensa  [ATUALIZADO v3]

```
Em services/api/src/routers/despensa.ts:

Procedures (todas protectedProcedure):

estoque({ filtroCat?, cursor?, limit = 50 }) — paginação cursor-based
  → Array<PantryItemDTO> com precoUnitarioUltimo e valorEstoque calculados

resumoEstoque() — para os cards de atalho da home
  → { totalItens, perecedo3Dias, perecedo7Dias, semEstoque }

adicionarItem({ nome, categoriaId, perecibilidade, quantidade, unidade, validade? })
  → PantryItemDTO

baixarEstoque({ itemId, motivo: 'consumo' | 'vencimento', quantidade? })
  → cria consumption_event, atualiza pantry_item

proximaViagem() — chama o motor
  → Omit<TripSuggestion,'itens'> | null
  Internamente:
    1. Carrega inventory ativo do usuário
    2. Carrega últimos 90 dias de consumption_events
    3. Carrega data da última trip realizada
    4. Chama recommendNextTrip do despensa-core
    5. Persiste em trips com status 'sugerida' (cache de 6h)

listaSugerida({ tipo: TipoViagem, mercadoId?: string })  [ASSINATURA NOVA v3]
  → Array<ListaItemComPreco>
  Internamente:
    1. Chama buildShoppingList passando precoLookup que consulta precos_observados
       filtrado por mercadoId (se fornecido). Se não, usa última observação qualquer.
    2. Aplica classifyByMarketRoute usando ordem do mercado (se fornecido) ou ordem canônica.

mercadosDisponiveis()  [NOVO v3]
  → Array<MercadoOption>
  Implementação:
    SELECT m.id, m.nome, m.distancia_km
    FROM mercados_favoritos m WHERE m.user_id = :uid AND m.ativo = true
    UNION
    SELECT DISTINCT l.id, l.nome_fantasia, NULL
    FROM cupons c JOIN lojas l ON l.id = c.loja_id WHERE c.user_id = :uid
    ORDER BY ...
    Para cada um, calcular totalListaEstimado se houver lista corrente.

economiaConfig.get() / economiaConfig.salvar(input: EconomiaConfig)  [NOVO v3]
  CRUD da tabela economia_config (1:1).

economiaMensal({ mes?: Date })  [ATUALIZADO v3]
  → EconomiaMensal
  Implementação:
    1. Conta trips realizadas no mês (status='realizada' ou cupom_id preenchido)
    2. Carrega economia_config do usuário
    3. Chama calcEconomiaMensal(realizadas, config)
    4. Retorna direto (não persiste, é cálculo derivado)

mercados.criar/atualizar/deletar — CRUD de mercados_favoritos (sem LISTAR — usa mercadosDisponiveis acima)

ATENÇÃO: nenhum cálculo do motor mora aqui. O router carrega dados, chama despensa-core, persiste resultado.
```

### T066 · Tela Despensa — View Início

```
Implementa View 1 (home) da spec docs/screens/despensa.md.

NOTA: a antiga apps/mobile/app/(tabs)/planejar.tsx deve ser DELETADA neste commit. A aba bottom tab passa a ser "Despensa" no lugar de "Planejar".

Use design-ref/tab-despensa.jsx (componente DespensaHome) como fonte de verdade visual.

Componentes a criar em packages/ui:
- <TripSuggestionCard /> — recebe TripSuggestion, fundo blackCardGrad
- <Atalho /> — card de atalho com ícone, título, subtítulo

Estados:
- inventario.totalItens === 0 → estado vazio com CTA "Capturar primeiro cupom"
- proximaViagem === null → "Sua despensa está em dia. Próxima sugestão em ~7 dias"
- proximaViagem populada → cartão hero com tipo, data, contadores e CTA

Use trpc.despensa.proximaViagem e trpc.despensa.resumoEstoque.

Compare lado a lado com design-ref/tab-despensa.jsx. Diferença visual > 5% = bug.
```

### T067 · Tela Despensa — View Lista (com valores e seleção de mercado)  [ATUALIZADO v3]

```
Implementa View 2 (lista) da spec docs/screens/despensa.md.

Use design-ref/tab-despensa.jsx (componente DespensaLista) como fonte de verdade visual.

Inclui:
1. Toggle Reposição/Compra grande (segmented gold, no header)
2. Subline com mercado atual selecionado, clicável (abre seletor)
3. Lista agrupada por categoria (sticky headers) com 10 categorias canônicas
4. Cada linha exibe:
   - Checkbox circular (visual)
   - Nome do item
   - Quantidade
   - VALOR UNITÁRIO (R$ X,XX/un ou /kg) [NOVO v3]
   - VALOR TOTAL DA LINHA [NOVO v3]
   - Ponto dourado se perecível
5. Rodapé fixo:
   - TOTAL GERAL DA LISTA em tokens.display, dourado [NOVO v3]
   - Botão circular com ícone de carrinho → abre <MarketSelectorSheet />, depois entra em modo viagem
   - Botão pill "Enviar para Lista de Compras" (ação secundária)

Componentes novos em packages/ui:
- <ShoppingListRow withPrice /> [NOVO v3]
- <MarketSelectorSheet /> [NOVO v3] — bottom sheet com lista de mercados; cada mercado mostra distância e total estimado da lista; badge "mais barato" no menor; opção "Outro" para cadastrar inline
- <SegmentedControl />
- <PerishableDot />

Use trpc.despensa.listaSugerida({ tipo, mercadoId }) e trpc.despensa.mercadosDisponiveis().

Estado local: mercadoId selecionado, persistido em AsyncStorage chave 'cupomteca:despensa:mercadoId'.
```

### T068 · Modo viagem (com seleção de mercado obrigatória)  [ATUALIZADO v3]

```
Implementa View 3 (viagem) da spec docs/screens/despensa.md, em apps/mobile/app/lista/viagem.tsx.

Use design-ref/tab-despensa.jsx (componente DespensaModoViagem) como fonte de verdade visual.

Características obrigatórias:
- Entrada: bottom sheet <MarketSelectorSheet /> abre ao tocar no carrinho na View Lista. Sem seleção, NÃO entra no modo viagem.
- Subline com mercado selecionado, clicável para trocar mid-trip (preserva checkboxes)
- Fonte ≥ 17px nos itens, ideal 28px no título
- Contraste máximo (fundo obsidian, texto white)
- Checkbox grande 28×28 à esquerda
- Auto-organização pela ordem do mercado selecionado (chama classifyByMarketRoute server-side via listaSugerida)
- Haptic feedback no toque
- Linha riscada quando marcada
- VALOR UNITÁRIO E TOTAL DA LINHA visíveis em mono [NOVO v3]
- TOTAL ACUMULADO em tempo real no rodapé conforme itens são marcados [NOVO v3]
- Barra de progresso dourada (gradiente)
- Botão "Sair do modo viagem" no header
- Botão "Finalizar compra" no rodapé → modal "Escanear cupom?"

Acessibilidade: testar com VoiceOver. Cada item tem accessibilityLabel completo.
```

### T069 · Tela Despensa — View Estoque (com valores)  [ATUALIZADO v3]

```
Implementa View 4 (inventario) da spec docs/screens/despensa.md.

Use design-ref/tab-despensa.jsx (componente DespensaInventario) como fonte de verdade visual.

Componentes:
- <CategoryFilterChips /> — chips horizontais
- <PantryItemRow withPrice withStepper /> [ATUALIZADO v3]
- FAB "Adicionar item" (canto inferior, dashed champagne)
- Bottom sheet de adicionar item (com autocomplete por sku)

Cada linha exibe:
- Nome
- Categoria · perecibilidade (ou "vence em Nd" em champagne)
- VALOR UNITÁRIO em mono (último preço observado, qualquer mercado) [NOVO v3]
- VALOR EM ESTOQUE em mono (qtd × valor unitário) [NOVO v3]
- Stepper +/− (incrementos: 1 para un, 0.5 para kg, 100 para g)

Status "acabou": linha esmaecida, valor total some.

Estado vazio (sem cupons): linha mostra só nome + qtd, sem coluna de valor; banner "Capture cupons para ver valores".

Use trpc.despensa.estoque (paginado, retorna precoUnitarioUltimo e valorEstoque por item).
```

### T070 · Tela Despensa — View Economia (redesign completo)  [REDESENHADO v3]

```
Implementa View 5 (economia) da spec docs/screens/despensa.md.

Use design-ref/tab-despensa.jsx (componente DespensaEconomia) como fonte de verdade visual.

Estrutura:
- Header com título serif "O que ficou em casa", botão de engrenagem
- 3 cards "feito vs poupado" empilhados:
  1. Viagens (feitas | evitadas)
  2. Distância (percorrida | poupada)
  3. Combustível (consumido | economizado, com R$ se configurado)
- Bloco "Combustível em uso" (badge G/A + label "Gasolina · R$ 6,10/L · 12 km/L" + botão Editar)
- Histórico mensal (últimos 6 meses) — lista compacta

Componentes em packages/ui:
- <EconomyDualCard left={...} right={...} divider="gold" /> [NOVO v3]
- <FuelBadge tipo="gasolina"|"alcool" preco={n} kml={n} /> [NOVO v3]
- <EconomyConfigSheet /> [NOVO v3] — bottom sheet com formulário:
    - Distância ida e volta (km)
    - Toggle Gasolina | Álcool
    - Preço (R$/L), Consumo (km/L) — para o tipo selecionado
    - Baseline de viagens/mês

Use trpc.despensa.economiaMensal e trpc.despensa.economiaConfig.get/salvar.

Reais aparecem só se preço foi configurado (default 6.10 já é populado pelo seed/trigger, então sempre aparece).
```

### T071 · Job semanal de previsão (worker)

```
Em services/worker/src/jobs/despensa-previsao.ts:

Cron toda madrugada de domingo às 4h:
1. Para cada usuário com pantry_items ativos
2. Carrega inventory + events + última trip
3. Chama recommendNextTrip
4. Se diferente da trip 'sugerida' atual, atualiza
5. Se trip sugerida indica viagem nos próximos 2 dias, dispara notificação Expo Push: "Sua próxima compra: {tipo} para {data}. Toque para ver."

Limite: 1 push por usuário por semana, máximo. (Política Akita: notificações são raras.)

Cobertura de teste: cenários com 0 usuários, 100 usuários, usuário sem dados suficientes, falha do motor (logar e continuar).
```

### T072 · Onboarding da Despensa (primeiro uso)

```
Quando o usuário abrir a Despensa pela primeira vez OU quando tiver 0 cupons capturados:

Tela de onboarding em 3 telas (paginated):
1. "Sua despensa, com inteligência" — explicação da feature
2. "Escaneie cupons para começar" — CTA para Capturar
3. "OU adicione manualmente" — formulário rápido de 5 itens essenciais (arroz, feijão, leite, ovos, óleo) para popular estoque inicial

Não bloqueia uso. Botão "Pular" sempre visível.
Persistir flag `despensa_onboarded_at` em users.

NOTA: NÃO precisa pedir configuração de combustível no onboarding — defaults populados no signup já permitem o painel de economia funcionar. A usuária descobre a configuração quando toca na engrenagem do painel.
```

---

## Fase 2 — Comparação de preços

### T020 · Normalização de SKUs (worker async)

```
Em services/worker/:

Job `normalizarItem`:
- Input: cupom_item.id
- Busca descrição do item (ex.: "COCA COLA 2L PET ORIG")
- Tenta match exato em produtos_sku pelo código de barras do item (se existir no cupom)
- Senão, fuzzy match em produto_aliases (trigram no Postgres)
- Senão, chama LLM (Claude Haiku) com prompt estruturado:
  "Dada a descrição '{desc}' e a categoria '{cat}', retorne: { marca, produto_base, tamanho, unidade }"
- Cria produto_aliases e vincula
- Atualiza cupom_item.sku_id
- Após normalizar, dispara re-match em pantry_items do usuário (caso o item da despensa que era "livre" agora possa ser linkado a um SKU)

Dispatcher: após parser criar cupom, enfileirar 1 job por item.

Fila: Cloudflare Queues (ou Inngest se preferir UI).
```

### T021 · Tela Preços

```
Porte TabPrecos (design-ref/tab-precos.jsx) para apps/mobile/app/(tabs)/precos.tsx + app/produto/[id].tsx.

(Conteúdo idêntico ao plano original — sem mudanças por causa da Despensa.)
```

### T022 · Alertas de preço

```
(Idêntico ao original.)
```

---

## Fase 4 — IA e Insights

### T040 · Insights automáticos (com sinais da Despensa)

```
Em services/worker/:

Job `gerarInsights` roda semanalmente por usuário.

NOVO: além dos sinais do plano original, agora coleta também sinais da Despensa:
- Itens vencidos no mês (alerta: "você perdeu R$X em produtos vencidos")
- Aderência à lista sugerida ("você comprou só 60% do que sugerimos — quer ajustar a sensibilidade?")
- Combustível economizado projetado para o ano

Estes sinais entram no prompt do Claude Haiku junto com os outros.

Schema de insight expandido:
{
  tipo: 'oportunidade' | 'alerta' | 'padrao' | 'economia' | 'despensa',
  ...
  acao?: { label, deep_link }  // pode apontar para abas Despensa, Preços, Capturar
}
```

### T041 · Relatório mensal

```
(Idêntico ao original — adicionar seção "Despensa" no PDF com viagens, km, perdas evitadas, combustível economizado em R$.)
```

---

## Fase 5 — Expansão

### T050+ · Parsers adicionais

(Idêntico ao original.)

---

## Qualidade / infra contínua

### TQ01 · CI

```
GitHub Actions:
- PR: pnpm check, pnpm test, expo prebuild check
  - exigir cobertura >= 90% em packages/despensa-core e services/nfce-parser
- Main: deploy API (wrangler), deploy migrations
- Release: eas build + submit iOS + Android
```

### TQ02 · Observabilidade

```
- Sentry no mobile + API (com PII scrubbing para CPF/CNPJ + nomes de itens da despensa)
- PostHog para analytics de produto (eventos: cupom_capturado, lista_criada, alerta_disparado, viagem_sugerida_aceita, viagem_sugerida_descartada, mercado_selecionado, combustivel_configurado)
- Logs estruturados (pino) na API com middleware de mascaramento
```

### TQ03 · Testes E2E

```
Detox para fluxos críticos:
- login → capturar cupom → aparece no histórico → aparece no estoque da Despensa com valor unitário
- abrir Despensa → tocar em "Próxima viagem" → ver lista com valores → tocar carrinho → escolher mercado → entrar em modo viagem → marcar itens → ver total acumulado
- adicionar item manual → baixar estoque → confirmar que sai da lista ativa
- abrir painel economia → editar combustível para álcool → ver valores recalculados
```

---

## Como usar este arquivo com Claude Code

1. Leia `CLAUDE.md` primeiro.
2. Para cada tarefa, copie o bloco entre \`\`\` e cole no Claude Code em modo plan.
3. Revise o plano. Aprove ou ajuste.
4. Deixe implementar.
5. Rode `pnpm check && pnpm test` — só aceite se passar.
6. Commit conventional (`feat: T011 tela capturar`).
7. Marque a tarefa como concluída aqui.

**Tempo estimado total até MVP (fases −1 + 0 + 1 + 1.5):** ~10–11 semanas com 1 dev sênior + Claude Code.
