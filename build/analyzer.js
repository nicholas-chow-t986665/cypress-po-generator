import { promises as fs } from 'fs';
import path from 'path';
import { GeneratorConfig } from './config.js';
/**
 * Component analysis result containing extracted data
 */
export class ComponentAnalysis {
    constructor() {
        this.selectors = [];
        this.ids = [];
        this.dataAttributes = [];
        this.methods = [];
        this.componentStructure = {};
        this.dependencies = [];
        this.foundInFiles = [];
    }
}
/**
 * Represents a selector or element found in the component
 */
export class ElementInfo {
    constructor(name, selector, type, description = '') {
        this.name = name;
        this.selector = selector;
        this.type = type; // 'id', 'class', 'data-attribute', etc.
        this.description = description;
    }
}
/**
 * Detect component type based on files found by scanning the entire repository
 *
 * @param {string} componentName - Name of the component to analyze
 * @param {string} repoPath - Path to the repository
 * @returns {Promise<string[]>} - Detected component types (['vue', 'react', 'coffee'])
 */
async function detectComponentType(componentName, repoPath) {
    // If repository path is not provided, get it from config
    if (!repoPath) {
        const config = await GeneratorConfig.loadDefault();
        repoPath = config.repoPath;
        if (!repoPath) {
            throw new Error('Repository path not defined in configuration');
        }
    }
    try {
        // Recursive function to scan directories
        async function scanDirectory(dirPath) {
            const results = {
                vue: false,
                react: false,
                coffee: false
            };
            try {
                const entries = await fs.readdir(dirPath, { withFileTypes: true });
                for (const entry of entries) {
                    const fullPath = path.join(dirPath, entry.name);
                    if (entry.isDirectory()) {
                        // Skip node_modules, .git, and other common large directories
                        if (['node_modules', '.git', 'tmp', 'log', 'coverage', 'dist', 'build'].includes(entry.name)) {
                            continue;
                        }
                        // Recursively scan subdirectory
                        const subResults = await scanDirectory(fullPath);
                        if (subResults.vue)
                            results.vue = true;
                        if (subResults.react)
                            results.react = true;
                        if (subResults.coffee)
                            results.coffee = true;
                        // Early return if all types are found
                        if (results.vue && results.react && results.coffee) {
                            return results;
                        }
                    }
                    else if (entry.isFile()) {
                        // Check file extensions
                        const fileName = entry.name;
                        if (fileName.toLowerCase().includes(componentName.toLowerCase())) {
                            if (fileName.endsWith('.vue'))
                                results.vue = true;
                            if (fileName.endsWith('.jsx') || fileName.endsWith('.tsx'))
                                results.react = true;
                            if (fileName.endsWith('.coffee'))
                                results.coffee = true;
                            // Early return if all types are found
                            if (results.vue && results.react && results.coffee) {
                                return results;
                            }
                        }
                    }
                }
            }
            catch (err) {
                console.error(`Error scanning directory ${dirPath}: ${err}`);
            }
            return results;
        }
        console.error(`Scanning repository ${repoPath} to detect component type for ${componentName}`);
        const results = await scanDirectory(repoPath);
        // Return the detected types as an array
        const detectedTypes = [];
        if (results.vue)
            detectedTypes.push('vue');
        if (results.react)
            detectedTypes.push('react');
        if (results.coffee)
            detectedTypes.push('coffee');
        // Default to Vue if no types detected
        return detectedTypes.length > 0 ? detectedTypes : ['vue'];
    }
    catch (err) {
        console.error(`Error detecting component types: ${err}`);
        return ['vue'];
    }
}
/**
 * Find component files in the repository by recursively scanning the repository
 *
 * @param {string} componentName - Name of the component to find
 * @param {string} repoPath - Repository path
 * @param {string} componentType - Type of component ('vue', 'react', 'coffee')
 * @returns {Promise<string[]>} - Paths to component files
 */
