import path from 'path';
import { promises as fs } from 'fs';
/**
 * Generates a Cypress page object class from component analysis
 *
 * @param {string} componentName - Name of the component
 * @param {ComponentAnalysis} analysis - Component analysis results
 * @param {string} additionalContext - Additional context for generation
 * @returns {string} - Generated page object class code
 */
export function generatePageObject(componentName, analysis, additionalContext = '') {
    // Format the class name
    const className = formatClassName(componentName);
    // Generate getters for all selectors
    const getters = generateGetters(analysis.selectors);
    // Generate methods based on analysis
    const methods = generateMethods(componentName, analysis, additionalContext);
    // Generate imports
    const imports = generateImports(analysis);
    // Create the class structure
    return `${imports}

/**
 * Page object for ${className} component
 */
export class ${className} {
  /**
   * Gets the main component element
   * @returns {Cypress.Chainable}
   */
  get(): Cypress.Chainable {
    return cy.get('${getMainSelector(componentName, analysis)}');
  }
  
${getters}

${methods}
}
`;
}
/**
 * Format component name to a proper class name
 *
 * @param {string} componentName - Component name
 * @returns {string} - Formatted class name
 */
function formatClassName(componentName) {
    // Remove file extension if present
    const baseName = componentName.replace(/\.(vue|jsx|tsx|js|ts|coffee)$/, '');
    // Split by non-alphanumeric characters and capitalize each part
    return baseName
        .split(/[^a-zA-Z0-9]/)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
}
/**
 * Generate import statements based on analysis
 *
 * @param {ComponentAnalysis} analysis - Component analysis
 * @returns {string} - Import statements
 */
function generateImports(analysis) {
    // Look for potential types to import
    const imports = [];
    // Check if any imports are needed
    if (imports.length === 0) {
        return '';
    }
    return imports.join('\n');
}
/**
 * Generate getter methods for selectors
 *
 * @param {ElementInfo[]} selectors - Element selectors
 * @returns {string} - Getter methods
 */
function generateGetters(selectors) {
    if (!selectors || selectors.length === 0) {
        return '  // No selectors identified in the component';
    }
    // Create a Set to track used method names
    const usedMethodNames = new Set();
    return selectors.map(selector => {
        let methodName = formatMethodName(selector.name);
        // Handle invalid characters in method names
        methodName = methodName.replace(/\./g, ''); // Remove dots
        methodName = methodName.replace(/\.\.\./g, ''); // Remove ellipses
        // Ensure method name is unique by adding a suffix if needed
        let uniqueMethodName = methodName;
        let counter = 1;
        while (usedMethodNames.has(uniqueMethodName)) {
            uniqueMethodName = `${methodName}${counter}`;
            counter++;
        }
        // Add to set of used names
        usedMethodNames.add(uniqueMethodName);
        methodName = uniqueMethodName;
        return `  /**
   * ${selector.description || `Gets element with selector: ${selector.selector}`}
   * @returns {Cypress.Chainable}
   */
  ${methodName}(): Cypress.Chainable {
    return this.get().find('${selector.selector}');
  }`;
    }).join('\n\n');
}
/**
 * Generate methods for interacting with the component
 *
 * @param {string} componentName - Component name
 * @param {ComponentAnalysis} analysis - Component analysis
 * @param {string} additionalContext - Additional context
 * @returns {string} - Generated methods
 */
