# PRD — Despensa Inteligente (aba do Cupomteca)

> **Versão:** 1.1 (atualizado 2026-05-03)
> **Posicionamento:** extensão premium do Cupomteca, substitui a aba Planejar
> **Estética:** Black Card (paleta Obsidian/Champagne), respeitando a linguagem visual já estabelecida nas demais 5 abas
> **Mudanças da v1.1:** RF-15 redesenhado (combustível com cálculo real); novos RF-23 (valor unitário) e RF-24 (seleção de mercado)

---

## 01 · Visão geral

A Despensa Inteligente é a aba do Cupomteca dedicada a transformar a rotina doméstica de abastecimento em uma operação previsível, planejada e silenciosa. Em vez de tratar cada ida ao mercado como um evento isolado e improvisado, o módulo conecta três dimensões que normalmente vivem soltas: o que existe na despensa, o ritmo real de consumo da casa e a frequência ótima de visitas ao supermercado.

O resultado é uma lista de compras que se monta sozinha, organizada na ordem em que a usuária circula pelo mercado, separada por categoria e por perecibilidade, com a recomendação inteligente de quando ir e o que levar — preservando o estoque, evitando perdas, reduzindo viagens e consumo de combustível, com **transparência total sobre os valores envolvidos** (preço unitário, total da lista, gasto real com combustível).

A interface adota preto fosco, dourado champagne (mesma paleta das demais abas), tipografia serifada de acento (Cormorant Garamond), generoso espaço em branco e microinterações contidas.

---

## 02 · Contexto e oportunidade

### O problema
A gestão da despensa doméstica costuma operar em modo reativo. A pessoa percebe a falta de um item quando ele já acabou, faz uma viagem extra ao mercado, esquece outros produtos, compra em duplicidade o que já existia em estoque e perde itens perecíveis comprados em excesso. Cada viagem não planejada custa tempo, dinheiro e combustível.

### A oportunidade
Existe espaço para um produto que trate a despensa como um sistema vivo: que conheça o que entra (via cupons fiscais já capturados pelo Cupomteca), infira a velocidade com que sai e antecipe o ponto ótimo de reposição. Para a maior parte da família brasileira, a viagem ao mercado é semanal ou quinzenal, mas a pequena reposição de hortifruti, pães e frios tende a ser mais frequente. Separar essas duas cadências e otimizar cada uma gera economia mensurável.

### Por que dentro do Cupomteca
O Cupomteca já organiza cupons fiscais e tinha uma aba de planejamento (Planejar). A Despensa absorve a Planejar e fecha o ciclo: cupom alimenta o histórico de consumo, o histórico alimenta a previsão, a previsão alimenta a lista, a lista vira a próxima compra, a próxima compra gera o próximo cupom. O dado circula sem fricção. **E como cada item da despensa carrega seu valor unitário (vindo do cupom), a usuária vê a totalização da próxima compra antes de sair de casa, podendo escolher o mercado mais barato.**

---

## 03 · Persona e cenário

### Persona primária
Mulher entre 30 e 55 anos, responsável pelas compras e pela manutenção da despensa familiar. Rotina ocupada, smartphone com fluência média a alta, valoriza praticidade e estética, sensível a desperdício. Não quer planilha mental nem cadastros longos: quer abrir, ver, decidir, fechar.

### Persona secundária
Cônjuge ou filho adulto que ocasionalmente faz a compra. Curva de aprendizado próxima de zero: abre o app, vê a lista pronta, compra.

### Cenário típico — domingo à noite (Uberlândia/MG)
A persona abre o Cupomteca depois do jantar. A aba Despensa exibe, em destaque, um cartão escuro: "Compra de reposição sugerida para terça-feira. 14 itens, 11 perecíveis." Toca, revisa a lista — já organizada por hortifruti, açougue, padaria, frios, **com preço unitário e total estimado** ("R$ 7,90/kg · R$ 3,95 por meio kg de tomate"). Toca no carrinho — abre um bottom sheet **"Qual mercado?"** com Mart Minas (mais barato), Mix Matheus (intermediário), Bahamas (mais perto). Escolhe Mix Matheus. Os preços recalculam, total geral aparece em dourado: **R$ 148,70**.

