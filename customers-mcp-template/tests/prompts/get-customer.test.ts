import { describe, it, after, before } from 'node:test'
import assert from 'node:assert'
import { createTestClient } from '../helpers.ts'
import { Client } from '@modelcontextprotocol/sdk/client'

describe('get_customer_prompt', () => {
  let client: Client

  before(async () => {
    client = await createTestClient()
  })

  after(async () => {
    await client.close()
  })

  it('should cite get_customer and include the query', async () => {
    const result = await client.getPrompt({
      name: 'get_customer_prompt',
      arguments: { name: 'John' },
    })
    const text = result.messages[0].content
    assert.ok('text' in text && text.text.includes('get_customer'), 'Prompt should reference the get_customer tool')
    assert.ok('text' in text && text.text.includes('John'), 'Prompt should include the query')
    assert.ok('text' in text && !text.text.includes('find_customer_prompt'), 'Old prompt name should be gone')
  })
})
