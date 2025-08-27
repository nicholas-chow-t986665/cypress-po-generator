#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import path from "path";
import { z } from "zod";
import { analyzeComponent } from "./analyzer.js";
import { generatePageObject, modifyPageObject } from "./generator.js";
import { GeneratorConfig } from "./config.js";
// Create an MCP server
const server = new McpServer({
    name: "cypress-po-generator",
    version: "0.1.0"
});
// Add a tool for generating Cypress page objects
server.tool("generate_page_object", {
    componentName: z.string().describe("Name of the component to analyze (e.g., 'Dialog', 'PatientChart')"),
    outputPath: z.string().optional().describe("Optional path where the page object should be saved"),
    componentType: z.enum(["vue", "react", "coffee", "auto"]).default("auto").describe("Type of component (vue, react, coffee, or auto-detect)"),
    category: z.string().optional().describe("Optional category for organizing page objects (e.g., 'common', 'patient', 'admin')"),
    additionalContext: z.string().optional().describe("Any additional context about the component to help with generation")
}, async ({ componentName, outputPath, componentType, category, additionalContext }) => {
    try {
        // Load configuration to get repository path
        const config = await GeneratorConfig.loadDefault();
        console.error(`Analyzing component: ${componentName} in repository: ${config.repoPath}`);
        // Analyze the component to extract selectors and structure
        const analysis = await analyzeComponent(componentName, config.repoPath, componentType);
        // Generate the page object class
        const pageObject = generatePageObject(componentName, analysis, additionalContext);
        // Determine where to save the page object
        let savePath = outputPath;
        if (!savePath) {
            // Use the default path in the repository with optional category
            savePath = path.join(config.getDefaultOutputPath(category), `${componentName.toLowerCase()}.ts`);
        }
        // Save page object to file if savePath is provided
        if (savePath) {
            try {
                // Make sure the directory exists
                const fs = await import('fs/promises');
                const dirname = path.dirname(savePath);
                await fs.mkdir(dirname, { recursive: true });
                // Write the page object to the file
                await fs.writeFile(savePath, pageObject, 'utf-8');
                console.error(`Page object saved to: ${savePath}`);
            }
            catch (saveError) {
                console.error(`Error saving page object to file: ${saveError}`);
            }
        }
        return {
            content: [
                {
                    type: "text",
                    text: pageObject,
                },
            ],
            metadata: {
                savePath
            }
        };
    }
    catch (error) {
        console.error(`Error generating page object: ${error}`);
        return {
            content: [
                {
                    type: "text",
                    text: `Error generating page object: ${error instanceof Error ? error.message : String(error)}`,
                },
            ],
            isError: true,
        };
    }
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
        console.error(`Analyzing component: ${componentName} in repository: ${config.repoPath}`);
        // Analyze the component to extract selectors and structure
        const analysis = await analyzeComponent(componentName, config.repoPath, componentType);
        // Modify the existing page object
        const result = await modifyPageObject(pageObjectClassName, pageObjectPath, analysis, additionalContext, config.repoPath);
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
// Start receiving messages on stdin and sending messages on stdout
const transport = new StdioServerTransport();
await server.connect(transport);
console.error('Cypress Page Object Generator MCP server running on stdio');
