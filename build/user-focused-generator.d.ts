import { CodeAnalysisResult } from './code-analyzer.js';
/**
 * Generates user-focused Cypress page objects based on DOM structure and feature description
 */
export declare class UserFocusedGenerator {
    /**
     * Format element name for consistency
     *
     * @param {string} name - Element name
     * @returns {string} - Formatted element name
     */
    private static formatElementName;
    /**
     * Format method name for consistency
     *
     * @param {string} name - Method name
     * @returns {string} - Formatted method name
     */
    private static formatMethodName;
    /**
     * Convert string to title case
     *
     * @param {string} str - Input string
     * @returns {string} - Title case string
     */
    private static toTitleCase;
    /**
     * Generate a Cypress page object class focused on user interactions
     *
     * @param {string} className - Page object class name
     * @param {string} domStructure - HTML string representing the DOM structure
     * @param {string} featureDescription - Description of the feature
     * @param {CodeAnalysisResult} codeAnalysis - Code analysis result (optional)
     * @returns {string} - Generated page object class code
     */
    static generatePageObject(className: string, domStructure: string, featureDescription: string, codeAnalysis?: CodeAnalysisResult): string;
    /**
     * Extract key elements from DOM structure
     *
     * @param {string} domStructure - HTML string representing the DOM structure
     * @returns {Map<string, ElementInfo>} - Map of element names to element info
     */
    private static extractKeyElements;
    /**
     * Extract interactive elements from DOM structure
     *
     * @param {string} domStructure - HTML string representing the DOM structure
     * @returns {Map<string, ElementInfo>} - Map of element names to element info
     */
    private static extractInteractiveElements;
    /**
     * Extract user flows from feature description
     *
     * @param {string} featureDescription - Description of the feature
     * @returns {Array<{name: string, description: string}>} - Array of user flows
     */
    private static extractUserFlows;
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
    private static generatePageObjectCode;
    /**
     * Find elements that are relevant to a specific user flow
     *
     * @param {string} flowName - Name of the flow
     * @param {string} flowDescription - Description of the flow
     * @param {Map<string, ElementInfo>} elements - Map of element names to element info
     * @param {Map<string, ElementInfo>} interactiveElements - Map of interactive element names to element info
     * @returns {ElementInfo[]} - Array of relevant elements
     */
    private static findRelevantElementsForFlow;
    /**
     * Extract common action patterns from flow name and description
     *
     * @param {string} flowName - Name of the flow
     * @param {string} flowDescription - Description of the flow
     * @returns {string[]} - Array of action patterns
     */
    private static extractActionPatterns;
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
    private static generateFlowImplementation;
}
