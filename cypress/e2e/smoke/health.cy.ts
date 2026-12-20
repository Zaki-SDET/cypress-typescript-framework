import { buildOrder, orders } from '../../support/orders'

describe('Smoke | critical paths', () => {
  it('loads a usable checkout form', () => {
    cy.visit('/')
    cy.contains('h1', 'New order').should('be.visible')
    cy.byTestId('submit').should('be.visible').and('be.enabled')
  })

  it('accepts a valid order', () => {
    orders.create(buildOrder()).then(({ status, body }) => {
      expect(status).to.equal(201)
      expect(body).to.include({ status: 'open', totalCents: 1299 })
    })
  })
})
