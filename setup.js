#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const os = require('os');

// Get the absolute path to the built index.js file
const serverPath = path.resolve(__dirname, 'build/index.js');

// Determine the Claude configuration file path based on OS
let configPath;
if (process.platform === 'darwin') {
  // macOS
  configPath = path.join(os.homedir(), 'Library/Application Support/Claude/claude_desktop_config.json');
} else if (process.platform === 'win32') {
  // Windows
  configPath = path.join(os.homedir(), 'AppData/Roaming/Claude/claude_desktop_config.json');
} else {
  // Linux and others
  configPath = path.join(os.homedir(), '.config/Claude/claude_desktop_config.json');
}

// Check if config file exists
let config = { mcpServers: {} };
try {
  if (fs.existsSync(configPath)) {
    const configContent = fs.readFileSync(configPath, 'utf8');
    config = JSON.parse(configContent);
    
    // Ensure mcpServers exists
    if (!config.mcpServers) {
      config.mcpServers = {};
    }
  } else {
    console.log(`Claude config file not found at ${configPath}. Creating a new one.`);
    // Ensure directory exists
    const configDir = path.dirname(configPath);
    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true });
    }
  }
  
  // Add the Cypress PO Generator MCP server
  config.mcpServers['cypress-po-generator'] = {
    command: 'node',
    args: [serverPath],
    disabled: false,
    alwaysAllow: [],
    disabledTools: []
  };
  
  // Write the updated config
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
  
  console.log('✅ Cypress Page Object Generator MCP server added to Claude configuration.');
  console.log(`Config saved to: ${configPath}`);
  console.log('\nTo use the generator, ask Claude:');
  console.log('  "Generate a page object for ComponentName in repository /path/to/repo"');
} catch (error) {
  console.error('❌ Error updating Claude configuration:', error);
  console.error('\nManual setup instructions:');
  console.error('1. Edit your Claude config file at:', configPath);
  console.error('2. Add the following to the "mcpServers" section:');
  console.error(`
{
  "mcpServers": {
    "cypress-po-generator": {
      "command": "node",
      "args": ["${serverPath.replace(/\\/g, '\\\\')}"],
      "disabled": false
    }
  }
}
  `);
}