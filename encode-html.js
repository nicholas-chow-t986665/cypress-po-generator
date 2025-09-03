#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory name properly in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get command line arguments
const args = process.argv.slice(2);

if (args.length < 1) {
  console.error('Usage: node encode-html.js <htmlFile>');
  process.exit(1);
}

const htmlFile = args[0];

// Read the HTML content from file
let htmlContent;
try {
  htmlContent = fs.readFileSync(htmlFile, 'utf-8');
  console.log(`Read ${htmlContent.length} bytes from ${htmlFile}`);
} catch (error) {
  console.error(`Error reading HTML file: ${error.message}`);
  process.exit(1);
}

// Encode the HTML to make it safe for JSON
const base64Encoded = Buffer.from(htmlContent).toString('base64');
console.log("\n--- ENCODED HTML (COPY THIS) ---");
console.log(base64Encoded);
console.log("--- END ENCODED HTML ---\n");

// Also generate a simpler minimized version of the HTML
const minimizedHtml = htmlContent
  .replace(/\s+/g, ' ')               // Replace multiple whitespace with single space
  .replace(/>\s+</g, '><')            // Remove whitespace between tags
  .replace(/<!--.*?-->/g, '')         // Remove comments
  .replace(/data-v-[a-z0-9]+=""/g, '') // Remove empty data-v attributes
  .replace(/\s+/g, ' ')               // Another pass to clean up spaces
  .trim();

console.log("\n--- MINIMIZED HTML ---");
console.log(minimizedHtml);
console.log("--- END MINIMIZED HTML ---");

// Create usage instructions
console.log("\n=== USAGE INSTRUCTIONS ===");
console.log("1. Use the encoded HTML above with the create_page_object tool");
console.log("2. When calling the tool, set domStructure to the encoded string");
console.log("3. The server will automatically detect and decode the base64\n");

// Display successful update message
console.log("Your MCP server has been updated to handle base64 encoded HTML content.");
console.log("When you use the encoded HTML string with the create_page_object tool,");
console.log("it will be automatically decoded before processing.");