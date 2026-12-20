export interface OrderInput {
  sku: 'MUG' | 'NOTEBOOK'
  quantity: number
}

export interface Order extends OrderInput {
  id: string
  totalCents: number
  status: 'open' | 'cancelled'
}

export const buildOrder = (overrides: Partial<OrderInput> = {}): OrderInput => ({
  sku: 'MUG', quantity: 1, ...overrides
})

const url = '/api/orders'

export const orders = {
  create: (body: OrderInput) => cy.request<Order>('POST', url, body),
  read: (id: string) => cy.request<Order>(url + '/' + id),
  cancel: (id: string) => cy.request<Order>('POST', url + '/' + id + '/cancel', {}),
  // Only negative cases opt out of Cypress's HTTP failure handling.
  rejection: (body: Record<string, unknown>) =>
    cy.request<{ code: string }>({ method: 'POST', url, body, failOnStatusCode: false })
}