async function findComponentFiles(componentName, repoPath, componentType) {
    // If repository path is not provided, get it from config
    if (!repoPath) {
        const config = await GeneratorConfig.loadDefault();
        repoPath = config.repoPath;
        if (!repoPath) {
            throw new Error('Repository path not defined in configuration');
        }
    }
    // Determine file extensions based on component type
    let extensions = [];
    switch (componentType) {
        case 'vue':
            extensions = ['.vue'];
            break;
        case 'react':
            extensions = ['.jsx', '.tsx', '.js', '.ts'];
            break;
        case 'coffee':
            extensions = ['.coffee'];
            break;
        default:
            extensions = ['.vue', '.jsx', '.tsx', '.js', '.ts', '.coffee'];
    }
    // Recursive function to scan directories
    async function scanDirectory(dirPath) {
        const results = [];
        try {
            const entries = await fs.readdir(dirPath, { withFileTypes: true });
            for (const entry of entries) {
                const fullPath = path.join(dirPath, entry.name);
                if (entry.isDirectory()) {
                    // Skip node_modules, .git, and other common large directories
                    if (['node_modules', '.git', 'tmp', 'log', 'coverage', 'dist', 'build'].includes(entry.name)) {
                        continue;
                    }
                    // Recursively scan subdirectory
                    const subResults = await scanDirectory(fullPath);
                    results.push(...subResults);
                }
                else if (entry.isFile()) {
                    // Check if file matches component name and extension
                    const fileName = entry.name;
                    const fileNameLower = fileName.toLowerCase();
                    const componentNameLower = componentName.toLowerCase();
                    // Normalize component name for different naming conventions
                    const normalizedComponentName = componentNameLower
                        .replace(/component$/, '') // Remove trailing "component" if present
                        .replace(/[_\-\s]/g, ''); // Remove underscores, hyphens, and spaces
                    // Normalize file name for comparison
                    const normalizedFileName = fileNameLower
                        .replace(/[_\-\s]/g, '') // Remove underscores, hyphens, and spaces
                        .replace(/\..*$/, ''); // Remove file extension
                    // Check if the file has the correct extension
                    const hasCorrectExtension = extensions.some(ext => fileName.endsWith(ext));
                    // Different matching strategies (from strict to loose)
                    const exactMatch = normalizedFileName === normalizedComponentName;
                    const containsMatch = normalizedFileName.includes(normalizedComponentName);
                    const partialMatch = normalizedComponentName.split(/(?=[A-Z])/).some(part => {
                        const normalizedPart = part.toLowerCase().trim();
                        return normalizedPart.length > 3 && normalizedFileName.includes(normalizedPart);
                    });
                    // Logic for related components (e.g., "inbox_filter_dialog_view" related to "InboxViewComponent")
                    const contextualMatch = componentNameLower.includes("view") && normalizedFileName.includes("view") ||
                        componentNameLower.includes("dialog") && normalizedFileName.includes("dialog") ||
                        componentNameLower.includes("modal") && normalizedFileName.includes("modal") ||
                        componentNameLower.includes("form") && normalizedFileName.includes("form") ||
                        componentNameLower.includes("list") && normalizedFileName.includes("list") ||
                        componentNameLower.includes("item") && normalizedFileName.includes("item");
                    if (hasCorrectExtension && (exactMatch || containsMatch || partialMatch || contextualMatch)) {
                        console.error(`Found matching component file: ${fileName} for ${componentName}`);
                        results.push(fullPath);
                    }
                }
            }
        }
        catch (err) {
            console.error(`Error scanning directory ${dirPath}: ${err}`);
        }
        return results;
    }
    console.error(`Scanning repository ${repoPath} for ${componentName} (${componentType})`);
    const componentFiles = await scanDirectory(repoPath);
    console.error(`Found ${componentFiles.length} matching files`);
    return componentFiles;
}
/**
 * Extract selectors from Vue component
 *
 * @param {string} filePath - Path to Vue component
 * @returns {Promise<ElementInfo[]>} - Extracted element info
 */
