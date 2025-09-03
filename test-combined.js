import { DomAnalyzer } from './build/dom-analyzer.js';
import { CodeAnalyzer } from './build/code-analyzer.js';
import path from 'path';
import fs from 'fs';

// Sample DOM structure
const domStructure = `<div class="list-area">
  <div class="virtual-encounters-wrap"><div><div class="virtual-encounter-list respondent-list" style="display: none;"><div class="list-title truncate">Active Virtual Visits</div>
<ul class="item-list"></ul></div><div class="virtual-encounter-list respondent-list" style="display: none;"><div class="list-title truncate">Upcoming Virtual Visits</div>
<ul class="item-list"></ul></div></div></div>
  <div class="opened-patients-wrap"><div class="opened-respondents respondent-list"><div class="list-title truncate">
  Opened Patient Charts
</div>
<ul class="item-list"></ul></div></div>
  <div class="workflow-wrap"><div id="multiple-patient-manager-workflow-view"><div class="visit-view-wrap visible-visit-view-enabled"></div>
<div class="attendees-view-wrap invisible-visit-view-enabled"></div></div></div>
</div>`;

// Sample feature description
const featureDescription = `
The List Area component manages multiple types of lists including virtual visits and opened patient charts.
It has the following main functions:
1. Display lists of virtual encounters (both active and upcoming)
2. Show a list of opened patient charts
3. Allow toggling between different views through the workflow manager
4. Each list can be expanded or collapsed
5. Items within the lists are clickable and lead to different views

The component uses several Vue components:
- VisitView
- AttendeesView
- RespondentList

The data structure for the lists follows this type:
type ListItem = {
  id: number;
  name: string;
  status: string;
};

Each list is toggled with toggleListVisibility() method.
`;

// Create an async function to test the combined functionality
async function testCombinedAnalysis() {
  console.log("==== Testing Combined DOM and Code Analysis ====");
  
  try {
    // 1. Analyze DOM structure
    console.log("\n1. Analyzing DOM elements and behaviors...");
    const domElements = DomAnalyzer.analyzeDomStructure(domStructure);
    const domBehaviors = DomAnalyzer.analyzeBehavior(domStructure);
    const basicHelperMethods = DomAnalyzer.generateHelperMethods(domStructure);
    
    console.log(`Found ${domElements.length} DOM elements`);
    console.log(`Generated ${basicHelperMethods.length} basic helper methods from DOM analysis`);
    
    // 2. Analyze code
    console.log("\n2. Analyzing code from feature description...");
    const codeAnalysis = await CodeAnalyzer.analyzeFeature(featureDescription, '.');
    
    console.log(`Found ${codeAnalysis.components.length} components`);
    console.log(`Found ${codeAnalysis.dataStructures.length} data structures`);
    
    // 3. Combine the analyses to generate enhanced helper methods
    console.log("\n3. Generating enhanced helper methods...");
    const enhancedMethods = generateEnhancedHelperMethods(domElements, domBehaviors, codeAnalysis, basicHelperMethods);
    
    console.log(`Generated ${enhancedMethods.length} enhanced helper methods`);
    
    // 4. Apply the enhanced methods to the test page object
    console.log("\n4. Applying enhanced methods to test page object...");
    const pageObjectPath = './test-page-object.ts';
    
    // Read the existing page object
    const existingContent = fs.readFileSync(pageObjectPath, 'utf-8');
    
    // Parse existing methods
    const existingMethods = parseExistingMethods(existingContent);
    console.log(`Found ${existingMethods.size} existing methods in the page object`);
    
    // Insert the enhanced methods
    const modifiedContent = insertHelperMethods(existingContent, enhancedMethods, existingMethods);
    
    // Write to a temporary file to avoid modifying the actual test file
    const tempFilePath = './test-page-object-enhanced.ts';
    fs.writeFileSync(tempFilePath, modifiedContent, 'utf-8');
    
    console.log(`\nEnhanced page object written to: ${tempFilePath}`);
    console.log(`Added ${enhancedMethods.length - existingMethods.size} new methods`);
    
    // Display some of the new methods
    console.log("\nSample of enhanced methods:");
    enhancedMethods.slice(0, 3).forEach((method, index) => {
      console.log(`\n--- Method ${index + 1}: ${method.name} ---`);
      console.log(`Description: ${method.description}`);
      console.log("Code preview: " + method.code.split('\n').slice(0, 3).join('\n') + "...");
    });
    
    return true;
  } catch (error) {
    console.error("Error in combined analysis:", error);
    return false;
  }
}

