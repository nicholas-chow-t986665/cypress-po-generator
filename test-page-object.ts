/**
 * Page object for TestComponent component
 */
export class TestComponent {
  /**
   * Gets the main component element
   * @returns {Cypress.Chainable}
   */
  get(): Cypress.Chainable {
    return cy.get('#test-component');
  }
  
  /**
   * Element with ID test-component
   * @returns {Cypress.Chainable}
   */
  getTestComponent(): Cypress.Chainable {
    return this.get().find('#test-component');
  }

  /**
   * Element with ID test-header
   * @returns {Cypress.Chainable}
   */
  getTestHeader(): Cypress.Chainable {
    return this.get().find('#test-header');
  }

  /**
   * Clicks on the TestComponent component
   * @returns {this} - For chaining
   */
  click(): this {
    this.get().click();
    return this;
  }

  /**
   * Verifies that the TestComponent component is visible
   * @returns {this} - For chaining
   */
  verifyVisible(): this {
    this.get().should('be.visible');
    return this;
  }

  /**
   * Element with ID update-stock
   * @returns {Cypress.Chainable}
   */
  getUpdateStock(): Cypress.Chainable {
    return this.get().find('#update-stock');
  }

  /**
   * Element with attribute data-testid="update-stock"
   * @returns {Cypress.Chainable}
   */
  getDataTestidUpdateStock(): Cypress.Chainable {
    return this.get().find('[data-testid="update-stock"]');
  }

  /**
   * Element with test ID "update-stock"
   * @returns {Cypress.Chainable}
   */
  getUpdateStock1(): Cypress.Chainable {
    return this.get().find('[data-testid="update-stock"]');
  }

  /**
   * Element with ID update-stock-form
   * @returns {Cypress.Chainable}
   */
  getUpdateStockForm(): Cypress.Chainable {
    return this.get().find('#update-stock-form');
  }

  /**
   * Element with ID new-quantity
   * @returns {Cypress.Chainable}
   */
  getNewQuantity(): Cypress.Chainable {
    return this.get().find('#new-quantity');
  }

  /**
   * Element with ID update-stock-button
   * @returns {Cypress.Chainable}
   */
  getUpdateStockButton(): Cypress.Chainable {
    return this.get().find('#update-stock-button');
  }

  /**
   * Element with attribute data-testid="update-stock-form"
   * @returns {Cypress.Chainable}
   */
  getDataTestidUpdateStockForm(): Cypress.Chainable {
    return this.get().find('[data-testid="update-stock-form"]');
  }

  /**
   * Element with attribute data-testid="new-quantity"
   * @returns {Cypress.Chainable}
   */
  getDataTestidNewQuantity(): Cypress.Chainable {
    return this.get().find('[data-testid="new-quantity"]');
  }

  /**
   * Element with attribute data-testid="update-stock-button"
   * @returns {Cypress.Chainable}
   */
  getDataTestidUpdateStockButton(): Cypress.Chainable {
    return this.get().find('[data-testid="update-stock-button"]');
  }

  /**
   * Element with test ID "update-stock-form"
   * @returns {Cypress.Chainable}
   */
  getUpdateStockForm1(): Cypress.Chainable {
    return this.get().find('[data-testid="update-stock-form"]');
  }

  /**
   * Element with test ID "new-quantity"
   * @returns {Cypress.Chainable}
   */
  getNewQuantity1(): Cypress.Chainable {
    return this.get().find('[data-testid="new-quantity"]');
  }

  /**
   * Element with test ID "update-stock-button"
   * @returns {Cypress.Chainable}
   */
  getUpdateStockButton1(): Cypress.Chainable {
    return this.get().find('[data-testid="update-stock-button"]');
  }
}