import { buildOrder, orders } from '../../support/orders'

describe('Order API | pricing and state transitions', () => {
  for (const [quantity, totalCents] of [[1, 1299], [10, 12990]]) {
    it('persists a server-priced order at quantity ' + quantity, () => {
      const input = buildOrder({ quantity })
      orders.create(input).then(({ status, body, headers }) => {
        expect(status).to.equal(201)
        expect(headers['content-type']).to.include('application/json')
        expect(body.id).to.match(/^[a-f0-9-]{36}$/)
        expect(body).to.deep.equal({ ...input, id: body.id, totalCents, status: 'open' })
        orders.read(body.id).its('body').should('deep.equal', body)
      })
    })
  }

  it('rejects a duplicate cancellation and preserves the cancelled state', () => {
    orders.create(buildOrder()).then(({ body: order }) => {
      orders.cancel(order.id).its('body.status').should('eq', 'cancelled')
      cy.request({
        method: 'POST', url: '/api/orders/' + order.id + '/cancel', failOnStatusCode: false
      }).then(response => {
        expect(response.status).to.equal(409)
        expect(response.body).to.deep.equal({ code: 'ALREADY_CANCELLED' })
      })
      orders.read(order.id).its('body').should('deep.equal', { ...order, status: 'cancelled' })
    })
  })

  it('returns a structured error for a missing order', () => {
    cy.request({ url: '/api/orders/missing', failOnStatusCode: false }).then(response => {
      expect(response.status).to.equal(404)
      expect(response.body.code).to.equal('NOT_FOUND')
    })
  })
})

describe('Order API | input validation', () => {
  const invalid = [
    { quantity: 0 }, { quantity: 11 }, { quantity: 1.5 }, { quantity: '2' }, { quantity: null }
  ]
  for (const input of invalid) {
    it('rejects quantity ' + JSON.stringify(input.quantity), () => {
      orders.rejection({ sku: 'MUG', ...input }).then(({ status, body }) => {
        expect(status).to.equal(422)
        expect(body.code).to.equal('INVALID_QUANTITY')
      })
    })
  }

  it('rejects unknown products', () => {
    orders.rejection({ sku: 'RETIRED', quantity: 1 }).then(({ status, body }) => {
      expect(status).to.equal(422)
      expect(body.code).to.equal('UNKNOWN_SKU')
    })
  })
})
