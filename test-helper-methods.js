import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

// Get the current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

// Sample feature description
const featureDescription = `
The List Area component manages multiple types of lists including virtual visits and opened patient charts.
It has the following main functions:
1. Display lists of virtual encounters (both active and upcoming)
2. Show a list of opened patient charts
3. Allow toggling between different views through the workflow manager
4. Each list can be expanded or collapsed
5. Items within the lists are clickable and lead to different views
`;

// Create an MCP message for the generate_helper_methods tool
const message = {
  jsonrpc: '2.0',
  id: '1',
  method: 'tool/generate_helper_methods',
  params: {
    pageObjectClassName: 'ListArea',
    domStructure: domStructure,
    pageObjectPath: path.resolve('./test-page-object.ts'),
    featureDescription: featureDescription,
    appPath: process.cwd()
  }
};

// Write the message to the MCP server
const server = spawn('node', ['./build/index.js'], {
  stdio: ['pipe', 'pipe', 'pipe']
});

// Handle server output
server.stdout.on('data', (data) => {
  try {
    const response = JSON.parse(data.toString());
    console.log('Response received:');
    console.log(JSON.stringify(response, null, 2));
    
    if (response.result && response.result.content) {
      console.log('\nGenerated content:');
      console.log(response.result.content[0].text);
    }
  } catch (error) {
    console.log('Raw output:', data.toString());
  }
});

server.stderr.on('data', (data) => {
  console.error('Server error:', data.toString());
});

// Send the message to the server
server.stdin.write(JSON.stringify(message) + '\n');

// Close the connection after a delay to ensure processing
setTimeout(() => {
  server.stdin.end();
}, 5000);