function generateMethods(componentName, analysis, additionalContext = '') {
    const methods = [];
    // Basic click method if there are selectors
    if (analysis.selectors.length > 0) {
        methods.push(`  /**
   * Clicks on the ${formatClassName(componentName)} component
   * @returns {this} - For chaining
   */
  click(): this {
    this.get().click();
    return this;
  }`);
    }
    // For each ID and data attribute, generate click methods
    const clickableElements = [...analysis.ids, ...analysis.dataAttributes];
    if (clickableElements.length > 0) {
        // Create a Set to track used method names for click methods
        const usedClickMethodNames = new Set();
        clickableElements.forEach(element => {
            const actionName = element.name.replace(/^get/, 'click');
            let methodName = formatMethodName(actionName);
            // Handle invalid characters in method names
            methodName = methodName.replace(/\./g, ''); // Remove dots
            methodName = methodName.replace(/\.\.\./g, ''); // Remove ellipses
            // Ensure method name is unique by adding a suffix if needed
            let uniqueMethodName = methodName;
            let counter = 1;
            while (usedClickMethodNames.has(uniqueMethodName)) {
                uniqueMethodName = `${methodName}${counter}`;
                counter++;
            }
            // Add to set of used names
            usedClickMethodNames.add(uniqueMethodName);
            methodName = uniqueMethodName;
            // Get the corresponding getter method name, ensuring it's clean
            const getterName = formatMethodName(element.name).replace(/\./g, '');
            methods.push(`  /**
   * Clicks on ${element.description || element.selector}
   * @returns {this} - For chaining
   */
  ${methodName}(): this {
    this.${getterName}().click();
    return this;
  }`);
        });
    }
    // Generate verification methods
    if (analysis.selectors.length > 0) {
        methods.push(`  /**
   * Verifies that the ${formatClassName(componentName)} component is visible
   * @returns {this} - For chaining
   */
  verifyVisible(): this {
    this.get().should('be.visible');
    return this;
  }`);
    }
    // If no methods were generated, provide a comment
    if (methods.length === 0) {
        return '  // No methods generated - add custom methods here';
    }
    return methods.join('\n\n');
}
/**
 * Format method name using correct conventions
 *
 * @param {string} name - Method name
 * @returns {string} - Formatted method name
 */
function formatMethodName(name) {
    // Remove 'get-' prefix if present
    let methodName = name.replace(/^get-/, '');
    // Ensure method starts with lowercase letter
    methodName = methodName.charAt(0).toLowerCase() + methodName.slice(1);
    // Convert to camelCase
    return methodName
        .replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
        .replace(/^([A-Z])/, match => match.toLowerCase());
}
/**
 * Determine the main selector for the component
 *
 * @param {string} componentName - Component name
 * @param {ComponentAnalysis} analysis - Component analysis
 * @returns {string} - Main component selector
 */
function getMainSelector(componentName, analysis) {
    // Try to find an ID selector first
    if (analysis.ids.length > 0) {
        return analysis.ids[0].selector;
    }
    // Try to find a data attribute selector that might identify the component
    const componentSelectors = analysis.dataAttributes.filter(attr => attr.selector.toLowerCase().includes('component') ||
        attr.selector.toLowerCase().includes(componentName.toLowerCase()));
    if (componentSelectors.length > 0) {
        return componentSelectors[0].selector;
    }
    // Default to a class selector based on component name
    const formattedName = componentName
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .toLowerCase();
    return `.${formattedName}`;
}
/**
 * Modifies an existing page object by adding new methods from component analysis
 *
 * @param {string} pageObjectClassName - Name of the page object class to modify
 * @param {string} pageObjectPath - Path to the page object file (optional)
 * @param {ComponentAnalysis} analysis - Component analysis results
 * @param {string} additionalContext - Additional context for generation
 * @param {string} repoPath - Repository path
 * @returns {Promise<{content: string, existed: boolean, path: string}>} - Modified page object content and status
 */
export async function modifyPageObject(pageObjectClassName, pageObjectPath, analysis, additionalContext = '', repoPath) {
    // Format the class name to ensure consistent casing
    const className = formatClassName(pageObjectClassName);
    // If page object path is not provided, try to find it
    if (!pageObjectPath) {
        pageObjectPath = await findPageObjectFile(className, repoPath);
    }
    // Read the existing page object file
    let existingContent;
    let existed = false;
    try {
        existingContent = await fs.readFile(pageObjectPath, 'utf-8');
        existed = true;
    }
    catch (err) {
        // File doesn't exist, we'll create a new one
        console.error(`Page object file not found at ${pageObjectPath}. Creating new file.`);
        return {
            content: generatePageObject(className, analysis, additionalContext),
            existed: false,
            path: pageObjectPath
        };
    }
    // Parse the existing page object to identify existing methods
    const existingMethods = parseExistingMethods(existingContent);
    // Generate new getters and methods that don't exist yet
    const newGetters = generateNewGetters(analysis.selectors, existingMethods);
    const newMethods = generateNewMethods(className, analysis, existingMethods, additionalContext);
    // Insert the new content into the existing page object
    const modifiedContent = insertNewContent(existingContent, newGetters, newMethods);
    return {
        content: modifiedContent,
        existed: true,
        path: pageObjectPath
    };
}
/**
 * Find a page object file in the repository
 *
 * @param {string} className - Class name to find
 * @param {string} repoPath - Repository path
 * @returns {Promise<string>} - Path to the page object file
 */
