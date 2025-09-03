#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Get command line arguments
const args = process.argv.slice(2);

if (args.length < 4) {
  console.error('Usage: node html-escape.js <pageObjectClassName> <domStructureFile> <featureDescription> <pageObjectPath>');
  process.exit(1);
}

const pageObjectClassName = args[0];
const domStructureFile = args[1];
const featureDescription = args[2];
const pageObjectPath = args[3];

// Read the HTML content from file
let domStructure;
try {
  domStructure = fs.readFileSync(domStructureFile, 'utf-8');
  console.log(`Read ${domStructure.length} bytes from ${domStructureFile}`);
} catch (error) {
  console.error(`Error reading HTML file: ${error.message}`);
  process.exit(1);
}

// Create the request object
const request = {
  pageObjectClassName,
  domStructure,
  featureDescription,
  pageObjectPath
};

// Save to a temporary JSON file with proper escaping
const tempFile = path.join(__dirname, 'temp-request.json');
fs.writeFileSync(tempFile, JSON.stringify(request, null, 2));

// Execute the MCP command using the JSON file
try {
  console.log('Executing MCP command...');
  const result = execSync(`node build/index.js create_page_object @${tempFile}`, { encoding: 'utf-8' });
  console.log(result);
} catch (error) {
  console.error(`Error executing MCP command: ${error.message}`);
  if (error.stdout) console.log(`stdout: ${error.stdout}`);
  if (error.stderr) console.error(`stderr: ${error.stderr}`);
}

// Clean up the temporary file
fs.unlinkSync(tempFile);
console.log('Done!');