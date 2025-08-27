/**
 * Generates a Cypress page object class from component analysis
 *
 * @param {string} componentName - Name of the component
 * @param {ComponentAnalysis} analysis - Component analysis results
 * @param {string} additionalContext - Additional context for generation
 * @returns {string} - Generated page object class code
 */
export declare function generatePageObject(componentName: any, analysis: any, additionalContext?: string): string;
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
export declare function modifyPageObject(pageObjectClassName: any, pageObjectPath: any, analysis: any, additionalContext: string, repoPath: any): Promise<{
    content: any;
    existed: boolean;
    path: any;
}>;
