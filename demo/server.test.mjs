import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createApp } from './server.mjs'

test('independent orders and malformed input', async t => {
  const server = createApp().listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const url = 'http://127.0.0.1:' + server.address().port + '/api/orders'
  const post = body => fetch(url, { method: 'POST', body })
  assert.equal((await post('{')).status, 400)
  assert.equal((await post('x'.repeat(4097))).status, 413)
  const create = async () => (await post(JSON.stringify({ sku: 'MUG', quantity: 2 }))).json()
  const [first, second] = await Promise.all([create(), create()])
  assert.notEqual(first.id, second.id)
  assert.equal(first.totalCents, 2598)
  assert.equal((await fetch(url + '/' + first.id + '/cancel', { method: 'POST' })).status, 200)
  assert.deepEqual(await (await fetch(url + '/' + second.id)).json(), second)
})