/**
 * Generates enhanced helper methods by combining DOM analysis with code analysis
 * 
 * @param {Array} domElements - Elements extracted from DOM
 * @param {Object} domBehaviors - Behaviors identified from DOM
 * @param {Object} codeAnalysis - Analysis of the application code
 * @param {Array} basicHelperMethods - Basic helper methods from DOM analysis
 * @returns {Array} - Enhanced helper methods
 */
function generateEnhancedHelperMethods(domElements, domBehaviors, codeAnalysis, basicHelperMethods) {
  const enhancedMethods = [...basicHelperMethods];
  
  // Add methods based on the data structures
  codeAnalysis.dataStructures.forEach(dataStructure => {
    if (dataStructure.name === 'ListItem') {
      enhancedMethods.push({
        name: 'getItemById',
        description: `Gets a list item by its ID`,
        code: `/**
   * Gets a list item by its ID
   * @param {string} listTitle - Title of the list containing the item
   * @param {number} itemId - ID of the item to find
   * @returns {Cypress.Chainable}
   */
  getItemById(listTitle: string, itemId: number): Cypress.Chainable {
    return this.get()
      .contains(listTitle)
      .closest('.respondent-list')
      .find('.item-list > li')
      .filter(\`[data-id="\${itemId}"]\`);
  }`
      });
      
      enhancedMethods.push({
        name: 'verifyItemStatus',
        description: `Verifies the status of a list item`,
        code: `/**
   * Verifies the status of a list item
   * @param {string} listTitle - Title of the list containing the item
   * @param {number} itemId - ID of the item to verify
   * @param {string} expectedStatus - Expected status
   * @returns {this} - For chaining
   */
  verifyItemStatus(listTitle: string, itemId: number, expectedStatus: string): this {
    this.getItemById(listTitle, itemId)
      .find('.status')
      .should('contain.text', expectedStatus);
    return this;
  }`
      });
    }
  });
  
  // Add methods based on component methods mentioned in the feature description
  if (featureDescription.includes('toggleListVisibility')) {
    enhancedMethods.push({
      name: 'toggleListVisibility',
      description: `Toggles the visibility of a list`,
      code: `/**
   * Toggles the visibility of a list
   * @param {string} listTitle - Title of the list to toggle
   * @returns {this} - For chaining
   */
  toggleListVisibility(listTitle: string): this {
    this.get()
      .contains(listTitle)
      .click();
    return this;
  }`
    });
  }
  
  return enhancedMethods;
}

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
 * Insert helper methods into existing page object content
 * 
 * @param {string} existingContent - Existing page object content
 * @param {Array} helperMethods - Helper methods to insert
 * @param {Set<string>} existingMethods - Existing method names
 * @returns {string} - Modified page object content
 */
function insertHelperMethods(existingContent, helperMethods, existingMethods) {
  // Find where to insert the new methods (before the last closing brace)
  const lastClosingBracePos = existingContent.lastIndexOf('}');
  if (lastClosingBracePos === -1) {
    throw new Error('Invalid page object format: missing closing brace');
  }
  
  // Generate content for new methods that don't already exist
  const newMethodsContent = helperMethods
    .filter(method => !existingMethods.has(method.name))
    .map(method => method.code)
    .join('\n\n');
  
  // Insert the new methods before the last closing brace
  return (
    existingContent.substring(0, lastClosingBracePos) +
    (newMethodsContent ? '\n\n' + newMethodsContent + '\n' : '') +
    existingContent.substring(lastClosingBracePos)
  );
}

// Run the test function
testCombinedAnalysis()
  .then(success => {
    if (success) {
      console.log("\nCombined analysis test completed successfully!");
    } else {
      console.error("\nCombined analysis test failed.");
    }
  })
  .catch(error => {
    console.error("\nError running combined analysis test:", error);
  });