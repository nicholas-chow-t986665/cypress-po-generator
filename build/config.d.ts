/**
 * Configuration options for the Cypress page object generator
 */
export declare class GeneratorConfig {
    repoPath: string;
    paths: {
        vue: string[];
        react: string[];
        coffee: string[];
        [key: string]: string[];
    };
    extensions: {
        vue: string[];
        react: string[];
        coffee: string[];
        [key: string]: string[];
    };
    selectorPatterns: {
        id: RegExp;
        class: RegExp;
        dataAttribute: RegExp;
        testId: RegExp;
        [key: string]: RegExp;
    };
    constructor();
    /**
     * Load a custom configuration for a specific repository
     *
     * @param {string} [repoPath=process.cwd()] - Repository path (defaults to current working directory)
     * @returns {Promise<GeneratorConfig>} - Loaded configuration
     */
    static loadForRepository(repoPath?: string): Promise<GeneratorConfig>;
    /**
     * Load configuration from the current working directory
     *
     * @returns {Promise<GeneratorConfig>} - Loaded configuration
     */
    static loadDefault(): Promise<GeneratorConfig>;
    /**
     * Get the default output path for page objects
     *
     * @param {string} [category] - Optional category for organizing page objects
     * @returns {string} - Default output path
     */
    getDefaultOutputPath(category: any): string;
}
/**
 * Example configuration file format (.cypress-po-generator.json):
 *
 * {
 *   "paths": {
 *     "vue": [
 *       "custom/path/to/vue/components"
 *     ],
 *     "react": [
 *       "custom/path/to/react/components"
 *     ],
 *     "coffee": [
 *       "custom/path/to/coffee/components"
 *     ]
 *   },
 *   "extensions": {
 *     "vue": [".vue"],
 *     "react": [".jsx", ".tsx", ".js"],
 *     "coffee": [".coffee"]
 *   },
 *   "selectorPatterns": {
 *     "customAttribute": "\\[custom-attr=\\"([^\\"]*)\\"\\"\\]"
 *   }
 * }
 */ 
