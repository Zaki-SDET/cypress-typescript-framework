import type { OrderInput } from './orders'

export const checkout = {
  fill({ sku, quantity }: OrderInput) {
    cy.byTestId('sku').select(sku)
    cy.byTestId('quantity').clear().type(String(quantity))
  },
  submit: () => cy.byTestId('submit').click(),
  receipt: () => cy.byTestId('receipt'),
  error: () => cy.byTestId('error')
}
