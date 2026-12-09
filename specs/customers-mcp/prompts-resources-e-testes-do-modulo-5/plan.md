# Plano: Prompts, resource e testes do módulo 5 no MCP autenticado

**Spec:** `specs/customers-mcp/prompts-resources-e-testes-do-modulo-5/about.md`
**Data:** 2026-12-09
**Status:** Pronto para implementação

---

## Resumo

| Métrica | Valor |
|---------|-------|
| Tarefas | 8 |
| RFs | RF01–RF13 |

**Fora:** API Fastify, resource novo, tokens no Git.

```text
T01 prompts ─→ T02 server.ts ─→ T04 testes prompt
T03 resource ─→ T05 teste resource
T06 testes tools (independente de T01, depois de T02 se nomes mudarem)
T07 README
T08 verificação npm test
```

---

## T01: Cinco prompts

Criar `list-customers.ts`, `create-customer.ts`, `get-customer.ts`, `update-customer.ts`, `delete-customer.ts` em `src/mcp/prompts/`. Remover `findCustomer.ts`. Zod 4. Mensagens iguais às do módulo 5.

## T02: `server.ts`

Registrar os cinco prompts. Sem `registerFindCustomerPrompt`.

## T03: Resource

Manter description. Incluir no corpo as cinco tools (URL e campos já existem).

## T04: Testes de prompt

Um `tests/prompts/*.test.ts` por prompt. `createTestClient('prompt-test-token')`. Apagar `tests/prompts/findCustomer.ts`.

## T05: Teste do resource

Description atual + leitura do corpo. Token dummy.

## T06: Testes de tools

`uniqueCustomer()`; create/list/get/update/delete no padrão do módulo 5; manter os três casos de segurança.

## T07: README da raiz

Cinco prompts na tabela. Seção “O que veio do módulo 5”.

## T08: `npm test` em `customers-mcp-template`

API em `localhost:9999`. Falha zero.
