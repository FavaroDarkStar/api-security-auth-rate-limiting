# api-security-auth-rate-limiting

Projeto de estudos da pós-graduação em **Engenharia de Software com IA Aplicada** (UniPDS), disciplina **Model Context Protocol (MCP)**, **módulo 6**.

No material da disciplina, este módulo é a Unidade 6, *Segurança e Governança em MCPs*. O ponto de partida foi o template da aula (`07-api-security-auth-rate-limiting-template`). A aula entregou JWT, RBAC, service tokens, rate limiting e o MCP autenticado. Depois da aula, o complemento de prompts, resource e testes do módulo 5 (`your-legacy-api-as-mcp`) veio para este servidor MCP, no kebab-case e com `SERVICE_TOKEN` deste projeto.

## O que tem aqui

| Pasta | Papel |
|---|---|
| `nodejs-fastify-mongodb-crud` | API REST de clientes em Node.js, Fastify e MongoDB, agora com autenticação, autorização e limite de uso. |
| `customers-mcp-template` | Servidor MCP em stdio que chama essa API com um service token. |

A API escuta em `http://localhost:9999/v1`. Rotas públicas: `GET /v1/health`, `POST /v1/auth/login` e `POST /v1/auth/service-token`. O restante exige Bearer token.

| Recurso | Onde | Papel |
|---|---|---|
| Login JWT | `POST /v1/auth/login` | Usuário humano (`erickwendel` admin, `ananeri` member). |
| Service token | `POST /v1/auth/service-token` | UUID para integração (MCP, scripts). Exige `adminSuperSecret`. |
| RBAC | `requireRole('admin')` | Member lista e lê; só admin cria, atualiza e apaga. |
| Rate limit | `@fastify/rate-limit` | 90 pedidos por minuto, chave no token (ou IP). |
| MCP | `SERVICE_TOKEN` | Tools de CRUD enviam `Authorization: Bearer`. |

| Capacidade MCP | Nome | Descrição |
|---|---|---|
| Tool | `list_customers` | Lista os clientes |
| Tool | `create_customer` | Cria um cliente (admin) |
| Tool | `get_customer` | Busca por `_id`, nome ou telefone |
| Tool | `update_customer` | Atualiza pelo `_id` (admin) |
| Tool | `delete_customer` | Remove pelo `_id` (admin) |
| Resource | `customers://api-info` | Descreve a API |
| Prompt | `list_customers_prompt` | Pede ao agente para listar os clientes |
| Prompt | `create_customer_prompt` | Pede ao agente para criar um cliente |
| Prompt | `get_customer_prompt` | Pede ao agente para achar um cliente com `get_customer` |
| Prompt | `update_customer_prompt` | Pede ao agente para atualizar um cliente |
| Prompt | `delete_customer_prompt` | Pede ao agente para remover um cliente |

401, 403 e 429 da API viram `UnauthorizedError`, `ForbiddenError` e `RateLimitError` no cliente HTTP do MCP.

## O que a aula entregou

- JWT na API (`@fastify/jwt`), hook nas rotas protegidas e `requireRole` no POST/PUT/DELETE de clientes.
- `POST /v1/auth/login` e `POST /v1/auth/service-token` (UUID em memória, com `adminSuperSecret`).
- Rate limiting por token, 90 req/min; o teste cobre o 429.
- Servidor MCP lendo `SERVICE_TOKEN`, headers nas chamadas HTTP e o script `getServiceToken.sh`.
- Testes da API para login, service token, RBAC, health e CRUD.

## O que veio do módulo 5

O MCP do módulo 5 já tinha um prompt por tool, o resource citando as cinco tools e testes que criam um cliente único e relêem depois de get, update e delete. Isso não estava neste template da aula 6.

O que entrou aqui:

