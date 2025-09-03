import { CodeAnalyzer } from './build/code-analyzer.js';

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

// Test the code analyzer
console.log("==== Testing Code Analyzer ====");

// Use an async IIFE (Immediately Invoked Function Expression) to test the analyzer
(async () => {
  try {
    // Analyze the code (using the current directory as the app path)
    console.log("\nAnalyzing feature description...");
    const codeAnalysis = await CodeAnalyzer.analyzeFeature(featureDescription, '.');
    
    // Log the results
    console.log(`\nFound ${codeAnalysis.components.length} components:`);
    codeAnalysis.components.forEach((component, index) => {
      console.log(`\n--- Component ${index + 1}: ${component.name} (${component.type}) ---`);
      console.log(`Path: ${component.path}`);
      console.log(`Description: ${component.description}`);
      
      if (component.methods.length > 0) {
        console.log("Methods:");
        component.methods.forEach(method => {
          console.log(`- ${method.name}: ${method.description}`);
        });
      }
    });
    
    console.log(`\nFound ${codeAnalysis.dataStructures.length} data structures:`);
    codeAnalysis.dataStructures.forEach((dataStructure, index) => {
      console.log(`\n--- Data Structure ${index + 1}: ${dataStructure.name} (${dataStructure.type}) ---`);
      console.log(`Description: ${dataStructure.description}`);
      
      if (dataStructure.fields.length > 0) {
        console.log("Fields:");
        dataStructure.fields.forEach(field => {
          console.log(`- ${field.name}: ${field.type} - ${field.description}`);
        });
      }
    });
    
    console.log(`\nFound ${codeAnalysis.dataFlows.length} data flows`);
    codeAnalysis.dataFlows.forEach((flow, index) => {
      console.log(`\n--- Data Flow ${index + 1} ---`);
      console.log(`From ${flow.source} to ${flow.target}`);
      console.log(`Description: ${flow.description}`);
      console.log(`Data Type: ${flow.dataType}`);
    });
    
  } catch (error) {
    console.error("Error testing code analyzer:", error);
  }
})();