Na terça, no mercado, percorre os corredores na ordem da tela. Marca os itens conforme põe no carrinho — vê o total acumulado em tempo real. No fim da viagem, escaneia o cupom (aba Capturar): o estoque é atualizado e o painel de economia ganha mais uma viagem realizada. Ao final do mês, o painel mostra: 4 viagens feitas vs 4 evitadas, 36 km percorridos vs 36 poupados, 3,0 L gastos vs 3,0 L economizados — **R$ 18,30 que ficaram em casa**.

> Sucesso é quando a usuária abre o app, lê três linhas, toca uma vez e fecha — confiando que o resto está sob controle.

---

## 04 · Objetivos e métricas

### Objetivos de negócio
- Reduzir o número de viagens ao supermercado por mês mantendo a despensa abastecida
- Reduzir o desperdício de itens perecíveis comprados em excesso
- **Tornar visível e mensurável** o gasto com combustível em viagens ao mercado
- Aumentar o engajamento diário do Cupomteca pela conexão entre cupom, despensa e lista
- Consolidar o posicionamento premium da marca

### Métricas-chave (90 dias)
| Métrica | Meta | Como medir |
|---|---|---|
| Viagens/mês | −30% | Baseline declarado vs. trips com `data_realizada` |
| Combustível economizado | Relatório mensal em **R$ e litros** | `calcEconomiaMensal()` integrado a `economia_config` |
| Aderência à lista sugerida | ≥80% | Itens comprados / itens propostos |
| Itens perdidos por validade | ≤2/mês | `consumption_events` tipo 'vencimento' |
| Tempo médio de uso da aba | ≤90s/sessão | PostHog |
| **% de listas com mercado selecionado** | **≥70%** | Eventos `mercado_selecionado` no PostHog |
| NPS do módulo | ≥60 | Pesquisa in-app trimestral |

---

## 05 · Princípios de produto

1. **Silêncio é luxo.** Notificações são raras (máximo 1/semana), intencionais e nunca interrompem por hábito.
2. **Cada toque deve devolver tempo.** Se uma tarefa exige >3 toques, o fluxo está errado.
3. **A lista se monta, a usuária aprova.** Cadastro manual é caminho secundário; o primário é automático via cupons.
4. **Perecíveis e não-perecíveis vivem em ritmos diferentes.** A arquitetura inteira respeita essa distinção.
5. **Estética é função.** O design Black Card sinaliza respeito à inteligência de quem usa.
6. **Transparência financeira é parte do produto.** A usuária sempre vê o valor unitário e o total estimado — nada de "número que aparece do nada".

---

## 06 · Arquitetura funcional

Quatro camadas, da mais próxima do dado bruto até a mais próxima da decisão:

**Camada 1 — Inventário** (`pantry_items`): repositório vivo dos itens. Cada item carrega nome, categoria canônica, perecibilidade, unidade, quantidade, validade quando aplicável, localização opcional. **O preço unitário é derivado** — vem da última observação em `precos_observados`, alimentada automaticamente pelos cupons.

**Camada 2 — Histórico de consumo** (`consumption_events`): registro temporal de entradas (compras via cupom) e saídas (consumo manual ou estimado). Alimenta a velocidade de consumo.

**Camada 3 — Motor de previsão** (`packages/despensa-core`): puro TypeScript, zero side effects. Cruza estoque × velocidade × validade × calendário e produz: próxima viagem recomendada, lista pré-montada com valores, e cálculo de economia mensal.

**Camada 4 — Lista e roteiro** (UI da aba): apresentação final classificada por categoria, ordenada na sequência típica do mercado, separando perecíveis de não-perecíveis, **com preço unitário e total visíveis em todo lugar**.

---

## 07 · Requisitos funcionais

Prioridades: **P0** essencial MVP · **P1** alta prioridade pós-MVP · **P2** diferencial premium

### Inventário
| ID | Prio | Requisito |
|---|---|---|
| RF-01 | P0 | Cadastro manual de item em ≤4 toques |
| RF-02 | P0 | Cadastro automático via cupom fiscal capturado (integração com aba Capturar) |
| RF-03 | P2 | Cadastro por foto de etiqueta com OCR |
| RF-04 | P0 | Edição rápida de quantidade (botões + e − e arraste) |
| RF-05 | P0 | Marcação "acabou" e "venceu" em 2 toques |
| **RF-23** | **P0** | **Exibir valor unitário e total em estoque para cada item (quando há histórico de cupons)** |

