import { ElementInfo } from './analyzer.js';
/**
 * Analyzes DOM structure strings to extract elements and their relationships
 */
export class DomAnalyzer {
    /**
     * Analyzes a DOM structure string and extracts element information
     *
     * @param {string} domStructure - HTML string representing the DOM structure
     * @returns {ElementInfo[]} - Array of element information
     */
    static analyzeDomStructure(domStructure) {
        const elements = [];
        // Parse the DOM structure
        try {
            // Extract elements with class
            const classRegex = /class=["']([^"']*)["']/g;
            let match;
            while ((match = classRegex.exec(domStructure)) !== null) {
                const classNames = match[1].split(/\s+/);
                for (const className of classNames) {
                    if (className && !className.includes('{{') && !className.includes('${')) {
                        elements.push(new ElementInfo(`get-${className}`, `.${className}`, 'class', `Element with class ${className}`));
                    }
                }
            }
            // Extract elements with ID
            const idRegex = /id=["']([^"']*)["']/g;
            while ((match = idRegex.exec(domStructure)) !== null) {
                const id = match[1];
                if (id && !id.includes('{{') && !id.includes('${')) {
                    elements.push(new ElementInfo(`get-${id}`, `#${id}`, 'id', `Element with ID ${id}`));
                }
            }
            // Extract data attributes
            const dataAttrRegex = /data-[\w-]+=["']([^"']*)["']/g;
            while ((match = dataAttrRegex.exec(domStructure)) !== null) {
                const attrName = match[0].split('=')[0];
                const attrValue = match[1];
                if (attrValue && !attrValue.includes('{{') && !attrValue.includes('${')) {
                    elements.push(new ElementInfo(`get-${attrName}-${attrValue}`, `[${attrName}="${attrValue}"]`, 'data-attribute', `Element with ${attrName}="${attrValue}"`));
                }
            }
        }
        catch (error) {
            console.error(`Error analyzing DOM structure: ${error}`);
        }
        return elements;
    }
    /**
     * Analyzes DOM structure to identify potential interactions and behaviors
     *
     * @param {string} domStructure - HTML string representing the DOM structure
     * @returns {Object} - Object containing behavior analysis
     */
    static analyzeBehavior(domStructure) {
        const behaviors = {
            lists: [],
            forms: [],
            navigation: [],
            tabs: [],
            modals: [],
            dynamicContent: []
        };
        try {
            // Identify lists
            if (domStructure.includes('<ul') || domStructure.includes('<ol')) {
                // Extract list titles/headers that might be near the lists
                const listTitleRegex = /<div[^>]*class="[^"]*list-title[^"]*"[^>]*>(.*?)<\/div>/g;
                let match;
                while ((match = listTitleRegex.exec(domStructure)) !== null) {
                    const listTitle = match[1].trim();
                    // Find the closest list to this title
                    const listPosition = domStructure.indexOf('<ul', match.index);
                    if (listPosition > -1 && listPosition - match.index < 200) { // If list is close to the title
                        behaviors.lists.push({
                            title: listTitle,
                            selector: `.list-title:contains("${listTitle}")`,
                            listSelector: `ul`,
                            type: 'titled-list'
                        });
                    }
                }
                // Handle lists with specific classes
                const listClassRegex = /<ul[^>]*class=["']([^"']*)["'][^>]*>/g;
                while ((match = listClassRegex.exec(domStructure)) !== null) {
                    const className = match[1];
                    behaviors.lists.push({
                        selector: `ul.${className}`,
                        type: 'classified-list'
                    });
                }
            }
            // Identify forms
            if (domStructure.includes('<form') || domStructure.includes('input') || domStructure.includes('button')) {
                behaviors.forms.push({
                    type: 'form-elements',
                    selectors: []
                });
            }
            // Identify tabs or navigation
            if (domStructure.includes('-wrap') || domStructure.includes('-view-')) {
                const viewWrapRegex = /<div[^>]*class=["'][^"']*-wrap[^"']*["'][^>]*>/g;
                let viewMatch;
                while ((viewMatch = viewWrapRegex.exec(domStructure)) !== null) {
                    const fullMatch = viewMatch[0];
                    const classMatch = /class=["']([^"']*)["']/.exec(fullMatch);
                    if (classMatch) {
                        const className = classMatch[1];
                        behaviors.navigation.push({
                            selector: `.${className}`,
                            type: 'view-container'
                        });
                    }
                }
            }
            // Identify visibility toggling elements (show/hide)
            if (domStructure.includes('style="display: none"')) {
                const hiddenElementRegex = /<([a-z]+)[^>]*style=["'][^"']*display:\s*none[^"']*["'][^>]*>/g;
                let hiddenMatch;
                while ((hiddenMatch = hiddenElementRegex.exec(domStructure)) !== null) {
                    const tagName = hiddenMatch[1];
                    const fullMatch = hiddenMatch[0];
                    // Try to find a class name for this hidden element
                    const classMatch = /class=["']([^"']*)["']/.exec(fullMatch);
                    if (classMatch) {
                        const className = classMatch[1];
                        behaviors.dynamicContent.push({
                            selector: `.${className}`,
                            type: 'toggleable-element',
                            defaultState: 'hidden'
                        });
                    }
                }
            }
        }
        catch (error) {
            console.error(`Error analyzing DOM behavior: ${error}`);
        }
        return behaviors;
    }
    /**
     * Generate helper methods based on DOM structure analysis
     *
     * @param {string} domStructure - HTML string representing the DOM structure
     * @returns {Object[]} - Array of helper method definitions
     */
    static generateHelperMethods(domStructure) {
        const methods = [];
        const behaviors = this.analyzeBehavior(domStructure);
        // Generate methods for lists
        for (const list of behaviors.lists) {
            if (list.type === 'titled-list') {
                // Method to get list items for a titled list
                const methodName = this.formatMethodName(`get${list.title.replace(/\s+/g, '')}Items`);
                methods.push({
                    name: methodName,
                    description: `Gets the items in the "${list.title}" list`,
                    code: `/**
   * Gets the items in the "${list.title}" list
   * @returns {Cypress.Chainable}
   */
  ${methodName}(): Cypress.Chainable {
    return this.get().contains("${list.title}").closest('.respondent-list').find('.item-list > li');
  }`
                });
                // Method to check if list is empty
                const isEmptyMethodName = this.formatMethodName(`is${list.title.replace(/\s+/g, '')}Empty`);
                methods.push({
                    name: isEmptyMethodName,
                    description: `Checks if the "${list.title}" list is empty`,
                    code: `/**
   * Checks if the "${list.title}" list is empty
   * @returns {Cypress.Chainable<boolean>}
   */
  ${isEmptyMethodName}(): Cypress.Chainable<boolean> {
    return this.get().contains("${list.title}")
      .closest('.respondent-list')
      .find('.item-list > li')
      .should('have.length.gte', 0)
      .then($items => $items.length === 0);
  }`
                });
                // Method to verify list visibility
                const isVisibleMethodName = this.formatMethodName(`is${list.title.replace(/\s+/g, '')}Visible`);
                methods.push({
                    name: isVisibleMethodName,
                    description: `Checks if the "${list.title}" list is visible`,
                    code: `/**
   * Checks if the "${list.title}" list is visible
   * @returns {Cypress.Chainable<boolean>}
   */
  ${isVisibleMethodName}(): Cypress.Chainable<boolean> {
    return this.get().contains("${list.title}")
      .closest('.respondent-list')
      .should('exist')
      .then($list => $list.css('display') !== 'none');
  }`
                });
            }
        }
        // Generate methods for toggleable elements
        for (const element of behaviors.dynamicContent) {
            if (element.type === 'toggleable-element') {
                const selectorParts = element.selector.substring(1).split(' ');
                let methodNameBase = '';
                // Create a sensible method name from selector
                for (const part of selectorParts) {
                    if (part.includes('-')) {
                        // Convert kebab-case to camelCase
                        methodNameBase += part.split('-').map((p, i) => i === 0 ? p : p.charAt(0).toUpperCase() + p.slice(1)).join('');
                    }
                    else {
                        methodNameBase += part;
                    }
                }
                // Method to check visibility
                const isVisibleMethodName = this.formatMethodName(`is${methodNameBase.charAt(0).toUpperCase() + methodNameBase.slice(1)}Visible`);
                methods.push({
                    name: isVisibleMethodName,
                    description: `Checks if the ${element.selector} element is visible`,
                    code: `/**
   * Checks if the ${element.selector} element is visible
   * @returns {Cypress.Chainable<boolean>}
   */
  ${isVisibleMethodName}(): Cypress.Chainable<boolean> {
    return this.get().find('${element.selector}')
      .should('exist')
      .then($el => $el.css('display') !== 'none');
  }`
                });
                // Method to wait for visibility
                const waitForVisibleMethodName = this.formatMethodName(`waitFor${methodNameBase.charAt(0).toUpperCase() + methodNameBase.slice(1)}Visible`);
                methods.push({
                    name: waitForVisibleMethodName,
                    description: `Waits for the ${element.selector} element to become visible`,
                    code: `/**
   * Waits for the ${element.selector} element to become visible
   * @param {number} timeout - Timeout in ms
   * @returns {this} - For chaining
   */
  ${waitForVisibleMethodName}(timeout = 10000): this {
    this.get().find('${element.selector}').should('be.visible', { timeout });
    return this;
  }`
                });
            }
        }
        // Generate methods for view containers
        for (const nav of behaviors.navigation) {
            if (nav.type === 'view-container') {
                const selectorParts = nav.selector.substring(1).split(' ');
                let methodNameBase = '';
                // Create a sensible method name from selector
                for (const part of selectorParts) {
                    if (part.includes('-')) {
                        // Get the meaningful part before "-wrap" if it exists
                        const meaningful = part.includes('-wrap') ? part.split('-wrap')[0] : part;
                        // Convert kebab-case to camelCase
                        methodNameBase += meaningful.split('-').map((p, i) => i === 0 ? p : p.charAt(0).toUpperCase() + p.slice(1)).join('');
                    }
                    else {
                        methodNameBase += part;
                    }
                }
                // Method to interact with the view
                const interactMethodName = this.formatMethodName(`interact${methodNameBase.charAt(0).toUpperCase() + methodNameBase.slice(1)}`);
                methods.push({
                    name: interactMethodName,
                    description: `Interacts with the ${nav.selector} container`,
                    code: `/**
   * Interacts with the ${nav.selector} container
   * @returns {this} - For chaining
   */
  ${interactMethodName}(): this {
    this.get().find('${nav.selector}').click();
    return this;
  }`
                });
                // Method to get the view elements
                const getElementsMethodName = this.formatMethodName(`get${methodNameBase.charAt(0).toUpperCase() + methodNameBase.slice(1)}Elements`);
                methods.push({
                    name: getElementsMethodName,
                    description: `Gets all elements within the ${nav.selector} container`,
                    code: `/**
   * Gets all elements within the ${nav.selector} container
   * @returns {Cypress.Chainable}
   */
  ${getElementsMethodName}(): Cypress.Chainable {
    return this.get().find('${nav.selector} > *');
  }`
                });
            }
        }
        return methods;
    }
    /**
     * Format method name using correct conventions
     *
     * @param {string} name - Method name
     * @returns {string} - Formatted method name
     */
    static formatMethodName(name) {
        // Remove invalid characters
        let methodName = name.replace(/[^\w]/g, '');
        // Ensure method starts with lowercase letter
        methodName = methodName.charAt(0).toLowerCase() + methodName.slice(1);
        return methodName;
    }
}
