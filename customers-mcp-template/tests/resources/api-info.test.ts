import { describe, it, after, before } from 'node:test'
import assert from 'node:assert'
import { createTestClient } from '../helpers.ts'
import { Client } from '@modelcontextprotocol/sdk/client'

const RESOURCE_DESCRIPTION = 'Describes the Customers REST API that this MCP server wraps.'

describe('Customer Resources', () => {
  let client: Client

  before(async () => {
    client = await createTestClient()
  })

  after(async () => {
    await client.close()
  })

  it('should list the customers://api-info resource', async () => {
    const { resources } = await client.listResources()
    const info = resources.find(r => r.uri === 'customers://api-info')
    assert.ok(info, 'customers://api-info resource should be listed')
    assert.strictEqual(info.description, RESOURCE_DESCRIPTION)
  })

  it('should read the customers://api-info resource', async () => {
    const result = await client.readResource({ uri: 'customers://api-info' })
    const content = result.contents[0]
    assert.ok(content, 'Resource should have content')
    assert.ok('text' in content, 'Resource should return text')
    if (!('text' in content)) return

    for (const expected of [
      'http://localhost:9999/v1',
      'list_customers',
      'create_customer',
      'get_customer',
      'update_customer',
      'delete_customer',
      '_id',
      'name',
      'phone',
    ]) {
      assert.ok(content.text.includes(expected), `Resource text should include ${expected}`)
    }
  })
})