async function findPageObjectFile(className, repoPath) {
    // Common page object locations
    const pageObjectsDir = path.join(repoPath, 'spec', 'e2e', 'cypress', 'support', 'page-objects');
    // Possible filenames based on class name
    const possibleNames = [
        `${className.toLowerCase()}.ts`,
        `${className.toLowerCase().replace(/component$/, '')}.ts`,
        `${className.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}.ts`,
        `${kebabCase(className)}.ts`
    ];
    // Search for the file recursively
    async function searchDirectory(dir) {
        try {
            const entries = await fs.readdir(dir, { withFileTypes: true });
            // First check files in this directory
            for (const entry of entries) {
                if (entry.isFile()) {
                    // Check if the filename matches any of our possible names
                    if (possibleNames.includes(entry.name.toLowerCase())) {
                        return path.join(dir, entry.name);
                    }
                    // Also check for class name in the file content for .ts files
                    if (entry.name.endsWith('.ts')) {
                        const fullPath = path.join(dir, entry.name);
                        try {
                            const content = await fs.readFile(fullPath, 'utf-8');
                            if (content.includes(`class ${className}`) ||
                                content.includes(`class ${className.replace(/Component$/, '')}`)) {
                                return fullPath;
                            }
                        }
                        catch (err) {
                            // Ignore read errors
                        }
                    }
                }
            }
            // Then recursively check subdirectories
            for (const entry of entries) {
                if (entry.isDirectory()) {
                    const subPath = await searchDirectory(path.join(dir, entry.name));
                    if (subPath) {
                        return subPath;
                    }
                }
            }
            return null;
        }
        catch (err) {
            console.error(`Error searching directory ${dir}: ${err}`);
            return null;
        }
    }
    // Start the search from the page objects directory
    const filePath = await searchDirectory(pageObjectsDir);
    if (filePath) {
        return filePath;
    }
    // If not found, return a default path based on the class name
    return path.join(pageObjectsDir, `${kebabCase(className)}.ts`);
}
/**
 * Parse existing methods from page object file
 *
 * @param {string} content - File content
 * @returns {Set<string>} - Set of existing method names
 */
function parseExistingMethods(content) {
    const methodNames = new Set();
    // Regular expression to match method declarations
    const methodRegex = /\s+(\w+)\(\s*[^)]*\)\s*[:{\s]/g;
    let match;
    while ((match = methodRegex.exec(content)) !== null) {
        methodNames.add(match[1]);
    }
    return methodNames;
}
/**
 * Generate new getters that don't exist in the page object yet
 *
 * @param {ElementInfo[]} selectors - Element selectors
 * @param {Set<string>} existingMethods - Existing method names
 * @returns {string} - New getter methods
 */
function generateNewGetters(selectors, existingMethods) {
    if (!selectors || selectors.length === 0) {
        return '';
    }
    // Filter out selectors that already have methods
    const newSelectors = selectors.filter(selector => {
        const methodName = formatMethodName(selector.name);
        // Remove dots for valid method names
        const cleanMethodName = methodName.replace(/\./g, '');
        return !existingMethods.has(cleanMethodName);
    });
    if (newSelectors.length === 0) {
        return '';
    }
    // Create a Set to track used method names for new methods
    const usedMethodNames = new Set(existingMethods);
    return newSelectors.map(selector => {
        let methodName = formatMethodName(selector.name);
        // Handle invalid characters in method names
        methodName = methodName.replace(/\./g, ''); // Remove dots
        methodName = methodName.replace(/\.\.\./g, ''); // Remove ellipses
        // Ensure method name is unique by adding a suffix if needed
        let uniqueMethodName = methodName;
        let counter = 1;
        while (usedMethodNames.has(uniqueMethodName)) {
            uniqueMethodName = `${methodName}${counter}`;
            counter++;
        }
        // Add to set of used names
        usedMethodNames.add(uniqueMethodName);
        methodName = uniqueMethodName;
        return `  /**
   * ${selector.description || `Gets element with selector: ${selector.selector}`}
   * @returns {Cypress.Chainable}
   */
  ${methodName}(): Cypress.Chainable {
    return this.get().find('${selector.selector}');
  }`;
    }).join('\n\n');
}
/**
 * Generate new methods that don't exist in the page object yet
 *
 * @param {string} className - Class name
 * @param {ComponentAnalysis} analysis - Component analysis
 * @param {Set<string>} existingMethods - Existing method names
 * @param {string} additionalContext - Additional context
 * @returns {string} - New methods
 */
