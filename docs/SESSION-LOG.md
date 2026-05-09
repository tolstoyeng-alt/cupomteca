# Cupomteca · Session Log

Diário de bordo do projeto. Cada entrada documenta o estado ao final de uma sessão de trabalho com o Claude Code, para facilitar a retomada na sessão seguinte.

---

## 2026-05-08 — Migração para Supabase Auth/Cloud + organização de commits

### Estado anterior
- T000 (Docker) commitada como `chore(infra): T000 containerização do ambiente de desenvolvimento`
- T001 (monorepo Turborepo) e T002 (schema + seed Uberlândia/MG) **engolidas dentro do commit T000** (problema descoberto nesta sessão — o Claude Code rodou `git add .` em vez de seleção específica e usou a mensagem T000)
- Nenhum commit explícito para T001 ou T002 no histórico

### Tarefa em andamento
- **T003 — Autenticação com Supabase Auth** (substituiu o plano original de Clerk)

### Decisões consolidadas nesta sessão
- **Auth provider:** Supabase Auth nativo (no lugar de Clerk) — `auth.uid()` funciona nativo, elimina webhook
- **Banco do MVP:** Supabase Cloud na região sa-east-1 (no lugar de Postgres local em Docker) — projeto `cupomteca-dev` criado no plano Free
- **Tela de login:** 3 botões (Google + Apple + magic link de email) seguindo paleta Obsidian
- **Histórico Git:** aceitar que T000 contém T001 + T002 misturadas (Caminho 1, sem reescrever história) — preço aceitável vs risco de cirurgia em histórico

### O que foi concluído nesta sessão
- Diagnóstico completo do estado do repositório local (descoberta dos commits "perdidos")
- Plano final de migração Supabase Auth/Cloud aprovado em 8 bullets:
  - `.env.example` ajustado (variáveis Supabase, remoção das de Clerk)
  - 3 scripts (`migrate.ts`, `seed.ts`, `reset.ts`) com `import 'dotenv/config'`
  - Migration `0007_supabase_auth_sync.sql` criada com trigger `SECURITY DEFINER` + `search_path = public, pg_temp`
  - Trigger sem EXCEPTION handler (falha derruba transação inteira — invariante "sem user em auth sem profile em public")
  - `docker-compose.yml` com serviços postgres/dev comentados
  - `CLAUDE.md` atualizado (Clerk → Supabase Auth)
  - `docs/TASKS.md` com nova T003 reescrita (stack moderna: `@supabase/supabase-js`, `expo-secure-store`, `expo-auth-session`, `expo-crypto`)
  - Deep linking documentado (scheme `cupomteca`, redirect URLs em Supabase/Google/Apple)
- 3 commits novos criados:
  1. `4d9eee7` — chore: ignorar .claude/ e remover settings.local.json do controle de versão
  2. `38eb8ba` — feat: migrar para Supabase Cloud + Supabase Auth (substitui Clerk)
- Repositório GitHub `cupomteca` criado em `https://github.com/tolstoyeng-alt/cupomteca` (privado)
- Remote `origin` adicionado ao repositório local

### O que ficou pendente para próxima sessão
- **Push dos commits para o GitHub** (Personal Access Token a ser gerado e usado pela primeira vez)
- **Preencher `.env.local` com 4 valores reais do Supabase Cloud** (Project URL, Anon Key, Service Role Key, Database URL com senha embutida)
- **Rodar `pnpm --filter @cupomteca/api db:reset`** contra o Supabase Cloud para aplicar as 7 migrations + seed (validar no Table Editor que tabelas estão povoadas)
- **Iniciar implementação de fato da T003** (tela de login, configuração de OAuth nos consoles externos)

### Próximo passo imediato (próxima sessão)
1. Gerar Personal Access Token no GitHub e fazer `git push -u origin main`
2. Abrir nova sessão do Claude Code com prompt de bootstrap (a ser fornecido pelo Tolstoy via revisor — o "segundo Claude" deste chat)
3. Pedir ao Claude Code que liste os 7 itens de revisão (env.example, migration 0007, diffs CLAUDE.md, bloco T003, mudanças docker-compose, mudanças nos 3 scripts, devDependencies do package.json) **antes** de autorizar `db:reset`
4. Conferido tudo, autorizar `pnpm --filter @cupomteca/api db:reset` e acompanhar saída

### Lições aprendidas nesta sessão
- **Verificar com `git log` no terminal real se algo foi commitado.** Não confiar na narrativa do Claude Code — ele pode dizer que commitou e não ter commitado.
- **Pedir commits granulares** — um commit por mudança lógica isolada. Cobrar isso explicitamente em cada sessão do Claude Code.
- **Atualizar este SESSION-LOG.md ao final de cada sessão** antes de fechar o terminal. Adquirir o hábito.
- **Trabalhar com dois Claudes em par** — o do chat web (revisor estratégico) e o Claude Code (executor). Nunca aprovar plano do executor sem revisão pelo revisor primeiro.

### Arquivos sensíveis (NÃO commitar)
- `.env.local` — valores reais do Supabase Cloud
- `cupomteca-credentials.txt` — fora do repositório, contém senha do banco e token GitHub

---