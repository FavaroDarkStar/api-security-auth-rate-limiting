# @favaro/ew-customers-mcp

Template original de Erick Wendel, modificado por Favaro.

Servidor MCP deste repositório de estudos. A visão do módulo 6, da API autenticada e de como subir os dois projetos está no [README da raiz](../README.md).

Servidor local, em stdio, que expõe o CRUD de clientes da API em `http://localhost:9999/v1` com `SERVICE_TOKEN`.

| Capacidade | Nome |
|---|---|
| Tool | `list_customers` |
| Tool | `create_customer` |
| Tool | `get_customer` |
| Tool | `update_customer` |
| Tool | `delete_customer` |
| Resource | `customers://api-info` |
| Prompt | `list_customers_prompt` |
| Prompt | `create_customer_prompt` |
| Prompt | `get_customer_prompt` |
| Prompt | `update_customer_prompt` |
| Prompt | `delete_customer_prompt` |

A API precisa estar no ar, e o processo precisa de `SERVICE_TOKEN`, antes de `npm start`, `npm test` (tools) ou `npm run mcp:inspect`. Os testes de prompt e de resource usam um token dummy.

```bash
npm install
npm test
```

No editor, a pasta já traz `.vscode/mcp.json` com o servidor `customers-mcp`. Preencha o token; não commite valor real.