### Lista de compras
| ID | Prio | Requisito |
|---|---|---|
| RF-06 | P0 | Geração automática da lista pelo motor |
| RF-07 | P0 | Classificação nativa por categoria (hortifruti, padaria, frios, açougue, congelados, mercearia, bebidas, higiene, limpeza, pet) |
| RF-08 | P0 | Indicador visual de perecibilidade (ponto dourado) |
| RF-09 | P0 | Alternância "compra grande" vs "reposição" |
| RF-10 | P1 | Roteiro de circulação por mercado |
| RF-11 | P0 | Estimativa por loja na própria aba (absorvida do Planejar) |
| RF-12 | P0 | Modo viagem (alto contraste, fonte grande) |
| **RF-24** | **P0** | **Seleção de mercado no fluxo do carrinho — bottom sheet com mercados do histórico, recálculo automático de preços, total acumulado em tempo real no modo viagem** |

### Motor de previsão e economia
| ID | Prio | Requisito |
|---|---|---|
| RF-13 | P0 | Estimativa de velocidade de consumo |
| RF-14 | P0 | Recomendação da próxima viagem (cartão hero) |
| **RF-15** | **P0** | **Painel de economia com cálculo real de combustível: três pares "feito vs poupado" (viagens, distância, combustível em L e R$), com configuração de preço e km/L para gasolina e álcool** [REDESENHADO v1.1] |
| RF-16 | P0 | Alerta de validade próxima (≤3 dias) |
| RF-17 | P2 | Sugestão de receita com itens prestes a vencer |

### Família e personalização
| ID | Prio | Requisito |
|---|---|---|
| RF-18 | P1 | Despensa compartilhada (família, multi-usuário) |
| RF-19 | P1 | Mercados favoritos (até 3, com distância) |
| RF-20 | P2 | Calendário de eventos (festas, viagens) |
| RF-21 | P2 | Listas-modelo por estação |
| RF-22 | P2 | Modo voz para inventário |

---

## 08 · Lógica de classificação

### Categorias canônicas (ordem de circulação típica)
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

### Perecibilidade
- **Curta** (≤7 dias) → entra primariamente em viagens de reposição semanal
- **Média** (8–30 dias) → entra em qualquer viagem
- **Não-perecível** (>30 dias) → entra primariamente em compras grandes mensais

### Roteiro inteligente
Por padrão, lista exibida na ordem canônica acima. Quando a usuária cadastra um mercado favorito e indica a ordem de circulação dele (drag-and-drop), a lista se reorganiza para minimizar idas e voltas entre corredores.

---

## 09 · Motor de previsão

### Sinais que disparam recomendação de viagem
1. **Esgotamento iminente** — itens com previsão de fim em ≤N dias (default: 5 perecíveis, 10 não-perecíveis)
2. **Validade próxima** — perecíveis em estoque a vencer (não geram nova compra, mas reforçam urgência)
3. **Janela mínima entre viagens** — só recomenda se respeitar intervalo (default: 4 dias para reposição, 14 para grande)

### Tipos de viagem
- **Compra grande** — 15–30 dias entre. Não-perecíveis + perecíveis longos + bebidas. Justifica deslocamento maior.
- **Reposição perecível** — 4–7 dias entre. Foco em hortifruti, padaria fresca, frios, carnes da semana. Quantidades calibradas.
- **Compra emergencial** — manual, acionada pela usuária. App aproveita para sugerir adicionar itens próximos do esgotamento.

---

## 10 · Painel de economia (RF-15 redesenhado)

### Visão geral
Painel mensal com **três cards "feito vs poupado"** mostrando o impacto real da Despensa: viagens evitadas, distância economizada e — o mais palpável — **dinheiro de combustível que ficou em casa**.

### Cards
1. **Viagens** · feitas vs evitadas
2. **Distância** · percorrida vs poupada (em km)
3. **Combustível** · consumido vs economizado (em litros e R$)

### Configuração pela usuária
Acessível pela engrenagem no canto superior. Modal com:
- Distância ida e volta da casa ao mercado (km)
- Combustível em uso (toggle Gasolina | Álcool)
- Para Gasolina: preço (R$/L) e consumo (km/L)
- Para Álcool: preço (R$/L) e consumo (km/L)
- Baseline de viagens/mês antes do app (default 8)

Tudo persistido em `economia_config` (1:1 com user). Defaults populados automaticamente no signup pelo trigger `users_create_economia_config`.

