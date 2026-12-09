import { describe, it, afterEach, beforeEach } from 'node:test'
import assert from 'node:assert'
import { randomUUID } from 'node:crypto'
import { createTestClient, getServiceToken } from '../helpers.ts'
import { Client } from '@modelcontextprotocol/sdk/client'
import type { Customer, CustomerMutation, CustomerUpdate } from '../../src/domain/customer.ts'

type CustomerResult = { structuredContent: { customer?: Customer | null, isError?: boolean, message?: string } }
type CustomersResult = { structuredContent: { customers?: Customer[], isError?: boolean, message?: string } }
type MutationToolResult = { structuredContent: CustomerMutation }

function uniqueCustomer() {
  const token = randomUUID().slice(0, 8)
  return {
    name: `MCP Plan ${token}`,
    phone: `9${token}`,
    fragment: token,
  }
}

function sameId(customer: Customer | null | undefined, id: string) {
  if (!customer) return false
  const value = customer._id ?? (customer as Customer & { id?: string }).id
  return value != null && String(value) === id
}

describe('Customer Tools', () => {
  let client: Client

  beforeEach(async () => {
    const serviceToken = await getServiceToken()
    client = await createTestClient(serviceToken)
  })

  afterEach(async () => {
    await client.close()
  })

  async function create(customer: { name: string, phone: string }) {
    const result = await client.callTool({
      name: 'create_customer',
      arguments: customer,
    }) as unknown as MutationToolResult

    assert.ok(result.structuredContent.id, 'Should contain id')
    assert.ok(result.structuredContent.message, 'Should contain message')
    return result.structuredContent.id as string
  }

  it('should list a created customer by _id', async () => {
    const customer = uniqueCustomer()
    const id = await create(customer)

    const result = await client.callTool({
      name: 'list_customers',
      arguments: {},
    }) as unknown as CustomersResult

    assert.ok(Array.isArray(result.structuredContent.customers), 'Should return an array of customers')
    assert.ok(
      result.structuredContent.customers?.some(item => sameId(item, id)),
      'Should include the created customer',
    )
  })

  it('should create and get a customer by _id, phone and name fragment', async () => {
    const customer = uniqueCustomer()
    const id = await create(customer)

    const byId = await client.callTool({
      name: 'get_customer',
      arguments: { _id: id },
    }) as unknown as CustomerResult

    assert.ok(sameId(byId.structuredContent.customer, id), 'Should return the created customer')
    assert.strictEqual(byId.structuredContent.customer?.name, customer.name)
    assert.strictEqual(byId.structuredContent.customer?.phone, customer.phone)

    const byPhone = await client.callTool({
      name: 'get_customer',
      arguments: { phone: customer.phone },
    }) as unknown as CustomerResult

    assert.ok(sameId(byPhone.structuredContent.customer, id), 'Should find the customer by phone')

    const byName = await client.callTool({
      name: 'get_customer',
      arguments: { name: customer.fragment },
    }) as unknown as CustomerResult

    assert.ok(sameId(byName.structuredContent.customer, id), 'Should find the customer by a unique name fragment')
  })

  it('should update a customer and read the new fields', async () => {
    const customer = uniqueCustomer()
    const id = await create(customer)
    const updated = {
      _id: id,
      name: `MCP Plan Updated ${customer.fragment}`,
      phone: `8${customer.fragment}`,
    }

    const result = await client.callTool({
      name: 'update_customer',
      arguments: updated as unknown as CustomerUpdate,
    }) as unknown as MutationToolResult

    assert.ok(result.structuredContent.message, 'Should contain message')
    assert.strictEqual(result.structuredContent.id, id)

    const fetched = await client.callTool({
      name: 'get_customer',
      arguments: { _id: id },
    }) as unknown as CustomerResult

    assert.strictEqual(fetched.structuredContent.customer?.name, updated.name)
    assert.strictEqual(fetched.structuredContent.customer?.phone, updated.phone)
  })

  it('should delete a customer and get null by _id', async () => {
    const customer = uniqueCustomer()
    const id = await create(customer)

    const result = await client.callTool({
      name: 'delete_customer',
      arguments: { _id: id },
    }) as unknown as MutationToolResult

    assert.strictEqual(
      result.structuredContent.message,
      `User ${id} deleted!`,
      'Should show deleted message',
    )
    assert.strictEqual(result.structuredContent.id, id)

    const fetched = await client.callTool({
      name: 'get_customer',
      arguments: { _id: id },
    }) as unknown as CustomerResult

    assert.equal(fetched.structuredContent.customer, null)
  })

  it('should return isError when deleting with an invalid id', async () => {
    const result = await client.callTool({
      name: 'delete_customer',
      arguments: { _id: 'not-a-valid-id' },
    }) as unknown as CustomerResult

    assert.ok(result.structuredContent.isError, 'Should return isError: true for invalid id')
    assert.strictEqual(
      result.structuredContent.message,
      'Failed to delete customer. Error: HTTP 400 - Bad Request - {"message":"the id is invalid!","id":"not-a-valid-id"}',
    )
  })

  it('should return isError when service token is invalid (list_customers)', async () => {
    const unauthClient = await createTestClient('invalid-token-that-does-not-exist')
    try {
      const result = await unauthClient.callTool({
        name: 'list_customers',
        arguments: {},
      }) as unknown as CustomersResult

      assert.strictEqual(result.structuredContent.isError, true, 'Should return isError: true for invalid token')
      assert.ok(
        result.structuredContent.message!.toLowerCase().includes('unauthorized'),
        `Error message should mention "unauthorized", got: ${result.structuredContent.message}`,
      )
    } finally {
      await unauthClient.close()
    }
  })

  it('should reach rate limit', async () => {
    let result: CustomersResult = { structuredContent: { isError: false, message: '' } }
    const maxAttempts = 100
    for (let index = 0; index < maxAttempts; index++) {
      result = await client.callTool({
        name: 'list_customers',
        arguments: {},
      }) as unknown as CustomersResult

      if (result.structuredContent.isError) {
        break
      }
    }

    assert.ok(result.structuredContent.isError, 'Should return isError: true for rate limit exceeded')
    assert.strictEqual(
      result.structuredContent.message,
      'Failed to list customers. Error: Rate limit exceeded. Please try again later.',
    )
  })
})
