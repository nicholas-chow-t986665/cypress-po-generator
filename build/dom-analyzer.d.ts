import { ElementInfo } from './analyzer.js';
/**
 * Analyzes DOM structure strings to extract elements and their relationships
 */
export declare class DomAnalyzer {
    /**
     * Analyzes a DOM structure string and extracts element information
     *
     * @param {string} domStructure - HTML string representing the DOM structure
     * @returns {ElementInfo[]} - Array of element information
     */
    static analyzeDomStructure(domStructure: string): ElementInfo[];
    /**
     * Analyzes DOM structure to identify potential interactions and behaviors
     *
     * @param {string} domStructure - HTML string representing the DOM structure
     * @returns {Object} - Object containing behavior analysis
     */
    static analyzeBehavior(domStructure: string): any;
    /**
     * Generate helper methods based on DOM structure analysis
     *
     * @param {string} domStructure - HTML string representing the DOM structure
     * @returns {Object[]} - Array of helper method definitions
     */
    static generateHelperMethods(domStructure: string): any[];
    /**
     * Format method name using correct conventions
     *
     * @param {string} name - Method name
     * @returns {string} - Formatted method name
     */
    private static formatMethodName;
}