async function extractVueSelectors(filePath) {
    try {
        const content = await fs.readFile(filePath, 'utf-8');
        const elements = [];
        // Extract IDs
        const idRegex = /id=["']([^"']+)["']/g;
        let match;
        while ((match = idRegex.exec(content)) !== null) {
            const id = match[1];
            elements.push(new ElementInfo(camelCase(`get-${id}`), `#${id}`, 'id', `Element with ID ${id}`));
        }
        // Extract data attributes with more comprehensive regex
        const dataAttrRegex = /data-[\w-]+=["']([^"']+)["']/g;
        while ((match = dataAttrRegex.exec(content)) !== null) {
            const fullAttr = match[0].split('=')[0]; // Extract the attribute name
            const attrValue = match[1]; // Extract the attribute value
            // Clean the attribute value for method name generation (handle dynamic values)
            const cleanValue = attrValue.replace(/[{}\.]/g, '').replace(/\s+/g, '-');
            elements.push(new ElementInfo(camelCase(`get-${fullAttr}-${cleanValue}`), `[${fullAttr}="${attrValue}"]`, 'data-attribute', `Element with attribute ${fullAttr}="${attrValue}"`));
        }
        // Extract data-cy and data-test attributes (common in testing)
        const dataCyRegex = /(data-cy|data-test)=["']([^"']+)["']/g;
        while ((match = dataCyRegex.exec(content)) !== null) {
            const attrName = match[1];
            const attrValue = match[2];
            elements.push(new ElementInfo(camelCase(`get-${attrValue}`), `[${attrName}="${attrValue}"]`, 'test-attribute', `Element with ${attrName}="${attrValue}"`));
        }
        // Extract data-testid attributes (common in testing frameworks)
        const testIdRegex = /data-testid=["']([^"']+)["']/g;
        while ((match = testIdRegex.exec(content)) !== null) {
            const testId = match[1];
            elements.push(new ElementInfo(camelCase(`get-${testId}`), `[data-testid="${testId}"]`, 'test-id', `Element with test ID "${testId}"`));
        }
        // Extract classes with test-* or cy-* prefixes (common for testing)
        const testClassRegex = /class=["']([^"']*\b(test-|cy-)[^"'\s]+)/g;
        while ((match = testClassRegex.exec(content)) !== null) {
            const className = match[1].trim();
            if (className.startsWith('test-') || className.startsWith('cy-')) {
                elements.push(new ElementInfo(camelCase(`get-${className}`), `.${className}`, 'class', `Element with class ${className}`));
            }
        }
        // Extract form elements
        const formElementsRegex = /<(input|button|select|textarea)(?:[^>]*name=["']([^"']+)["'])?[^>]*>/g;
        while ((match = formElementsRegex.exec(content)) !== null) {
            const elementType = match[1];
            const name = match[2] || '';
            if (name) {
                elements.push(new ElementInfo(camelCase(`get-${elementType}-${name}`), `${elementType}[name="${name}"]`, 'form-element', `${elementType.charAt(0).toUpperCase() + elementType.slice(1)} element with name "${name}"`));
            }
        }
        // Extract elements with aria-label (good for accessibility testing)
        const ariaLabelRegex = /aria-label=["']([^"']+)["']/g;
        while ((match = ariaLabelRegex.exec(content)) !== null) {
            const label = match[1];
            elements.push(new ElementInfo(camelCase(`get-${label.replace(/\s+/g, '-')}`), `[aria-label="${label}"]`, 'aria', `Element with aria-label "${label}"`));
        }
        // Extract elements with placeholder
        const placeholderRegex = /placeholder=["']([^"']+)["']/g;
        while ((match = placeholderRegex.exec(content)) !== null) {
            const placeholder = match[1];
            elements.push(new ElementInfo(camelCase(`get-${placeholder.replace(/\s+/g, '-')}`), `[placeholder="${placeholder}"]`, 'placeholder', `Element with placeholder "${placeholder}"`));
        }
        return elements;
    }
    catch (err) {
        console.error(`Error extracting Vue selectors: ${err}`);
        return [];
    }
}
/**
 * Extract selectors from CoffeeScript files
 *
 * @param {string} filePath - Path to CoffeeScript file
 * @returns {Promise<ElementInfo[]>} - Extracted element info
 */