- `list_customers_prompt`, `create_customer_prompt`, `get_customer_prompt`, `update_customer_prompt` e `delete_customer_prompt` (saiu `find_customer_prompt`).
- O corpo de `customers://api-info` passou a nomear as cinco tools. A description da aula 6 ficou.
- Testes de prompt e de resource sobem o MCP com token dummy, sem pedir service token na API.
- Testes de tools no padrão do módulo 5, mais os casos de token inválido, id inválido e rate limit desta aula.

A spec está em `specs/customers-mcp/prompts-resources-e-testes-do-modulo-5/`. O README de `customers-mcp-template` deixa de descrever o CypherSuite e lista as mesmas tools e prompts.

## API

Requisitos: Docker e Node.js 20 ou superior (`engines` de `nodejs-fastify-mongodb-crud/package.json`).

```bash
cd nodejs-fastify-mongodb-crud
npm ci
npm run infra:up:db
npm run dev
```

A API sobe em `http://localhost:9999`. No Windows (cmd), os scripts usam `set "VAR=valor"&&` para `DB_NAME` e `NODE_ENV` não ganharem um espaço no final. Sem aspas, o MongoDB recusa o namespace `customers .customers` e os testes cancelam com `Fastify is already listening`.

Usuários da aula: `erickwendel` / `123123` (admin) e `ananeri` / `1234` (member). Segredo do service token: `AM I THE BOSS?`.

### Service token no Windows

O `getServiceToken.sh` é Bash. No Git Bash, se o arquivo estiver em CRLF:

```bash
tr -d '\r' < getServiceToken.sh | bash
```

A API precisa estar no ar. Também é preciso `curl` e `jq`.

## Servidor MCP

Requisitos: Node.js v24.14.0. O TypeScript roda direto no Node.

```bash
cd customers-mcp-template
npm install
```

O processo exige `SERVICE_TOKEN`. Gere um token na API e coloque em `customers-mcp-template/.vscode/mcp.json` (ou no ambiente). Não commite token real; a pasta `.cursor/` fica fora do Git.

### VS Code / Cursor

Abra `customers-mcp-template` como workspace. Em modo Agent:

```text
Liste os clientes
```

Um token de **member** lista e lê; create/update/delete exigem token de **admin**.

### MCP Inspector

```bash
npm run mcp:inspect
```

Defina `SERVICE_TOKEN` no ambiente antes.

### Testes

Com a API em `http://localhost:9999`:

```bash
cd nodejs-fastify-mongodb-crud
npm test
```

```bash
cd customers-mcp-template
npm test
```

Os testes de tools pedem um service token de admin na API. Os de prompt e de resource usam um token dummy só para o processo stdio subir.

## Estrutura

```text
nodejs-fastify-mongodb-crud/
  src/auth.js          login, service token, RBAC, opções de rate limit
  src/index.js         Fastify, JWT, rate limit, CRUD
  src/config.js        MongoDB e REQUESTS_PER_MINUTE (90)
  test/api.test.js     login, token, RBAC, limite e CRUD

customers-mcp-template/
  getServiceToken.sh   curl + jq para obter tokens
  .vscode/mcp.json     servidor no editor (preencha SERVICE_TOKEN)
  src/index.ts         recusa subir sem SERVICE_TOKEN
  src/mcp/server.ts    tools, cinco prompts e resource
  src/mcp/prompts/     um prompt por tool
  src/infrastructure/customer-http-client.ts  Bearer + 401/403/429
  src/domain/errors.ts Unauthorized, Forbidden, RateLimit
```

## Scripts

API (`nodejs-fastify-mongodb-crud`):

| Script | Descrição |
|---|---|
| `npm run infra:up:db` | Sobe o MongoDB |
| `npm run dev` | API com watch (`DB_NAME=customers`) |
| `npm test` | Testes da API (`NODE_ENV=test`) |
| `npm run test:dev` | Testes em watch |

MCP (`customers-mcp-template`):

| Script | Descrição |
|---|---|
| `npm start` | Sobe o servidor stdio |
| `npm test` | Testes com cliente MCP |
| `npm run mcp:inspect` | Abre o MCP Inspector |
