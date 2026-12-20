import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { pathToFileURL } from 'node:url'

const page = readFileSync(new URL('./index.html', import.meta.url))
const prices = new Map([['MUG', 1299], ['NOTEBOOK', 750]])

export function createApp() {
  // One in-memory store per server. Tests only touch orders they create.
  const orders = new Map()
  return createServer(async (req, res) => {
    const send = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(data))
    }
    if (req.url === '/' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      return res.end(page)
    }
    if (req.url === '/api/orders' && req.method === 'POST') {
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (body.length > 4096) return send(413, { code: 'BODY_TOO_LARGE' })
      }
      let input
      try { input = JSON.parse(body) }
      catch { return send(400, { code: 'INVALID_JSON' }) }
      const { sku, quantity } = input ?? {}
      if (!prices.has(sku)) return send(422, { code: 'UNKNOWN_SKU' })
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        return send(422, { code: 'INVALID_QUANTITY' })
      }
      const order = { id: randomUUID(), sku, quantity, totalCents: prices.get(sku) * quantity, status: 'open' }
      orders.set(order.id, order)
      return send(201, order)
    }
    const match = req.url.match(/^\/api\/orders\/([^/]+)(\/cancel)?$/)
    const order = match && orders.get(match[1])
    if (!order) return send(404, { code: 'NOT_FOUND' })
    if (req.method === 'GET' && !match[2]) return send(200, order)
    if (req.method === 'POST' && match[2]) {
      if (order.status === 'cancelled') return send(409, { code: 'ALREADY_CANCELLED' })
      order.status = 'cancelled'
      return send(200, order)
    }
    return send(405, { code: 'METHOD_NOT_ALLOWED' })
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(4173, '127.0.0.1', () => console.log('Demo at http://127.0.0.1:4173'))
}
