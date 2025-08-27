/**
 * Component analysis result containing extracted data
 */
export declare class ComponentAnalysis {
    selectors: any[];
    ids: any[];
    dataAttributes: any[];
    methods: any[];
    componentStructure: any;
    dependencies: any[];
    foundInFiles: string[];
    constructor();
}
/**
 * Represents a selector or element found in the component
 */
export declare class ElementInfo {
    name: string;
    selector: string;
    type: string;
    description: string;
    constructor(name: string, selector: string, type: string, description?: string);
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
export declare function analyzeComponent(componentName: any, repoPath?: string, componentType?: string): Promise<ComponentAnalysis>;
