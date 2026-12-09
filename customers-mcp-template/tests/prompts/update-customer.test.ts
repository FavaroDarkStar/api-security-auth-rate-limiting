import { describe, it, after, before } from 'node:test'
import assert from 'node:assert'
import { createTestClient } from '../helpers.ts'
import { Client } from '@modelcontextprotocol/sdk/client'

describe('update_customer_prompt', () => {
  let client: Client

  before(async () => {
    client = await createTestClient()
  })

  after(async () => {
    await client.close()
  })

  it('should cite update_customer and include _id, name and phone', async () => {
    const result = await client.getPrompt({
      name: 'update_customer_prompt',
      arguments: { _id: 'abc123', name: 'Ana', phone: '111' },
    })
    const text = result.messages[0].content
    assert.ok('text' in text && text.text.includes('update_customer'), 'Prompt should reference the update_customer tool')
    assert.ok('text' in text && text.text.includes('abc123'), 'Prompt should include the _id')
    assert.ok('text' in text && text.text.includes('Ana'), 'Prompt should include the name')
    assert.ok('text' in text && text.text.includes('111'), 'Prompt should include the phone')
  })
})