### Cálculos (motor puro)
```ts
function calcEconomiaMensal(realizadas, config): EconomiaMensal {
  const evitadas = max(0, baseline - realizadas);
  const distFeita = realizadas * distanciaIdaVolta;
  const distPoupada = evitadas * distanciaIdaVolta;
  const kml = combustivel === 'alcool' ? kmlAlcool : kmlGasolina;
  const preco = combustivel === 'alcool' ? precoAlcool : precoGasolina;
  const litrosConsumidos = kml > 0 ? distFeita / kml : 0;
  const litrosEconomizados = kml > 0 ? distPoupada / kml : 0;
  return {
    viagens: { feitas: realizadas, evitadas },
    distancia: { percorridaKm: distFeita, poupadaKm: distPoupada },
    combustivel: {
      consumidoL: litrosConsumidos,
      economizadoL: litrosEconomizados,
      reaisGastos: litrosConsumidos * preco,
      reaisEconomizados: litrosEconomizados * preco,
      tipo: combustivel, precoPorLitro: preco, kml,
    },
  };
}
```

Função em `packages/despensa-core/economia.ts`. TDD estrito, cobertura 100%.

### Histórico mensal
Lista compacta dos últimos 6 meses: bullets dourados proporcionais ao número de viagens, contagem e km totais por mês.

---

## 11 · Seleção de mercado no fluxo do carrinho (RF-24)

### Por que existe
A lista sugerida tem valor real apenas se a usuária consegue **decidir onde comprar** com base nos preços. Sem seleção de mercado, o app só consegue mostrar "preço médio" — útil mas não acionável. Com seleção, o total da lista vira um número exato comparável entre Mart Minas, Mix Matheus, Bahamas etc.

### Fluxo
1. Usuária está na View Lista (sugerida)
2. Toca no botão circular com ícone de carrinho (rodapé)
3. Bottom sheet **"Qual mercado?"** abre:
   - Lista de mercados extraídos de `cupons.loja_id` (deduplicados) + mercados explicitamente cadastrados em `mercados_favoritos`
   - Cada item mostra: nome, distância (se conhecida), **total estimado da lista naquele mercado**
   - Badge dourado "Mais barato pra esta lista" no item de menor total
   - Opção "Outro" no fim → formulário inline para cadastrar mercado novo
4. Toque no mercado → preços de TODA a lista recalculam → entra no Modo Viagem
5. No modo viagem, subline mostra "Carrefour · 2,8 km" — clicável para trocar mid-trip preservando checkboxes

### Persistência
A escolha mais recente persiste em AsyncStorage (`cupomteca:despensa:mercadoId`) para a próxima sessão.

### Edge cases
- Mercado sem preço observado para algum item → linha exibe "—" e badge `sem dados`; total geral exclui o item
- Usuária sem cupons capturados → lista de mercados vem vazia; CTA "Capture um cupom para escolher um mercado"
- Mercado novo "Outro" → formulário coleta nome, opcionalmente CNPJ e distância; gera registro em `mercados_favoritos` com `loja_id=null`

---

## 12 · Integração com outras abas do Cupomteca

### Capturar → Despensa
Cupom processado → itens entram em `pantry_items` automaticamente. Categoria e perecibilidade sugeridas pela base de produtos. **Valor unitário** registrado em `precos_observados` (alimenta inventário e lista). Banner pós-captura: "12 itens adicionados à sua despensa."

### Histórico → Despensa
Cada cupom tem ação "Ver no estoque".

### Preços → Despensa
A estimativa por mercado consulta a mesma `precos_observados` que alimenta a aba Preços.

### Insights → Despensa
Insights podem gerar cards específicos: "Você economizou R$ 73 em combustível este mês — equivale a 1 dia de mercado."

---

## 13 · Diretrizes de design (Black Card)

A linguagem visual evoca aplicativos de cartões de crédito de alta linha. Sóbrio, silencioso, atemporal.

### Paleta (já definida em packages/tokens — não criar novas cores)
- **Obsidian** `oklch(0.08 0.003 260)` — fundo principal
- **Onyx** `oklch(0.14 0.005 260)` — superfícies elevadas
- **Graphite** `oklch(0.20 0.006 260)` — cards
- **Champagne** `oklch(0.84 0.07 85)` — acento principal, perecíveis
- **Platinum** `oklch(0.88 0.004 260)` — texto secundário
- **Silver** `oklch(0.72 0.005 260)` — texto terciário, eyebrows

