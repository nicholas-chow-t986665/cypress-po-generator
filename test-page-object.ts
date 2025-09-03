/**
 * Page object for ListArea component
 */
export class ListArea {
  /**
   * Gets the main component element
   * @returns {Cypress.Chainable}
   */
  get(): Cypress.Chainable {
    return cy.get('.list-area');
  }
  
  /**
   * Gets the virtual encounters wrapper
   * @returns {Cypress.Chainable}
   */
  virtualEncountersWrap(): Cypress.Chainable {
    return this.get().find('.virtual-encounters-wrap');
  }
  
  /**
   * Gets the opened patients wrapper
   * @returns {Cypress.Chainable}
   */
  openedPatientsWrap(): Cypress.Chainable {
    return this.get().find('.opened-patients-wrap');
  }
  
  /**
   * Gets the workflow wrapper
   * @returns {Cypress.Chainable}
   */
  workflowWrap(): Cypress.Chainable {
    return this.get().find('.workflow-wrap');
  }
  
  /**
   * Clicks on the ListArea component
   * @returns {this} - For chaining
   */
  click(): this {
    this.get().click();
    return this;
  }
  
  /**
   * Verifies that the ListArea component is visible
   * @returns {this} - For chaining
   */
  verifyVisible(): this {
    this.get().should('be.visible');
    return this;
  }
}