#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import path from "path";
import { z } from "zod";
import { modifyPageObject } from "./generator.js";
import { GeneratorConfig } from "./config.js";
import { CodeAnalyzer } from "./code-analyzer.js";
import { UserFocusedGenerator } from "./user-focused-generator.js";
// Create an MCP server
const server = new McpServer({
    name: "cypress-po-generator",
    version: "0.1.0"
});
// Add a tool for modifying existing Cypress page objects
server.tool("modify_page_object", {
    pageObjectClassName: z.string().describe("Name of the page object class to modify"),
    componentName: z.string().describe("Name of the component to analyze for new methods"),
    pageObjectPath: z.string().optional().describe("Optional path to the page object file (will try to find it automatically if not provided)"),
    componentType: z.enum(["vue", "react", "coffee", "auto"]).default("auto").describe("Type of component (vue, react, coffee, or auto-detect)"),
    additionalContext: z.string().optional().describe("Any additional context about the component to help with generation")
}, async ({ pageObjectClassName, componentName, pageObjectPath, componentType, additionalContext }) => {
    try {
        // Load configuration to get repository path
        const config = await GeneratorConfig.loadDefault();
        console.error(`Processing page object: ${pageObjectClassName} in repository: ${config.repoPath}`);
        // Directly find the page object file without analyzing the component
        const pageObjectFile = pageObjectPath || await findPageObjectFile(pageObjectClassName, config.repoPath);
        // Create a simple placeholder analysis for the modifyPageObject function
        const simpleAnalysis = { selectors: [], ids: [], dataAttributes: [], methods: [], componentStructure: {}, dependencies: [], foundInFiles: [] };
        // Modify the existing page object
        const result = await modifyPageObject(pageObjectClassName, pageObjectFile, simpleAnalysis, additionalContext, config.repoPath);
        // If the page object was found and modified successfully
        if (result.existed) {
            try {
                // Make sure the directory exists
                const fs = await import('fs/promises');
                const dirname = path.dirname(result.path);
                await fs.mkdir(dirname, { recursive: true });
                // Write the modified page object to the file
                await fs.writeFile(result.path, result.content, 'utf-8');
                console.error(`Modified page object saved to: ${result.path}`);
            }
            catch (saveError) {
                console.error(`Error saving modified page object to file: ${saveError}`);
            }
        }
        else {
            // This is a new page object that didn't exist before
            try {
                // Make sure the directory exists
                const fs = await import('fs/promises');
                const dirname = path.dirname(result.path);
                await fs.mkdir(dirname, { recursive: true });
                // Write the new page object to the file
                await fs.writeFile(result.path, result.content, 'utf-8');
                console.error(`New page object saved to: ${result.path}`);
            }
            catch (saveError) {
                console.error(`Error saving new page object to file: ${saveError}`);
            }
        }
        return {
            content: [
                {
                    type: "text",
                    text: result.content,
                },
            ],
            metadata: {
                path: result.path,
                existed: result.existed
            }
        };
    }
    catch (error) {
        console.error(`Error modifying page object: ${error}`);
        return {
            content: [
                {
                    type: "text",
                    text: `Error modifying page object: ${error instanceof Error ? error.message : String(error)}`,
                },
            ],
            isError: true,
        };
    }
});
// Add a tool for creating page objects based on DOM structure and application code
server.tool("create_page_object", {
    pageObjectClassName: z.string().describe("Name of the page object class to modify"),
    domStructure: z.string().describe("HTML string representing the DOM structure"),
    pageObjectPath: z.string().optional().describe("Optional path to the page object file (will try to find it automatically if not provided)"),
    featureDescription: z.string().describe("Description of the feature to help analyze the application behavior"),
    appPath: z.string().optional().describe("Path to the application code (if different from repository path)")
}, async (params) => {
    // Safely extract parameters with proper mutability
    const { pageObjectClassName, featureDescription } = params;
    // Use let for pageObjectPath since it might be modified later
    let pageObjectPath = params.pageObjectPath;
    const appPath = params.appPath;
    // Special handling for domStructure to avoid JSON parsing issues with HTML
    const domStructure = params.domStructure;
    try {
        // Load configuration to get repository path
        const config = await GeneratorConfig.loadDefault();
        console.error(`Analyzing DOM structure and feature for ${pageObjectClassName}`);
        // Process the DOM structure - handle base64 encoded HTML for complex structures
        let sanitizedDomStructure = '';
        // Check if domStructure is base64 encoded (contains only base64 chars)
        if (typeof domStructure === 'string' && /^[A-Za-z0-9+/=]+$/.test(domStructure.trim())) {
            try {
                // Try to decode as base64
                console.error('Detected base64 encoded HTML, attempting to decode...');
                const decoded = Buffer.from(domStructure, 'base64').toString('utf-8');
                sanitizedDomStructure = decoded;
                console.error('Successfully decoded base64 HTML content');
            }
            catch (decodeErr) {
                console.error(`Error decoding base64: ${decodeErr}`);
                // If decode fails, use as-is
                sanitizedDomStructure = domStructure;
            }
        }
        else {
            // Regular input - process normally
            sanitizedDomStructure = typeof domStructure === 'string'
                ? domStructure
                : JSON.stringify(domStructure);
        }
        // Log the first 100 chars of DOM structure for debugging
        console.error(`DOM structure type: ${typeof domStructure}`);
        console.error(`DOM structure sample: ${sanitizedDomStructure.substring(0, 100)}...`);
        // Use the DOM analyzer to extract elements and behaviors from the DOM structure
        // Use the UserFocusedGenerator to create a focused page object based on the DOM and feature
        const actualAppPath = appPath || config.repoPath;
        const codeAnalysis = await CodeAnalyzer.analyzeFeature(featureDescription, actualAppPath);
        // Generate the page object using the user-focused approach
        const pageObjectContent = UserFocusedGenerator.generatePageObject(pageObjectClassName, sanitizedDomStructure, featureDescription, codeAnalysis);
        // Find the page object file
        if (!pageObjectPath) {
            pageObjectPath = await findPageObjectFile(pageObjectClassName, config.repoPath);
        }
        // Read the existing page object file if it exists
        let existingContent = '';
        let existed = false;
        let modifiedContent = pageObjectContent;
        const fs = await import('fs/promises');
        // Check if the file exists and read its content
        try {
            existingContent = await fs.readFile(pageObjectPath, 'utf-8');
            existed = true;
            // Preserve existing content and append the new class to the end
            modifiedContent = existingContent + '\n\n' + pageObjectContent;
            console.error(`Found existing page object file. Appending new content.`);
        }
        catch (readErr) {
            // File doesn't exist, we'll create it with just the new content
            console.error(`Page object file not found at ${pageObjectPath}. Creating new file.`);
        }
        // Write the modified page object to the file
        try {
            const dirname = path.dirname(pageObjectPath);
            await fs.mkdir(dirname, { recursive: true });
            await fs.writeFile(pageObjectPath, modifiedContent, 'utf-8');
            console.error(`Modified page object with helper methods saved to: ${pageObjectPath}`);
        }
        catch (saveError) {
            console.error(`Error saving modified page object to file: ${saveError}`);
        }
        return {
            content: [
                {
                    type: "text",
                    text: modifiedContent,
                },
            ],
            metadata: {
                path: pageObjectPath,
                existed: existed,
                userFocused: true
            }
        };
    }
    catch (error) {
        console.error(`Error generating helper methods: ${error}`);
        return {
            content: [
                {
                    type: "text",
                    text: `Error generating helper methods: ${error instanceof Error ? error.message : String(error)}`,
                },
            ],
            isError: true,
        };
    }
});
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
            const fs = await import('fs/promises');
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
// Note: Previously removed unused generateNewClass function
/**
 * Convert a string to kebab-case
 *
 * @param {string} str - Input string
 * @returns {string} - Kebab-cased string
 */
function kebabCase(str) {
    return str
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .replace(/[\s_]+/g, '-')
        .toLowerCase();
}
// Start receiving messages on stdin and sending messages on stdout
const transport = new StdioServerTransport();
await server.connect(transport);
console.error('Cypress Page Object Generator MCP server running on stdio');
