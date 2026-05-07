# Setup do ambiente de desenvolvimento

Guia para subir o Cupomteca do zero, usando Docker para isolamento.

---

## Pré-requisitos

- Docker Desktop instalado e rodando
- Git
- Um editor (VS Code recomendado, com extensão Biome instalada)

**Nada mais.** Não precisa instalar Node, pnpm, Postgres ou qualquer outra coisa na sua máquina — tudo roda dentro do container.

---

## Passo a passo (primeira vez)

### 1. Clone o repositório

```bash
git clone <url-do-repo> cupomteca
cd cupomteca
```

### 2. Suba o ambiente

```bash
docker compose up -d
```

Aguarde uns 30s na primeira vez (download da imagem do Postgres + node:20-alpine + npm install -g pnpm).

### 3. Entre no container de desenvolvimento

```bash
docker compose exec dev bash
```

A partir daqui, todos os comandos rodam **dentro do container**.

### 4. Instale dependências (dentro do container)

```bash
pnpm install
```

### 5. Configure variáveis de ambiente

```bash
cp .env.example .env.local
```

Edite `.env.local` preenchendo:
- `CLERK_SECRET_KEY` (pegue em dashboard.clerk.com)
- `CLERK_PUBLISHABLE_KEY`
- `SUPABASE_URL` (use http://postgres:5432/cupomteca para local; o cloud só para deploy)
- `SUPABASE_ANON_KEY`

### 6. Rode as migrações

```bash
pnpm db:migrate
pnpm db:seed
```

### 7. Inicie tudo

```bash
pnpm dev
```

Em terminais separados (todos `docker compose exec dev bash`):
- Terminal 1: `pnpm --filter mobile dev` — Expo
- Terminal 2: `pnpm --filter api dev` — API
- Terminal 3: `pnpm --filter despensa-core test --watch` — TDD do motor

---

## Atalhos via Makefile

```bash
make up         # docker compose up -d
make shell      # docker compose exec dev bash
make db         # docker compose exec postgres psql -U postgres -d cupomteca
make logs       # docker compose logs -f
make reset      # ATENÇÃO: derruba tudo, apaga volumes, sobe limpo
```

---

## Conectando o app no celular físico

O Expo precisa que o seu celular esteja na mesma rede Wi-Fi que a máquina.

1. Instale o app **Expo Go** no celular (App Store / Play Store)
2. Com `pnpm --filter mobile dev` rodando, escaneie o QR code que aparece no terminal
3. Aceite as permissões

Para testar a câmera (aba Capturar) você **precisa** do celular físico — emulador não tem hardware de câmera utilizável.

---

## Resolução de problemas

### "Cannot connect to Postgres"
Verifique que `docker compose ps` mostra o container `cupomteca_postgres` como `healthy`. Se não, `docker compose logs postgres`.

### Expo Metro não conecta no celular
Sua rede provavelmente bloqueia a porta. Use o **modo tunnel**:
```bash
pnpm --filter mobile dev -- --tunnel
```

### Mudei o `package.json`, instalei dependências, e nada acontece
Saia do container, rode `docker compose down`, depois `docker compose up -d` e entre de novo.

### Quero apagar tudo e começar do zero
```bash
make reset
```

Isso apaga o banco de dados, todos os volumes, e sobe um ambiente limpo. **Use com cautela.**

---

## Próximos passos depois do setup

Leia `CLAUDE.md` e `docs/TASKS.md`. Comece pela tarefa **T000**, que pede ao Claude Code para **validar** que esse setup funciona perfeitamente antes de avançar.
