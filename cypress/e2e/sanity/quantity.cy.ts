import { checkout } from '../../support/checkout'

describe('Sanity | quantity correction', () => {
  it('allows a customer to correct a rejected quantity without reloading', () => {
    cy.visit('/')
    cy.intercept('POST', '/api/orders').as('save')
    cy.byTestId('quantity').clear().type('0')
    checkout.submit()
    cy.byTestId('quantity').should('match', ':invalid')
    cy.byTestId('quantity').clear().type('10').should('match', ':valid')
    checkout.submit()
    cy.wait('@save').its('request.body.quantity').should('eq', 10)
    checkout.receipt().should('contain.text', '$129.90')
    cy.get('@save.all').should('have.length', 1)
  })
})
