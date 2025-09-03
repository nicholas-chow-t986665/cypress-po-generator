import { DomAnalyzer } from './build/dom-analyzer.js';

// Sample DOM structure (the one provided in your initial task)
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

// Test the DOM analyzer directly
console.log("==== Testing DOM Analyzer ====");

// Analyze DOM structure
console.log("\n1. Analyzing DOM elements:");
const domElements = DomAnalyzer.analyzeDomStructure(domStructure);
console.log(`Found ${domElements.length} elements in the DOM structure`);
domElements.forEach((element, index) => {
  console.log(`${index + 1}. ${element.name}: ${element.selector} (${element.type})`);
});

// Analyze DOM behavior
console.log("\n2. Analyzing DOM behavior:");
const domBehaviors = DomAnalyzer.analyzeBehavior(domStructure);
console.log("Behaviors found:");
console.log(JSON.stringify(domBehaviors, null, 2));

// Generate helper methods
console.log("\n3. Generating helper methods:");
const helperMethods = DomAnalyzer.generateHelperMethods(domStructure);
console.log(`Generated ${helperMethods.length} helper methods`);
helperMethods.forEach((method, index) => {
  console.log(`\n--- Method ${index + 1}: ${method.name} ---`);
  console.log(`Description: ${method.description}`);
  console.log("Code:");
  console.log(method.code);
});