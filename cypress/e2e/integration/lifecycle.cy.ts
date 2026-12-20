import { checkout } from '../../support/checkout'
import { buildOrder, orders, type Order } from '../../support/orders'

describe('Integration | browser, API and storage', () => {
  it('cancels the browser order without affecting a second customer', () => {
    orders.create(buildOrder()).its('body').as('control')
    cy.intercept('POST', '/api/orders').as('create')
    cy.visit('/')
    checkout.fill(buildOrder({ sku: 'NOTEBOOK', quantity: 4 }))
    checkout.submit()
    checkout.receipt().should('contain.text', '$30.00')
    cy.wait('@create').then(({ response }) => {
      expect(response?.statusCode).to.eq(201)
      const id = response!.body.id
      orders.cancel(id).its('status').should('eq', 200)
      orders.read(id).its('body').should('deep.include', { id, status: 'cancelled', totalCents: 3000 })
    })
    cy.get<Order>('@control').then(original => {
      orders.read(original.id).its('body').should('deep.equal', original)
    })
  })
})