function generateNewMethods(className, analysis, existingMethods, additionalContext = '') {
    const methods = [];
    // Add click method if it doesn't exist
    if (!existingMethods.has('click') && analysis.selectors.length > 0) {
        methods.push(`  /**
   * Clicks on the ${className} component
   * @returns {this} - For chaining
   */
  click(): this {
    this.get().click();
    return this;
  }`);
    }
    // For each ID and data attribute, generate click methods if they don't exist
    const clickableElements = [...analysis.ids, ...analysis.dataAttributes];
    if (clickableElements.length > 0) {
        // Create a Set to track used method names for click methods
        const usedClickMethodNames = new Set(existingMethods);
        clickableElements.forEach(element => {
            const actionName = element.name.replace(/^get/, 'click');
            let methodName = formatMethodName(actionName);
            // Handle invalid characters in method names
            methodName = methodName.replace(/\./g, ''); // Remove dots
            methodName = methodName.replace(/\.\.\./g, ''); // Remove ellipses
            // Skip if this method already exists
            if (existingMethods.has(methodName)) {
                return;
            }
            // Ensure method name is unique by adding a suffix if needed
            let uniqueMethodName = methodName;
            let counter = 1;
            while (usedClickMethodNames.has(uniqueMethodName)) {
                uniqueMethodName = `${methodName}${counter}`;
                counter++;
            }
            // Add to set of used names
            usedClickMethodNames.add(uniqueMethodName);
            methodName = uniqueMethodName;
            // Get the corresponding getter method name, ensuring it's clean
            const getterName = formatMethodName(element.name).replace(/\./g, '');
            // Only add the method if the corresponding getter exists or will be added
            if (existingMethods.has(getterName)) {
                methods.push(`  /**
   * Clicks on ${element.description || element.selector}
   * @returns {this} - For chaining
   */
  ${methodName}(): this {
    this.${getterName}().click();
    return this;
  }`);
            }
        });
    }
    // Generate verification method if it doesn't exist
    if (!existingMethods.has('verifyVisible') && analysis.selectors.length > 0) {
        methods.push(`  /**
   * Verifies that the ${className} component is visible
   * @returns {this} - For chaining
   */
  verifyVisible(): this {
    this.get().should('be.visible');
    return this;
  }`);
    }
    if (methods.length === 0) {
        return '';
    }
    return methods.join('\n\n');
}
/**
 * Insert new content into existing page object
 *
 * @param {string} existingContent - Existing file content
 * @param {string} newGetters - New getter methods
 * @param {string} newMethods - New interaction methods
 * @returns {string} - Modified content
 */
function insertNewContent(existingContent, newGetters, newMethods) {
    // If there's nothing to add, return the existing content
    if (!newGetters && !newMethods) {
        return existingContent;
    }
    let modifiedContent = existingContent;
    // Find the closing brace of the class
    const lastBraceIndex = modifiedContent.lastIndexOf('}');
    if (lastBraceIndex !== -1) {
        // Insert the new content before the closing brace
        const beforeBrace = modifiedContent.substring(0, lastBraceIndex).trimEnd();
        const afterBrace = modifiedContent.substring(lastBraceIndex);
        // Add getters first, then methods
        let insertedContent = '';
        if (newGetters) {
            insertedContent += `\n\n${newGetters}`;
        }
        if (newMethods) {
            insertedContent += `\n\n${newMethods}`;
        }
        modifiedContent = `${beforeBrace}${insertedContent}\n${afterBrace}`;
    }
    return modifiedContent;
}
/**
 * Convert a string to kebab-case
 *
 * @param {string} str - Input string
 * @returns {string} - Kebab-case string
 */
function kebabCase(str) {
    return str
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .replace(/[\s_]+/g, '-')
        .toLowerCase();
}
