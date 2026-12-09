# Spec: Prompts, resource e testes do módulo 5 no MCP autenticado

**Projeto:** api-security-auth-rate-limiting (`customers-mcp-template`)
**Stack:** Node.js v24.14.0 · TypeScript nativo · `@modelcontextprotocol/sdk` · Zod 4 · API Fastify com JWT/service token em `http://localhost:9999/v1`
**Data:** 2026-12-09
**Status:** Pronta para plano

**Ideia de origem:** `ideas/customers-mcp/prompts-resources-e-testes-do-modulo-5.md`

---

## Objetivo

Trazer para este módulo o complemento feito no MCP do módulo 5: um prompt por tool, resource que cita as tools e os campos do cliente, e testes de tools que comprovam o efeito na API. Autenticação, RBAC e rate limiting da aula 6 permanecem.

---

## Contexto

### O que o módulo 6 já tem

| Capacidade | Nome | Arquivo |
|---|---|---|
| Tool | `list_customers` | `src/mcp/tools/list-customers.ts` |
| Tool | `create_customer` | `src/mcp/tools/create-customer.ts` |
| Tool | `get_customer` | `src/mcp/tools/get-customer.ts` |
| Tool | `update_customer` | `src/mcp/tools/update-customer.ts` |
| Tool | `delete_customer` | `src/mcp/tools/delete-customer.ts` |
| Prompt | `find_customer_prompt` | `src/mcp/prompts/findCustomer.ts` |
| Resource | `customers://api-info` | `src/mcp/resources/api-info.ts` |

O HTTP client envia `Authorization: Bearer`. 401/403/429 viram erros de domínio. `index.ts` recusa subir sem `SERVICE_TOKEN`. Os testes de tools já cobrem token inválido, id inválido e rate limit.

### O que o módulo 5 acrescentou e ainda falta aqui

- `list_customers_prompt`, `create_customer_prompt`, `get_customer_prompt`, `update_customer_prompt`, `delete_customer_prompt`
- Resource com URL, cinco tools e `_id` / `name` / `phone`
- Testes de tools com nome único, get por `_id`/telefone/fragmento, reler depois de update e delete

### Artefatos reutilizáveis

| Artefato | Uso |
|---|---|
| `findCustomer.ts` | Formato de `registerPrompt` |
| `CustomerQuerySchema`, `CustomerUpdateSchema` | Args de get e update |
| `tests/helpers.ts` | `createTestClient(serviceToken)` e `getServiceToken()` |
| Tools e erros 401/403/429 | Não mexer, só consumir |
| `06-your-legacy-api-as-mcp/customers-mcp-template` | Texto dos prompts e forma dos testes |

---

## Escopo

### Dentro

**Prompts** (kebab-case, um arquivo em `src/mcp/prompts/`):

| Prompt | Arquivo | Argumentos | A mensagem cita |
|---|---|---|---|
| `list_customers_prompt` | `list-customers.ts` | nenhum | `list_customers` |
| `create_customer_prompt` | `create-customer.ts` | `name`, `phone` | `create_customer` |
| `get_customer_prompt` | `get-customer.ts` | query opcional | `get_customer` |
| `update_customer_prompt` | `update-customer.ts` | `CustomerUpdateSchema` | `update_customer` |
| `delete_customer_prompt` | `delete-customer.ts` | `_id` | `delete_customer` |

Remover `find_customer_prompt` e `findCustomer.ts`.

**Resource**

- Continua `customers://api-info`.
- Description atual permanece.
- O corpo inclui a URL base, as cinco tools e `_id`, `name`, `phone`. Os endpoints REST que já estão no texto podem ficar.

**Testes**

- Um `*.test.ts` por prompt. Token dummy. Sem `getServiceToken`.
- Resource: lista URI + description; lê o corpo (URL, tools, campos). Token dummy.
- Tools: cada caso cria cliente com `randomUUID`; get por `_id`, telefone e fragmento do nome; update e delete relêem. Permanecem token inválido, id inválido e rate limit.

**README da raiz**

- Tabela com os cinco prompts.
- Seção dizendo que o complemento do módulo 5 veio para este projeto.

### Fora

- Alterar `nodejs-fastify-mongodb-crud`.
- Resource novo.
- Renomear arquivos das tools.
- Caminhos de erro de prompt.
- Commit de tokens em `.cursor/`.

---

## Requisitos Funcionais

| ID | Requisito | Prioridade |
|----|-----------|------------|
| RF01 | Não existe `find_customer_prompt`. Existe `get_customer_prompt` citando `get_customer` | Must |
| RF02 | Existem os quatro prompts das outras tools, cada um citando só a própria tool | Must |
| RF03 | Os cinco prompts estão em `server.ts` | Must |
| RF04 | Description de `customers://api-info` permanece | Must |
| RF05 | O corpo inclui `http://localhost:9999/v1`, as cinco tools e `_id`, `name`, `phone` | Must |
| RF06 | Testes de prompt e resource não chamam `getServiceToken` | Must |
| RF07 | Teste de create guarda `id` e `message` | Must |
| RF08 | Get por `_id`, telefone e fragmento único devolve o mesmo cliente | Must |
| RF09 | Depois do update, get por `_id` vê nome e telefone novos | Must |
| RF10 | Depois do delete, get por `_id` devolve `customer` nulo | Must |
| RF11 | Listagem contém o `_id` criado naquele caso | Must |
| RF12 | Permanecem testes de token inválido, id inválido e rate limit | Must |
| RF13 | README da raiz lista os cinco prompts e explica a origem no módulo 5 | Must |

---

## Requisitos Não-Funcionais

| ID | Requisito | Métrica |
|----|-----------|---------|
| RN01 | Arquivos novos em kebab-case | `src/mcp/prompts/*.ts` e `tests/prompts/*.test.ts` |
| RN02 | Prompts em inglês, só mensagem, sem HTTP | Testes de prompt com token dummy |
| RN03 | Zod 4 como o restante do pacote (`import z from "zod"`) | Sem `zod/v3` |
| RN04 | Tools de integração contra a API real com service token de admin | `getServiceToken()` só em `tests/tools` |

---

## Critérios de Aceite

- [ ] `listPrompts` contém os cinco nomes novos e não contém `find_customer_prompt`.
- [ ] `getPrompt` de cada um cita a tool correspondente; create/update/delete incluem o JSON dos args.
- [ ] `listResources` devolve a description atual de `customers://api-info`.
- [ ] `readResource` contém URL, cinco tools e os três campos.
- [ ] `npm test` na pasta MCP passa com a API no ar.
- [ ] README descreve o complemento vindo do módulo 5.

---

## Boundaries

| Sempre fazer | Perguntar antes | Nunca fazer |
|---|---|---|
| Kebab-case | Mudar a description do resource | Commitar `.cursor/` ou token |
| Manter testes de 401/429 da aula | Tratar 403 de member nas tools | Alterar a API Fastify |
| Token dummy em prompt/resource | | Usar prefixo `Test MCP User` na busca por nome |

---

## Próximo passo

Plano em `plan.md`.