### Tipografia
- **Display** (Space Grotesk): números de destaque, títulos
- **Body** (Inter): corpo de texto, listas
- **Mono** (JetBrains Mono): valores tabulares (preços, quantidades) — tabular figures
- **Serif** (Cormorant Garamond): títulos itálicos de seção

### Tom de voz
Curto, factual, sem exclamações nem emojis. "Sugestão para terça." "3 itens vencendo." "R$ 18,30 que ficaram em casa." A voz é de concierge: informa, não convida.

---

## 14 · Telas (resumo)

Detalhamento completo em `docs/screens/despensa.md`. **Cinco views** internas:

1. **Início** (default) — cartão de próxima viagem + atalhos
2. **Lista sugerida** — agrupada por categoria, com valor unitário e total por linha + total geral
3. **Modo viagem** — alto contraste, com seletor de mercado obrigatório e total acumulado
4. **Inventário** — estoque completo com filtros e valor em estoque por item
5. **Painel de economia** — três cards "feito vs poupado" + configuração de combustível

---

## 15 · Requisitos não-funcionais

- **Performance:** abertura da aba <800ms (cold start). Geração de lista <1.2s para 200 itens. Animações ≥55fps.
- **Offline:** inventário, lista e mercado selecionado funcionam offline. Sync em background. Modo viagem pressupõe sinal instável.
- **Privacidade:** dados da despensa não saem do dispositivo sem consentimento. Sincronização opcional via conta. RLS em todas as tabelas. Logs com mascaramento.
- **Acessibilidade:** WCAG 2.1 AA. Suporte a Dynamic Type. Contraste mínimo 4.5:1. VoiceOver e TalkBack em todas as ações.
- **Idioma:** pt-BR. Estrutura preparada para i18n.

---

## 16 · Roadmap

| Release | Janela | Escopo |
|---|---|---|
| MVP (Fase 1.5 do TASKS.md) | 3 semanas após captura básica | Inventário automático com valor, lista sugerida com valor e seleção de mercado, modo viagem, motor de previsão, painel de economia com configuração de combustível |
| v1.2 | +4 semanas | Mercados favoritos com roteiro custom, alertas validade |
| v1.3 | +4 semanas | Despensa compartilhada, listas-modelo |
| v2.0 | +12 semanas | OCR de etiqueta, sugestão de receita, modo voz |

---

## 17 · Riscos e mitigações

| Risco | Impacto | Mitigação |
|---|---|---|
| Cadastro inicial desestimulante | Alto | Onboarding via cupom fiscal (já capturado) + 5 itens essenciais manuais |
| Previsão imprecisa nas primeiras semanas | Médio | Banner "aprendendo seu ritmo nos primeiros 30 dias" + sugestões conservadoras |
| Resistência à manutenção do inventário | Alto | Baixar consumo em 1 toque (swipe) + cupom alimenta entradas |
| Categorização errada de itens novos | Baixo | Edição em lote, sugestão pela base de produtos |
| Notificações invasivas | Médio | Máximo 1/semana, sempre com decisão concreta |
| **Preços desatualizados confundem decisão de mercado** | **Médio** | **Marcar visualmente preços com >30 dias como "histórico"; exibir data da observação ao toque longo** |
| **Configuração de combustível esquecida** | **Baixo** | **Defaults razoáveis no signup; banner sutil "Configure seu carro para ver R$ economizados"** |

---

## 18 · Anexo — categorias e perecibilidade típica

| Categoria | Exemplos | Perecibilidade |
|---|---|---|
| Hortifruti | Tomate, alface, banana, cebola, batata | Curta |
| Padaria | Pão francês, pão de forma, bolo de fubá | Curta |
| Frios e laticínios | Queijo minas, presunto, iogurte, leite | Curta a média |
| Açougue e peixaria | Filé bovino, frango, peixe fresco | Curta |
| Congelados | Hambúrguer, pizza, polpa, sorvete | Não-perecível |
| Mercearia | Arroz, feijão, macarrão, óleo, açúcar, sal | Não-perecível |
| Bebidas | Água, refrigerante, suco, café | Não-perecível |
| Higiene pessoal | Sabonete, shampoo, pasta, papel | Não-perecível |
| Limpeza | Detergente, sabão em pó, desinfetante | Não-perecível |
| Pet | Ração, areia, petisco | Não-perecível |
