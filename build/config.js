import path from 'path';
/**
 * Configuration options for the Cypress page object generator
 */
export class GeneratorConfig {
    constructor() {
        // Default repository path is empty - must be set in config file
        this.repoPath = '';
        // Default paths for different frameworks
        this.paths = {
            vue: [
                'app/javascript/desktop/components',
                'app/javascript/components'
            ],
            react: [
                'app/javascript/react/components',
                'src/components'
            ],
            coffee: [
                'app/assets/javascripts/desktop/sections',
                'app/assets/javascripts/desktop/components'
            ]
        };
        // Default file extensions
        this.extensions = {
            vue: ['.vue'],
            react: ['.jsx', '.tsx', '.js', '.ts'],
            coffee: ['.coffee']
        };
        // Selector patterns to look for
        this.selectorPatterns = {
            id: /#([a-zA-Z0-9_-]+)/g,
            class: /\.([a-zA-Z0-9_-]+)/g,
            dataAttribute: /\[data-([a-zA-Z0-9_-]+)]/g,
            testId: /\[data-testid="([^"]+)"\]/g
        };
    }
    /**
     * Load a custom configuration for a specific repository
     *
     * @param {string} [repoPath=process.cwd()] - Repository path (defaults to current working directory)
     * @returns {Promise<GeneratorConfig>} - Loaded configuration
     */
    static async loadForRepository(repoPath = process.cwd()) {
        try {
            const fs = await import('fs/promises');
            const pathModule = await import('path');
            const { fileURLToPath } = await import('url');
            // Try to get the directory where the script is located
            let scriptDir;
            try {
                const __filename = fileURLToPath(import.meta.url);
                const __dirname = pathModule.dirname(__filename);
                scriptDir = pathModule.resolve(__dirname, '..'); // Go up one level from /build to root
            }
            catch (err) {
                // Fallback to current working directory
                scriptDir = process.cwd();
            }
            // List of possible config locations to try
            const possibleConfigPaths = [
                pathModule.join(repoPath, '.cypress-po-generator.json'), // Config in current working directory
                pathModule.join(scriptDir, '.cypress-po-generator.json'), // Config in script directory
            ];
            // Try each possible config path
            let configFile = null;
            let configPath = null;
            for (const potentialPath of possibleConfigPaths) {
                try {
                    configFile = await fs.readFile(potentialPath, 'utf-8');
                    configPath = potentialPath;
                    console.error(`Found config file at: ${configPath}`);
                    break; // Stop once we find a valid config file
                }
                catch (err) {
                    // Continue to next path
                    console.error(`No config found at: ${potentialPath}`);
                }
            }
            if (configFile) {
                try {
                    const configData = JSON.parse(configFile);
                    const config = new GeneratorConfig();
                    // Set repository path
                    if (configData.repoPath) {
                        config.repoPath = configData.repoPath;
                    }
                    else {
                        throw new Error('Repository path not defined in configuration file');
                    }
                    // Merge with default config
                    if (configData.paths) {
                        Object.assign(config.paths, configData.paths);
                    }
                    if (configData.extensions) {
                        Object.assign(config.extensions, configData.extensions);
                    }
                    if (configData.selectorPatterns) {
                        Object.assign(config.selectorPatterns, configData.selectorPatterns);
                    }
                    return config;
                }
                catch (err) {
                    console.error(`Error parsing config file: ${err}`);
                    throw err;
                }
            }
            else {
                // If config file doesn't exist or has errors, provide a clear error message
                console.error(`No valid configuration file found`);
                const config = new GeneratorConfig();
                // Log guidance for the user
                console.error(`Please create a .cypress-po-generator.json file with the following content:`);
                console.error(`{
  "repoPath": "/absolute/path/to/your/repository",
  "paths": {
    "vue": ["path/to/vue/components"],
    "react": ["path/to/react/components"],
    "coffee": ["path/to/coffee/components"]
  }
}`);
                return config;
            }
        }
        catch (err) {
            console.error(`Error loading config: ${err}`);
            return new GeneratorConfig();
        }
    }
    /**
     * Load configuration from the current working directory
     *
     * @returns {Promise<GeneratorConfig>} - Loaded configuration
     */
    static async loadDefault() {
        try {
            // First try to load from current directory
            const config = await this.loadForRepository();
            // If repoPath is not set, this is an error
            if (!config.repoPath) {
                throw new Error('Repository path not defined in configuration file. Please add "repoPath" to .cypress-po-generator.json');
            }
            return config;
        }
        catch (error) {
            console.error(`Error loading default configuration: ${error}`);
            throw error;
        }
    }
    /**
     * Get the default output path for page objects
     *
     * @param {string} [category] - Optional category for organizing page objects
     * @returns {string} - Default output path
     */
    getDefaultOutputPath(category) {
        const basePath = path.join(this.repoPath, 'spec/e2e/cypress/support/page-objects');
        return category ? path.join(basePath, category) : basePath;
    }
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
