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


/**
   * Gets the items in the "Active Virtual Visits" list
   * @returns {Cypress.Chainable}
   */
  getActiveVirtualVisitsItems(): Cypress.Chainable {
    return this.get().contains("Active Virtual Visits").closest('.respondent-list').find('.item-list > li');
  }

/**
   * Checks if the "Active Virtual Visits" list is empty
   * @returns {Cypress.Chainable<boolean>}
   */
  isActiveVirtualVisitsEmpty(): Cypress.Chainable<boolean> {
    return this.get().contains("Active Virtual Visits")
      .closest('.respondent-list')
      .find('.item-list > li')
      .should('have.length.gte', 0)
      .then($items => $items.length === 0);
  }

/**
   * Checks if the "Active Virtual Visits" list is visible
   * @returns {Cypress.Chainable<boolean>}
   */
  isActiveVirtualVisitsVisible(): Cypress.Chainable<boolean> {
    return this.get().contains("Active Virtual Visits")
      .closest('.respondent-list')
      .should('exist')
      .then($list => $list.css('display') !== 'none');
  }

/**
   * Gets the items in the "Upcoming Virtual Visits" list
   * @returns {Cypress.Chainable}
   */
  getUpcomingVirtualVisitsItems(): Cypress.Chainable {
    return this.get().contains("Upcoming Virtual Visits").closest('.respondent-list').find('.item-list > li');
  }

/**
   * Checks if the "Upcoming Virtual Visits" list is empty
   * @returns {Cypress.Chainable<boolean>}
   */
  isUpcomingVirtualVisitsEmpty(): Cypress.Chainable<boolean> {
    return this.get().contains("Upcoming Virtual Visits")
      .closest('.respondent-list')
      .find('.item-list > li')
      .should('have.length.gte', 0)
      .then($items => $items.length === 0);
  }

/**
   * Checks if the "Upcoming Virtual Visits" list is visible
   * @returns {Cypress.Chainable<boolean>}
   */
  isUpcomingVirtualVisitsVisible(): Cypress.Chainable<boolean> {
    return this.get().contains("Upcoming Virtual Visits")
      .closest('.respondent-list')
      .should('exist')
      .then($list => $list.css('display') !== 'none');
  }

/**
   * Interacts with the .virtual-encounters-wrap container
   * @returns {this} - For chaining
   */
  interactVirtualEncounters(): this {
    this.get().find('.virtual-encounters-wrap').click();
    return this;
  }

/**
   * Gets all elements within the .virtual-encounters-wrap container
   * @returns {Cypress.Chainable}
   */
  getVirtualEncountersElements(): Cypress.Chainable {
    return this.get().find('.virtual-encounters-wrap > *');
  }

/**
   * Interacts with the .opened-patients-wrap container
   * @returns {this} - For chaining
   */
  interactOpenedPatients(): this {
    this.get().find('.opened-patients-wrap').click();
    return this;
  }

/**
   * Gets all elements within the .opened-patients-wrap container
   * @returns {Cypress.Chainable}
   */
  getOpenedPatientsElements(): Cypress.Chainable {
    return this.get().find('.opened-patients-wrap > *');
  }

/**
   * Interacts with the .workflow-wrap container
   * @returns {this} - For chaining
   */
  interactWorkflow(): this {
    this.get().find('.workflow-wrap').click();
    return this;
  }

/**
   * Gets all elements within the .workflow-wrap container
   * @returns {Cypress.Chainable}
   */
  getWorkflowElements(): Cypress.Chainable {
    return this.get().find('.workflow-wrap > *');
  }

/**
   * Interacts with the .visit-view-wrap visible-visit-view-enabled container
   * @returns {this} - For chaining
   */
  interactVisitViewvisibleVisitViewEnabled(): this {
    this.get().find('.visit-view-wrap visible-visit-view-enabled').click();
    return this;
  }

/**
   * Gets all elements within the .visit-view-wrap visible-visit-view-enabled container
   * @returns {Cypress.Chainable}
   */
  getVisitViewvisibleVisitViewEnabledElements(): Cypress.Chainable {
    return this.get().find('.visit-view-wrap visible-visit-view-enabled > *');
  }

/**
   * Interacts with the .attendees-view-wrap invisible-visit-view-enabled container
   * @returns {this} - For chaining
   */
  interactAttendeesViewinvisibleVisitViewEnabled(): this {
    this.get().find('.attendees-view-wrap invisible-visit-view-enabled').click();
    return this;
  }

/**
   * Gets all elements within the .attendees-view-wrap invisible-visit-view-enabled container
   * @returns {Cypress.Chainable}
   */
  getAttendeesViewinvisibleVisitViewEnabledElements(): Cypress.Chainable {
    return this.get().find('.attendees-view-wrap invisible-visit-view-enabled > *');
  }

/**
   * Gets a list item by its ID
   * @param {string} listTitle - Title of the list containing the item
   * @param {number} itemId - ID of the item to find
   * @returns {Cypress.Chainable}
   */
  getItemById(listTitle: string, itemId: number): Cypress.Chainable {
    return this.get()
      .contains(listTitle)
      .closest('.respondent-list')
      .find('.item-list > li')
      .filter(`[data-id="${itemId}"]`);
  }

/**
   * Verifies the status of a list item
   * @param {string} listTitle - Title of the list containing the item
   * @param {number} itemId - ID of the item to verify
   * @param {string} expectedStatus - Expected status
   * @returns {this} - For chaining
   */
  verifyItemStatus(listTitle: string, itemId: number, expectedStatus: string): this {
    this.getItemById(listTitle, itemId)
      .find('.status')
      .should('contain.text', expectedStatus);
    return this;
  }

/**
   * Gets a list item by its ID
   * @param {string} listTitle - Title of the list containing the item
   * @param {number} itemId - ID of the item to find
   * @returns {Cypress.Chainable}
   */
  getItemById(listTitle: string, itemId: number): Cypress.Chainable {
    return this.get()
      .contains(listTitle)
      .closest('.respondent-list')
      .find('.item-list > li')
      .filter(`[data-id="${itemId}"]`);
  }

/**
   * Verifies the status of a list item
   * @param {string} listTitle - Title of the list containing the item
   * @param {number} itemId - ID of the item to verify
   * @param {string} expectedStatus - Expected status
   * @returns {this} - For chaining
   */
  verifyItemStatus(listTitle: string, itemId: number, expectedStatus: string): this {
    this.getItemById(listTitle, itemId)
      .find('.status')
      .should('contain.text', expectedStatus);
    return this;
  }

/**
   * Toggles the visibility of a list
   * @param {string} listTitle - Title of the list to toggle
   * @returns {this} - For chaining
   */
  toggleListVisibility(listTitle: string): this {
    this.get()
      .contains(listTitle)
      .click();
    return this;
  }
}