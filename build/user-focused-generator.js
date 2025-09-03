import { ElementInfo } from './analyzer.js';
/**
 * Generates user-focused Cypress page objects based on DOM structure and feature description
 */
export class UserFocusedGenerator {
    /**
     * Format element name for consistency
     *
     * @param {string} name - Element name
     * @returns {string} - Formatted element name
     */
    static formatElementName(name) {
        // Remove any non-alphanumeric characters except dash and underscore
        name = name.replace(/[^\w\-]/g, '');
        // Convert dash/underscore to camelCase
        name = name.replace(/[-_]+(.)/g, (_, c) => c.toUpperCase());
        // Ensure it starts with lowercase
        return name.charAt(0).toLowerCase() + name.slice(1);
    }
    /**
     * Format method name for consistency
     *
     * @param {string} name - Method name
     * @returns {string} - Formatted method name
     */
    static formatMethodName(name) {
        // Remove any non-alphanumeric characters except dash and underscore
        name = name.replace(/[^\w\-]/g, '');
        // Convert dash/underscore to camelCase
        name = name.replace(/[-_]+(.)/g, (_, c) => c.toUpperCase());
        // Ensure it starts with lowercase
        return name.charAt(0).toLowerCase() + name.slice(1);
    }
    /**
     * Convert string to title case
     *
     * @param {string} str - Input string
     * @returns {string} - Title case string
     */
    static toTitleCase(str) {
        return str.replace(/\w\S*/g, txt => {
            return txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase();
        });
    }
    /**
     * Generate a Cypress page object class focused on user interactions
     *
     * @param {string} className - Page object class name
     * @param {string} domStructure - HTML string representing the DOM structure
     * @param {string} featureDescription - Description of the feature
     * @param {CodeAnalysisResult} codeAnalysis - Code analysis result (optional)
     * @returns {string} - Generated page object class code
     */
    static generatePageObject(className, domStructure, featureDescription, codeAnalysis) {
        try {
            // Ensure inputs are properly formatted
            if (!className || typeof className !== 'string') {
                console.error('Invalid class name provided');
                className = 'UnknownComponent';
            }
            if (!domStructure || typeof domStructure !== 'string') {
                console.error('Invalid DOM structure provided. Using empty string.');
                domStructure = '';
            }
            if (!featureDescription || typeof featureDescription !== 'string') {
                console.error('Invalid feature description. Using empty string.');
                featureDescription = '';
            }
            // Log DOM analysis starting
            console.error(`Starting DOM analysis for ${className}...`);
            // Extract key elements from DOM structure
            const elements = this.extractKeyElements(domStructure);
            console.error(`Extracted ${elements.size} key elements`);
            // Extract interactive elements
            const interactiveElements = this.extractInteractiveElements(domStructure);
            console.error(`Extracted ${interactiveElements.size} interactive elements`);
            // Parse feature description to understand user flows
            const userFlows = this.extractUserFlows(featureDescription);
            console.error(`Identified ${userFlows.length} user flows`);
            // Generate the page object code
            return this.generatePageObjectCode(className, elements, interactiveElements, userFlows, codeAnalysis);
        }
        catch (error) {
            console.error(`Error in UserFocusedGenerator.generatePageObject: ${error}`);
            // Provide a minimal fallback implementation if generation fails
            return `/**
 * Page object for ${className} component
 * Error occurred during generation: ${error instanceof Error ? error.message : String(error)}
 */
export class ${className} {
  /**
   * Gets the main component element
   * @returns {Cypress.Chainable}
   */
  get(): Cypress.Chainable {
    return cy.get('[data-component-debug="${className}"], [data-testid="${className.toLowerCase()}"]');
  }

  /**
   * Verifies that the ${className} component is visible
   * @returns {this} - For chaining
   */
  verifyVisible(): this {
    this.get().should('be.visible');
    return this;
  }
}`;
        }
    }
    /**
     * Extract key elements from DOM structure
     *
     * @param {string} domStructure - HTML string representing the DOM structure
     * @returns {Map<string, ElementInfo>} - Map of element names to element info
     */
    static extractKeyElements(domStructure) {
        const elements = new Map();
        try {
            // Extract elements with data-testid (highest priority)
            const testIdRegex = /data-testid=["']([^"']*)["']/g;
            let match;
            while ((match = testIdRegex.exec(domStructure)) !== null) {
                const testId = match[1];
                if (testId) {
                    const name = this.formatElementName(testId);
                    elements.set(name, new ElementInfo(name, `[data-testid="${testId}"]`, 'data-testid', `Element with data-testid ${testId}`));
                }
            }
            // Extract elements with data-component-debug (high priority)
            const componentRegex = /data-component-debug=["']([^"']*)["']/g;
            while ((match = componentRegex.exec(domStructure)) !== null) {
                const componentName = match[1];
                if (componentName) {
                    const name = this.formatElementName(componentName);
                    if (!elements.has(name)) {
                        elements.set(name, new ElementInfo(name, `[data-component-debug="${componentName}"]`, 'component', `Component ${componentName}`));
                    }
                }
            }
            // Extract elements with ID (medium priority)
            const idRegex = /id=["']([^"']*)["']/g;
            while ((match = idRegex.exec(domStructure)) !== null) {
                const id = match[1];
                if (id) {
                    const name = this.formatElementName(id);
                    if (!elements.has(name)) {
                        elements.set(name, new ElementInfo(name, `#${id}`, 'id', `Element with ID ${id}`));
                    }
                }
            }
        }
        catch (error) {
            console.error(`Error extracting key elements: ${error}`);
        }
        return elements;
    }
    /**
     * Extract interactive elements from DOM structure
     *
     * @param {string} domStructure - HTML string representing the DOM structure
     * @returns {Map<string, ElementInfo>} - Map of element names to element info
     */
    static extractInteractiveElements(domStructure) {
        const interactiveElements = new Map();
        try {
            // Extract buttons with test IDs (most reliable selectors)
            const buttonTestIdRegex = /data-testid=["']([^"']*)["'][^>]*type=["']button["']/g;
            let match;
            while ((match = buttonTestIdRegex.exec(domStructure)) !== null) {
                const buttonTestId = match[1];
                if (buttonTestId) {
                    const name = this.formatElementName(`${buttonTestId}Button`);
                    interactiveElements.set(name, new ElementInfo(name, `[data-testid="${buttonTestId}"]`, 'button', `Button with test ID ${buttonTestId}`));
                }
            }
            // Extract buttons with component debug info
            const buttonComponentRegex = /data-component-debug=["']([^"']*)["'][^>]*type=["']button["']/g;
            while ((match = buttonComponentRegex.exec(domStructure)) !== null) {
                const buttonComponent = match[1];
                if (buttonComponent && buttonComponent.includes('Button')) {
                    const name = this.formatElementName(`${buttonComponent}Button`);
                    if (!interactiveElements.has(name)) {
                        interactiveElements.set(name, new ElementInfo(name, `[data-component-debug="${buttonComponent}"]`, 'button', `Button component ${buttonComponent}`));
                    }
                }
            }
            // Extract buttons with visible text
            const buttonRegex = /<button[^>]*>(.*?)<\/button>/g;
            while ((match = buttonRegex.exec(domStructure)) !== null) {
                const buttonText = match[1] ? match[1].replace(/<[^>]*>/g, '').trim() : '';
                const buttonElement = match[0];
                // Look for identifiers in the button
                const testIdMatch = /data-testid=["']([^"']*)["']/g.exec(buttonElement);
                const idMatch = /id=["']([^"']*)["']/g.exec(buttonElement);
                // Skip buttons we've already captured via test ID
                if (testIdMatch && interactiveElements.has(this.formatElementName(`${testIdMatch[1]}Button`))) {
                    continue;
                }
                let buttonName = buttonText || 'button';
                let selector = 'button';
                if (testIdMatch) {
                    buttonName = testIdMatch[1];
                    selector = `[data-testid="${buttonName}"]`;
                }
                else if (idMatch) {
                    buttonName = idMatch[1];
                    selector = `#${buttonName}`;
                }
                else if (buttonText) {
                    // Use button text as a fallback selector
                    selector = `button:contains("${buttonText}")`;
                }
                const name = this.formatElementName(`${buttonName}Button`);
                if (!interactiveElements.has(name)) {
                    interactiveElements.set(name, new ElementInfo(name, selector, 'button', buttonText ? `Button with text "${buttonText}"` : `Button ${buttonName}`));
                }
            }
            // Extract dropdown lists
            const dropdownRegex = /data-testid=["']([^"']*)["'][^>]*class=["'][^"']*dropdown[^"']*["']/g;
            while ((match = dropdownRegex.exec(domStructure)) !== null) {
                const dropdownId = match[1];
                const name = this.formatElementName(`${dropdownId}Dropdown`);
                if (!interactiveElements.has(name)) {
                    interactiveElements.set(name, new ElementInfo(name, `[data-testid="${dropdownId}"]`, 'dropdown', `Dropdown with test ID ${dropdownId}`));
                }
            }
            // Extract specific filters and view controls from the example
            const filterControlsRegex = /class=["'][^"']*filter-controls[^"']*["']/g;
            if (filterControlsRegex.test(domStructure)) {
                interactiveElements.set('filterControls', new ElementInfo('filterControls', '.filter-controls', 'filter', 'Filter controls container'));
            }
            // Check for reset button
            const resetButtonRegex = /data-testid=["']reset-button["']/g;
            if (resetButtonRegex.test(domStructure)) {
                interactiveElements.set('resetButton', new ElementInfo('resetButton', '[data-testid="reset-button"]', 'button', 'Reset button for filter'));
            }
            // Check for selected filter
            const selectedFilterRegex = /data-testid=["']selected-filter["']/g;
            if (selectedFilterRegex.test(domStructure)) {
                interactiveElements.set('selectedFilter', new ElementInfo('selectedFilter', '[data-testid="selected-filter"]', 'filter', 'Currently selected filter'));
            }
            // Add support for list items that can be clicked
            const listItemRegex = /data-testid=["'](personal-clinical-filter-item-[^"']*)["']/g;
            while ((match = listItemRegex.exec(domStructure)) !== null) {
                const itemId = match[1];
                if (itemId) {
                    const name = this.formatElementName(`${itemId}Item`);
                    interactiveElements.set(name, new ElementInfo(name, `[data-testid="${itemId}"]`, 'listItem', `List item with test ID ${itemId}`));
                }
            }
        }
        catch (error) {
            console.error(`Error extracting interactive elements: ${error}`);
        }
        return interactiveElements;
    }
    /**
     * Extract user flows from feature description
     *
     * @param {string} featureDescription - Description of the feature
     * @returns {Array<{name: string, description: string}>} - Array of user flows
     */
    static extractUserFlows(featureDescription) {
        const userFlows = [];
        // Split feature description into sentences
        const sentences = featureDescription.split(/[.!?]+/).filter(s => s.trim().length > 0);
        // Look for action phrases in each sentence
        for (const sentence of sentences) {
            const trimmed = sentence.trim();
            // Skip very short sentences
            if (trimmed.length < 10)
                continue;
            // Look for user action verbs
            const actionVerbs = ['create', 'view', 'edit', 'delete', 'select', 'set', 'open', 'close', 'toggle', 'filter'];
            for (const verb of actionVerbs) {
                if (trimmed.toLowerCase().includes(verb)) {
                    // Extract the object of the action
                    const parts = trimmed.split(/\s+/);
                    const verbIndex = parts.findIndex(p => p.toLowerCase() === verb);
                    if (verbIndex >= 0 && verbIndex < parts.length - 1) {
                        // Try to extract 2-3 words after the verb as the object
                        let objectPhrase = parts.slice(verbIndex + 1, verbIndex + 4).join(' ');
                        // Clean up any trailing prepositions
                        objectPhrase = objectPhrase.replace(/\s+(as|to|for|in|on|with)\s+.*$/, '');
                        const flowName = this.formatMethodName(`${verb}${this.toTitleCase(objectPhrase)}`);
                        userFlows.push({
                            name: flowName,
                            description: trimmed
                        });
                        break;
                    }
                }
            }
        }
        return userFlows;
    }
    /**
     * Generate the Cypress page object code based on extracted elements and user flows
     *
     * @param {string} className - Page object class name
     * @param {Map<string, ElementInfo>} elements - Map of element names to element info
     * @param {Map<string, ElementInfo>} interactiveElements - Map of interactive element names to element info
     * @param {Array<{name: string, description: string}>} userFlows - Array of user flows
     * @param {CodeAnalysisResult} codeAnalysis - Code analysis result (optional)
     * @returns {string} - Generated page object class code
     */
    static generatePageObjectCode(className, elements, interactiveElements, userFlows, codeAnalysis) {
        // Start building the class
        let code = `/**
 * Page object for ${className} component
 * Represents user interactions with the component
 */
export class ${className} {
  /**
   * Gets the main component element
   * @returns {Cypress.Chainable}
   */
  get(): Cypress.Chainable {
    return cy.get('[data-component-debug="${className}"], [data-testid="${className.toLowerCase()}"]');
  }

  /**
   * Verifies that the ${className} component is visible
   * @returns {this} - For chaining
   */
  verifyVisible(): this {
    this.get().should('be.visible');
    return this;
  }
`;
        // Track used selectors to prevent duplicate methods for the same element
        const usedSelectors = new Set();
        // Add getters for all elements
        elements.forEach((element, name) => {
            // Check if this selector has already been used
            if (usedSelectors.has(element.selector)) {
                return;
            }
            code += `
  /**
   * Gets the ${element.description}
   * @returns {Cypress.Chainable}
   */
  ${name}(): Cypress.Chainable {
    return cy.get('${element.selector}');
  }
`;
            usedSelectors.add(element.selector);
        });
        // Add getters for interactive elements, avoiding duplicates
        interactiveElements.forEach((element, name) => {
            // Skip if this selector has already been used
            if (usedSelectors.has(element.selector)) {
                return;
            }
            code += `
  /**
   * Gets the ${element.description}
   * @returns {Cypress.Chainable}
   */
  ${name}(): Cypress.Chainable {
    return cy.get('${element.selector}');
  }
`;
            usedSelectors.add(element.selector);
        });
        // Add methods for user flows with implementations based on DOM analysis and code patterns
        userFlows.forEach(flow => {
            // Look for relevant selectors and interactive elements that might be involved in this flow
            const relevantElements = this.findRelevantElementsForFlow(flow.name, flow.description, elements, interactiveElements);
            // Generate implementation using the relevant elements
            const implementation = this.generateFlowImplementation(flow.name, flow.description, relevantElements, interactiveElements, codeAnalysis);
            code += `
  /**
   * ${flow.description}
   * @param {string} viewName - The name of the view or item to interact with (if applicable)
   * @returns {this} - For chaining
   */
  ${flow.name}(viewName?: string): this {
${implementation}
    return this;
  }
`;
        });
        // Track method names to avoid duplicates
        const usedMethodNames = new Set();
        // Add additional methods based on interactive elements
        interactiveElements.forEach((element, name) => {
            // Only generate methods for elements that have getter methods
            // (those that weren't filtered out due to duplicate selectors)
            if (!usedSelectors.has(element.selector)) {
                return;
            }
            if (element.type === 'button') {
                const clickMethodName = `click${name.charAt(0).toUpperCase() + name.slice(1)}`;
                // Skip if this method name already exists
                if (usedMethodNames.has(clickMethodName)) {
                    return;
                }
                code += `
  /**
   * Clicks the ${element.description}
   * @returns {this} - For chaining
   */
  ${clickMethodName}(): this {
    this.${name}().click();
    return this;
  }
`;
                usedMethodNames.add(clickMethodName);
            }
            else if (element.type === 'dropdown') {
                const selectMethodName = `select${name.charAt(0).toUpperCase() + name.slice(1)}Option`;
                // Skip if this method name already exists
                if (usedMethodNames.has(selectMethodName)) {
                    return;
                }
                code += `
  /**
   * Selects an option from the ${element.description}
   * @param {string} option - Option to select
   * @returns {this} - For chaining
   */
  ${selectMethodName}(option: string): this {
    this.${name}().select(option);
    return this;
  }
`;
                usedMethodNames.add(selectMethodName);
            }
        });
        // Add utility method for formatting view IDs
        code += `
  /**
   * Utility to format a view name to match ID format in the DOM
   * @param {string} viewName - The view name to format
   * @returns {string} - Formatted view ID
   * @private
   */
  private formatViewId(viewName: string): string {
    return viewName ? viewName.toLowerCase().replace(/\s+/g, '_') : '';
  }
`;
        // Generate additional methods based on code analysis data flows
        if (codeAnalysis && codeAnalysis.dataFlows && codeAnalysis.dataFlows.length > 0) {
            codeAnalysis.dataFlows.forEach(dataFlow => {
                const methodName = `flow${this.toTitleCase(dataFlow.source)}To${this.toTitleCase(dataFlow.target)}`;
                code += `
  /**
   * ${dataFlow.description}
   * @param {${dataFlow.dataType || 'any'}} data - The data to flow from ${dataFlow.source} to ${dataFlow.target}
   * @returns {this} - For chaining
   */
  ${methodName}(data: ${dataFlow.dataType || 'any'}): this {
    // Implementation based on code analysis
    console.log('Flowing data from ${dataFlow.source} to ${dataFlow.target}');
    this.get().should('be.visible');
    return this;
  }
`;
            });
        }
        else {
            code += `
  /**
   * NOTE: Additional methods could be generated based on code analysis
   * but are not implemented in this version
   */
`;
        }
        // Close the class
        code += `}`;
        return code;
    }
    /**
     * Find elements that are relevant to a specific user flow
     *
     * @param {string} flowName - Name of the flow
     * @param {string} flowDescription - Description of the flow
     * @param {Map<string, ElementInfo>} elements - Map of element names to element info
     * @param {Map<string, ElementInfo>} interactiveElements - Map of interactive element names to element info
     * @returns {ElementInfo[]} - Array of relevant elements
     */
    static findRelevantElementsForFlow(flowName, flowDescription, elements, interactiveElements) {
        const relevantElements = [];
        const flowTerms = flowName.toLowerCase().split(/(?=[A-Z])/).map(t => t.toLowerCase());
        // Extract verb and object from flow name (e.g., "setDefaultView" -> "set", "default view")
        const flowVerb = flowTerms[0];
        const flowObject = flowTerms.slice(1).join(' ');
        // Extract common action patterns from flow name and description
        const actionPatterns = this.extractActionPatterns(flowName, flowDescription);
        // Filter elements based on flow name and description
        elements.forEach((element) => {
            // Check if element name or description contains any flow terms
            const isRelevant = flowTerms.some(term => element.name.toLowerCase().includes(term) ||
                element.description.toLowerCase().includes(term));
            if (isRelevant) {
                relevantElements.push(element);
            }
            // Add elements related to specific action patterns
            actionPatterns.forEach(pattern => {
                if (element.name.toLowerCase().includes(pattern) ||
                    element.selector.includes(pattern) ||
                    element.description.toLowerCase().includes(pattern)) {
                    relevantElements.push(element);
                }
            });
        });
        // Add interactive elements that might be relevant
        interactiveElements.forEach((element) => {
            // Check if element name or description contains any flow terms
            const isRelevant = flowTerms.some(term => element.name.toLowerCase().includes(term) ||
                element.description.toLowerCase().includes(term));
            if (isRelevant) {
                relevantElements.push(element);
            }
            // Add elements related to verb actions
            if ((flowVerb === 'set' && element.description.toLowerCase().includes('default')) ||
                (flowVerb === 'edit' && element.description.toLowerCase().includes('edit')) ||
                (flowVerb === 'create' && element.description.toLowerCase().includes('create')) ||
                (flowVerb === 'delete' && element.description.toLowerCase().includes('delete')) ||
                (flowVerb === 'reset' && element.description.toLowerCase().includes('reset')) ||
                (flowVerb === 'select' && (element.type === 'dropdown' || element.type === 'listItem'))) {
                relevantElements.push(element);
            }
            // Add elements related to specific action patterns
            actionPatterns.forEach(pattern => {
                if (element.name.toLowerCase().includes(pattern) ||
                    element.selector.includes(pattern) ||
                    element.description.toLowerCase().includes(pattern)) {
                    relevantElements.push(element);
                }
            });
        });
        return relevantElements;
    }
    /**
     * Extract common action patterns from flow name and description
     *
     * @param {string} flowName - Name of the flow
     * @param {string} flowDescription - Description of the flow
     * @returns {string[]} - Array of action patterns
     */
    static extractActionPatterns(flowName, flowDescription) {
        const patterns = [];
        // Common element patterns to look for based on user actions
        const actionPatternMap = {
            'select': ['dropdown', 'select', 'option', 'choose', 'list', 'item'],
            'set': ['default', 'preferred', 'primary', 'main'],
            'create': ['new', 'add', 'create', 'save'],
            'edit': ['edit', 'modify', 'update', 'change'],
            'delete': ['delete', 'remove', 'clear'],
            'reset': ['reset', 'clear', 'revert', 'default'],
            'open': ['open', 'show', 'display', 'expand'],
            'close': ['close', 'hide', 'collapse']
        };
        // Extract verb from flow name
        const flowTerms = flowName.toLowerCase().split(/(?=[A-Z])/).map(t => t.toLowerCase());
        const verb = flowTerms[0];
        // Add patterns based on the verb
        if (actionPatternMap[verb]) {
            patterns.push(...actionPatternMap[verb]);
        }
        // Add any object-specific patterns
        if (flowName.toLowerCase().includes('view') ||
            flowDescription.toLowerCase().includes('view')) {
            patterns.push('filter', 'view', 'list');
        }
        if (flowName.toLowerCase().includes('form') ||
            flowDescription.toLowerCase().includes('form')) {
            patterns.push('form', 'input', 'field', 'submit');
        }
        if (flowName.toLowerCase().includes('modal') ||
            flowDescription.toLowerCase().includes('modal')) {
            patterns.push('modal', 'dialog', 'popup');
        }
        return patterns;
    }
    /**
     * Generate implementation for a user flow based on relevant elements and code analysis
     *
     * @param {string} flowName - Name of the flow
     * @param {string} flowDescription - Description of the flow
     * @param {ElementInfo[]} relevantElements - Array of relevant elements
     * @param {Map<string, ElementInfo>} interactiveElements - Map of interactive element names to element info
     * @param {CodeAnalysisResult} codeAnalysis - Code analysis result (optional)
     * @returns {string} - Implementation code
     */
    static generateFlowImplementation(flowName, flowDescription, relevantElements, interactiveElements, codeAnalysis) {
        // Extract verb and object from flow name
        const flowTerms = flowName.toLowerCase().split(/(?=[A-Z])/).map(t => t.toLowerCase());
        const verb = flowTerms[0];
        const objectName = flowTerms.slice(1).join(' ');
        // Determine if we need to format IDs (look for patterns in selectors)
        const needsFormatting = relevantElements.some(el => el.selector.includes('${') ||
            el.selector.includes('-item-') ||
            el.selector.includes('-icon-'));
        // Find primary interactive element for this action
        let primaryElement;
        // Look for elements based on verb and action type
        switch (verb) {
            case 'set':
                primaryElement = relevantElements.find(el => el.description.toLowerCase().includes('default') && el.type === 'button');
                break;
            case 'select':
                primaryElement = relevantElements.find(el => (el.name.toLowerCase().includes('item') ||
                    el.selector.toLowerCase().includes('item') ||
                    el.type === 'listItem' ||
                    el.type === 'dropdown'));
                break;
            case 'edit':
                primaryElement = relevantElements.find(el => el.description.toLowerCase().includes('edit') && el.type === 'button');
                break;
            case 'reset':
                primaryElement = relevantElements.find(el => el.description.toLowerCase().includes('reset') && el.type === 'button');
                break;
            case 'create':
            case 'add':
                primaryElement = relevantElements.find(el => (el.description.toLowerCase().includes('create') ||
                    el.description.toLowerCase().includes('add') ||
                    el.description.toLowerCase().includes('new')) &&
                    el.type === 'button');
                break;
            case 'delete':
            case 'remove':
                primaryElement = relevantElements.find(el => (el.description.toLowerCase().includes('delete') ||
                    el.description.toLowerCase().includes('remove')) &&
                    el.type === 'button');
                break;
            default:
                // For other verbs, find the first button or interactive element
                primaryElement = relevantElements.find(el => el.type === 'button');
        }
        // If we found a primary element, generate implementation based on it
        if (primaryElement) {
            // Handle special formatting for selectors with parameters
            const needsViewParam = needsFormatting ||
                primaryElement.selector.includes('${') ||
                primaryElement.selector.includes('-item-') ||
                primaryElement.selector.includes('-icon-');
            // Build the implementation
            let implementation = '    // Implementation based on DOM analysis\n';
            // Add parameter validation if needed
            if (needsViewParam) {
                implementation += `    if (!viewName) {
      throw new Error('viewName parameter is required for ${flowName}');
    }\n    \n`;
            }
            // Add code to open a dropdown/menu if needed
            const triggerSelector = relevantElements.find(el => el.selector.includes('selected-filter') ||
                el.name.includes('dropdown') ||
                el.name.includes('menu'));
            if (triggerSelector) {
                implementation += `    // Open the dropdown or menu
    this.${triggerSelector.name}().click();\n    \n`;
            }
            else {
                implementation += `    // Look for a trigger element to open any dropdown/menu
    const triggerElements = this.get().find('button, [role="button"], [aria-haspopup="true"]');
    if (triggerElements.length > 0) {
      triggerElements.first().click();
    }\n    \n`;
            }
            // Generate the main action
            if (needsViewParam) {
                const formattedSelector = primaryElement.selector.includes('${')
                    ? primaryElement.selector.replace(/\$\{.*?\}/g, '${this.formatViewId(viewName)}')
                    : `${primaryElement.selector}-\${this.formatViewId(viewName)}`;
                implementation += `    // ${verb.charAt(0).toUpperCase() + verb.slice(1)} the specified ${objectName}
    cy.get(\`${formattedSelector}\`).click();`;
            }
            else {
                implementation += `    // ${verb.charAt(0).toUpperCase() + verb.slice(1)} the ${objectName}
    cy.get('${primaryElement.selector}').click();`;
            }
            return implementation;
        }
        // Handle any other flow with a generic implementation
        // Look for buttons or interactive elements that might be relevant
        const actionButtons = relevantElements.filter(el => el.type === 'button');
        if (actionButtons.length > 0) {
            let implementation = '    // Implementation based on relevant elements found in DOM\n';
            // Use the first action button as a default implementation
            const primaryButton = actionButtons[0];
            implementation += `    // Click the ${primaryButton.description}\n`;
            implementation += `    cy.get('${primaryButton.selector}').click();`;
            return implementation;
        }
        // If we couldn't generate a specific implementation, return a placeholder
        return `    // TODO: Implement the ${flowName} flow
    // No specific implementation could be generated
    // Consider analyzing the application code for this flow
    this.get().should('be.visible');`;
    }
}
