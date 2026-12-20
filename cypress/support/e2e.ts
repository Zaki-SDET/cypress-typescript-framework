export {}

declare global {
  namespace Cypress {
    interface Chainable {
      byTestId(id: string): Chainable<JQuery<HTMLElement>>
    }
  }
}

Cypress.Commands.add('byTestId', (id: string) => cy.get<HTMLElement>('[data-cy="' + id + '"]'))
