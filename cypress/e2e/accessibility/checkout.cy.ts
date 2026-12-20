import axe from 'axe-core'
import { checkout } from '../../support/checkout'

function scan() {
  cy.document().then(doc => {
    const script = doc.createElement('script')
    script.textContent = axe.source
    doc.head.appendChild(script)
    const win = doc.defaultView as unknown as Window & { axe: typeof axe }
    return win.axe.run(doc, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
    })
  }).then(results => {
    const issues = results.violations.map(v => ({
      rule: v.id, targets: v.nodes.map(node => node.target), help: v.helpUrl
    }))
    expect(issues, 'automated WCAG A/AA violations').to.deep.equal([])
  })
}

describe('Accessibility | checkout', () => {
  beforeEach(() => cy.visit('/'))

  it('scans the default form', () => {
    scan()
  })

  it('announces a failed submission and scans the error state', () => {
    cy.intercept('POST', '/api/orders', { statusCode: 503, fixture: 'unavailable.json' })
    checkout.submit()
    cy.get('[role="alert"]').should('be.visible').and('contain.text', 'Please try again')
    scan()
  })

  it('supports keyboard-only submission from the first control', () => {
    cy.byTestId('sku').focus()
    cy.press(Cypress.Keyboard.Keys.TAB)
    cy.focused().should('have.attr', 'data-cy', 'quantity')
    cy.press(Cypress.Keyboard.Keys.TAB)
    cy.focused().should('have.attr', 'data-cy', 'submit')
    cy.press(Cypress.Keyboard.Keys.ENTER)
    checkout.receipt().should('contain.text', '$12.99')
  })
})