async function extractCoffeeSelectors(filePath) {
    try {
        const content = await fs.readFile(filePath, 'utf-8');
        const elements = [];
        // Extract jQuery selectors with improved regex
        const jqueryRegex = /\$\(['"](#[^'"]+|.[^'"]+|\[[\w\-\=\^'"]+\]|[^'"]+)["']\)/g;
        let match;
        while ((match = jqueryRegex.exec(content)) !== null) {
            const selector = match[1].trim();
            // Determine selector type
            let type = 'selector';
            if (selector.startsWith('#')) {
                type = 'id';
            }
            else if (selector.startsWith('.')) {
                type = 'class';
            }
            else if (selector.startsWith('[data-')) {
                type = 'data-attribute';
            }
            // Clean the selector name for method name generation
            const cleanName = selector.replace(/[#.\[\]="']/g, '').replace(/^data-/, '');
            elements.push(new ElementInfo(camelCase(`get-${cleanName}`), selector, type, `Element selected with ${selector}`));
        }
        // Extract element references like @$element
        const elementRefRegex = /@\$([\w]+)/g;
        while ((match = elementRefRegex.exec(content)) !== null) {
            const elementName = match[1];
            elements.push(new ElementInfo(camelCase(`get-${elementName}`), `[data-ref="${elementName}"], .${elementName}, #${elementName}`, 'reference', `Element referenced as ${elementName}`));
        }
        // Extract find method calls like @find('.selector')
        const findRegex = /\.find\(['"](.[^'"]+|#[^'"]+|\[[\w\-\=\^'"]+\])["']\)/g;
        while ((match = findRegex.exec(content)) !== null) {
            const selector = match[1].trim();
            // Determine selector type
            let type = 'selector';
            if (selector.startsWith('#')) {
                type = 'id';
            }
            else if (selector.startsWith('.')) {
                type = 'class';
            }
            else if (selector.includes('data-')) {
                type = 'data-attribute';
            }
            // Clean the selector name for method name generation
            const cleanName = selector.replace(/[#.\[\]="']/g, '').replace(/^data-/, '');
            elements.push(new ElementInfo(camelCase(`get-${cleanName}`), selector, type, `Element found with ${selector}`));
        }
        // Extract variables assigned to selectors
        const variableSelectorRegex = /([\w]+)\s*=\s*\$\(['"](.[^'"]+|#[^'"]+|\[[\w\-\=\^'"]+\])["']\)/g;
        while ((match = variableSelectorRegex.exec(content)) !== null) {
            const variableName = match[1];
            const selector = match[2].trim();
            elements.push(new ElementInfo(camelCase(`get-${variableName}`), selector, 'variable-selector', `Element assigned to variable ${variableName}`));
        }
        // Extract data-cy and data-test attributes
        const dataCyRegex = /\[\s*(data-cy|data-test)\s*=\s*["']([^"']+)["']\s*\]/g;
        while ((match = dataCyRegex.exec(content)) !== null) {
            const attrName = match[1];
            const attrValue = match[2];
            elements.push(new ElementInfo(camelCase(`get-${attrValue}`), `[${attrName}="${attrValue}"]`, 'test-attribute', `Element with ${attrName}="${attrValue}"`));
        }
        // Extract button and link elements with text
        const buttonRegex = /button\s*text:\s*["']([^"']+)["']/g;
        while ((match = buttonRegex.exec(content)) !== null) {
            const buttonText = match[1];
            elements.push(new ElementInfo(camelCase(`get-button-${buttonText.replace(/\s+/g, '-')}`), `button:contains("${buttonText}")`, 'button', `Button with text "${buttonText}"`));
        }
        // Extract links with specific text
        const linkRegex = /a\s*text:\s*["']([^"']+)["']/g;
        while ((match = linkRegex.exec(content)) !== null) {
            const linkText = match[1];
            elements.push(new ElementInfo(camelCase(`get-link-${linkText.replace(/\s+/g, '-')}`), `a:contains("${linkText}")`, 'link', `Link with text "${linkText}"`));
        }
        return elements;
    }
    catch (err) {
        console.error(`Error extracting CoffeeScript selectors: ${err}`);
        return [];
    }
}
/**
 * Extract selectors from React components
 *
 * @param {string} filePath - Path to React component
 * @returns {Promise<ElementInfo[]>} - Extracted element info
 */
async function extractReactSelectors(filePath) {
    try {
        const content = await fs.readFile(filePath, 'utf-8');
        const elements = [];
        // Extract data-testid attributes (common in React testing)
        const testIdRegex = /data-testid=["']([^"']+)["']/g;
        let match;
        while ((match = testIdRegex.exec(content)) !== null) {
            const testId = match[1];
            elements.push(new ElementInfo(camelCase(`get-${testId}`), `[data-testid="${testId}"]`, 'test-id', `Element with test ID ${testId}`));
        }
        // Extract other common test attributes
        const testAttrRegex = /(data-cy|data-test)=["']([^"']+)["']/g;
        while ((match = testAttrRegex.exec(content)) !== null) {
            const attrName = match[1];
            const attrValue = match[2];
            elements.push(new ElementInfo(camelCase(`get-${attrValue}`), `[${attrName}="${attrValue}"]`, 'test-attribute', `Element with ${attrName}=${attrValue}`));
        }
        // Extract IDs
        const idRegex = /id=["']([^"']+)["']/g;
        while ((match = idRegex.exec(content)) !== null) {
            const id = match[1];
            elements.push(new ElementInfo(camelCase(`get-${id}`), `#${id}`, 'id', `Element with ID ${id}`));
        }
        return elements;
    }
    catch (err) {
        console.error(`Error extracting React selectors: ${err}`);
        return [];
    }
}
/**
 * Analyze a component and extract its structure and selectors
 *
 * @param {string} componentName - Name of the component to analyze
 * @param {string} [repoPath] - Path to the repository root (defaults to current working directory)
 * @param {string} componentType - Type of component ('vue', 'react', 'coffee', 'auto')
 *                               When 'auto' is specified, it will detect and process both Vue and CoffeeScript files
 * @returns {Promise<ComponentAnalysis>} - Analysis result
 */
export async function analyzeComponent(componentName, repoPath = process.cwd(), componentType = 'auto') {
    try {
        // If no repository path provided, load from config
        if (!repoPath) {
            const config = await GeneratorConfig.loadDefault();
            repoPath = config.repoPath;
            if (!repoPath) {
                throw new Error('Repository path not defined in configuration');
            }
        }
        // Auto-detect component types if not specified
        let componentTypes = [];
        if (componentType === 'auto') {
            componentTypes = await detectComponentType(componentName, repoPath);
        }
        else {
            componentTypes = [componentType];
        }
        // Find component files for all detected types
        let componentFiles = [];
        for (const type of componentTypes) {
            const files = await findComponentFiles(componentName, repoPath, type);
            componentFiles = [...componentFiles, ...files];
        }
        // If no files found in repository paths, check the current directory for test files
        if (componentFiles.length === 0) {
            console.error(`No component files found in repository. Checking current directory...`);
            try {
                const fs = await import('fs/promises');
                // Check for both Vue and CoffeeScript test files
                const testFiles = ['test-component.vue', 'test-component.coffee'];
                let foundTestFile = false;
                for (const testFile of testFiles) {
                    try {
                        await fs.access(testFile);
                        console.error(`Found local test file: ${testFile}`);
                        componentFiles.push(testFile);
                        foundTestFile = true;
                    }
                    catch (err) {
                        // This file doesn't exist, try the next one
                    }
                }
                if (!foundTestFile) {
                    throw new Error(`No files found for component ${componentName}`);
                }
            }
            catch (err) {
                throw new Error(`No files found for component ${componentName}`);
            }
        }
        if (componentFiles.length === 0) {
            throw new Error(`No files found for component ${componentName}`);
        }
        // Create analysis object
        const analysis = new ComponentAnalysis();
        analysis.foundInFiles = componentFiles;
        // Extract selectors based on file extension
        for (const filePath of componentFiles) {
            let elements = [];
            // Determine file type by extension
            if (filePath.endsWith('.vue')) {
                elements = await extractVueSelectors(filePath);
            }
            else if (filePath.endsWith('.jsx') || filePath.endsWith('.tsx') || filePath.endsWith('.js') || filePath.endsWith('.ts')) {
                elements = await extractReactSelectors(filePath);
            }
            else if (filePath.endsWith('.coffee')) {
                elements = await extractCoffeeSelectors(filePath);
            }
            // Add extracted elements to analysis
            for (const element of elements) {
                analysis.selectors.push(element);
                // Categorize by type
                if (element.type === 'id') {
                    analysis.ids.push(element);
                }
                else if (element.type.includes('data')) {
                    analysis.dataAttributes.push(element);
                }
            }
        }
        return analysis;
    }
    catch (err) {
        console.error(`Error analyzing component: ${err}`);
        throw err;
    }
}
/**
 * Convert a string to camelCase
 *
 * @param {string} str - String to convert
 * @returns {string} - camelCase string
 */
function camelCase(str) {
    return str
        .replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
        .replace(/^([A-Z])/, match => match.toLowerCase());
}
