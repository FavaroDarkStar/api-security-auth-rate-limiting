# Ideia: Trazer prompts, resource e testes do módulo 5 para o customers MCP autenticado

**Projeto:** api-security-auth-rate-limiting (`customers-mcp-template`)
**Data:** 09/12/2026
**Status:** Aprovada para spec

## Problema

No módulo 5 o servidor MCP ganhou um prompt por tool, o resource `customers://api-info` passou a citar as cinco tools e os campos do cliente, e os testes das tools passaram a criar um cliente único e reler depois de get, update e delete.

O módulo 6 já tem JWT, service token e rate limiting. O MCP já chama a API com `SERVICE_TOKEN` e trata 401/403/429. As tools já estão no singular (`create_customer`). O que não veio daquele incremento:

- Só existe `find_customer_prompt`. Quatro tools ficam sem prompt.
- O nome `find_customer_prompt` não bate com a tool `get_customer`.
- O teste em `tests/prompts/findCustomer.ts` não termina em `.test.ts`, então `npm test` não o executa.
- O resource descreve os endpoints REST, mas não nomeia as tools MCP.
- Os testes de tools compartilham `createdId` entre casos e usam o prefixo `Test MCP User`, que colide se a suíte rodar de novo.

## Como poderíamos

**Como poderíamos trazer o complemento do módulo 5 (um prompt por tool, resource que cita as tools, testes de get/update/delete que relêem o cliente) sem desfazer a autenticação, o RBAC e o rate limit deste módulo?**

## Decisões alinhadas

| Tópico | Decisão |
|--------|---------|
| Arquivos | Manter kebab-case do módulo 6 (`get-customer.ts`, não `getCustomer.ts`) |
| Prompts | Um por tool, em inglês, no formato já usado em `findCustomer.ts` |
| Prompt de busca | `get_customer_prompt`, no nome da tool |
| Resources | Só `customers://api-info`. Description atual permanece. O corpo ganha os nomes das cinco tools |
| Testes de prompt/resource | Sobe o MCP com token dummy; não pedem service token na API |
| Testes de tools | Cliente único por caso; busca por `_id`, telefone e pedaço do nome; relêem depois de update e delete |
| Auth deste módulo | Permanecem os casos de token inválido, id inválido e rate limit |
| Fora | Alterar a API Fastify. Resource novo. Renomear arquivos das tools |

## Variação escolhida

Portar o complemento do módulo 5 para os nomes e a pasta atuais, e deixar os testes de segurança da aula 6 no mesmo arquivo de tools.
