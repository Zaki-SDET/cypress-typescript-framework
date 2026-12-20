import { checkout } from '../../support/checkout'
import { buildOrder, orders } from '../../support/orders'

describe('Checkout | browser to API', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('displays the server total and persists the submitted product', () => {
    const input = buildOrder({ sku: 'NOTEBOOK', quantity: 3 })
    cy.intercept('POST', '/api/orders').as('place')
    checkout.fill(input)
    checkout.submit()
    cy.wait('@place').then(({ request, response }) => {
      expect(request.body).to.deep.equal(input)
      expect(response?.statusCode).to.equal(201)
      orders.read(response!.body.id).its('body').should('deep.include', { ...input, totalCents: 2250 })
    })
    checkout.receipt().should('have.text', 'Order confirmed · $22.50')
    checkout.error().should('be.empty')
  })

  it('recovers from a single 503 without losing the form', () => {
    cy.intercept('POST', '/api/orders').as('retry')
    cy.intercept({ method: 'POST', url: '/api/orders', times: 1 }, {
      statusCode: 503, fixture: 'unavailable.json'
    }).as('outage')
    checkout.fill(buildOrder({ quantity: 2 }))
    checkout.submit()
    cy.wait('@outage').its('response.statusCode').should('eq', 503)
    checkout.error().should('be.visible').and('contain.text', 'Please try again')
    checkout.receipt().should('be.empty')
    cy.byTestId('quantity').should('have.value', '2')
    checkout.submit()
    cy.wait('@retry').its('response.statusCode').should('eq', 201)
    checkout.receipt().should('contain.text', '$25.98')
    checkout.error().should('be.empty')
  })

  it('blocks out-of-range quantities on mobile', () => {
    cy.viewport(390, 844)
    checkout.fill(buildOrder({ quantity: 11 }))
    checkout.submit()
    cy.byTestId('quantity').should('match', ':invalid')
    checkout.receipt().should('be.empty')
  })
})
