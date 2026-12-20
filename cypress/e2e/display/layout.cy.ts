describe('Display | responsive checkout', () => {
  for (const [width, height] of [[320, 640], [768, 1024], [1440, 900]]) {
    it('keeps controls within the viewport at ' + width + 'px', () => {
      cy.viewport(width, height)
      cy.visit('/')
      cy.document().should(doc => {
        expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth)
      })
      cy.get('select, input, button').should('have.length', 3).each(control => {
        const rect = control[0].getBoundingClientRect()
        expect(rect.left).to.be.at.least(0)
        expect(rect.right).to.be.at.most(width)
        expect(rect.height).to.be.at.least(40)
      })
      cy.byTestId('submit').should('be.visible')
    })
  }
})
