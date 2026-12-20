import http from 'k6/http'
import { check, sleep } from 'k6'
import { Trend } from 'k6/metrics'

const lifecycle = new Trend('order_lifecycle_ms', true)
const base = 'http://127.0.0.1:4173/api/orders'
const load = __ENV.PROFILE === 'load'

export const options = {
  ...(load ? { stages: [
    { duration: '10s', target: 5 },
    { duration: '30s', target: 5 },
    { duration: '10s', target: 0 }
  ] } : { vus: 1, iterations: 5 }),
  thresholds: {
    checks: ['rate==1'],
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
    order_lifecycle_ms: ['p(95)<1200'],
    iterations: ['count>0']
  },
  systemTags: ['method', 'status', 'name', 'scenario', 'error_code']
}

function data(res) {
  try { return res.json() || {} } catch { return {} }
}

export default function () {
  const start = Date.now()
  const created = http.post(base, JSON.stringify({ sku: 'MUG', quantity: 2 }), {
    headers: { 'Content-Type': 'application/json' }, tags: { name: 'create order' }
  })
  const order = data(created)
  if (!check(created, {
    'created with ID': r => r.status === 201 && !!order.id,
    'total is correct': () => order.totalCents === 2598
  })) { sleep(1); return }

  const url = base + '/' + encodeURIComponent(order.id)
  const read = http.get(url, { tags: { name: 'read order' } })
  check(read, {
    'same order persisted': r => r.status === 200 && data(r).id === order.id && data(r).status === 'open'
  })
  const cancel = http.post(url + '/cancel', null, { tags: { name: 'cancel order' } })
  check(cancel, {
    'order cancelled': r => r.status === 200 && data(r).status === 'cancelled'
  })
  lifecycle.add(Date.now() - start)
  sleep(0.5)
}
