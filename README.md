# Cypress Page Object Generator

An MCP server for automatically generating helper methods for Cypress page objects based on DOM structure and application behavior. This tool analyzes your application's DOM structure and code to generate intelligent, feature-aware page object methods.

## Features

- Generate intelligent helper methods by analyzing both DOM structure and application code
- Create feature-aware page objects that understand application behavior
- Ability to modify existing page objects by adding new methods without overwriting custom code
- Support for different repository structures via configuration
- Repository-agnostic design that works with any project
- Intelligent analysis of DOM structure and application behavior

## Installation

1. Clone the repository:

```bash
git clone https://github.com/yourusername/cypress-po-generator.git
cd cypress-po-generator
```

2. Install dependencies and build the project:

```bash
npm install
```

3. Run the setup script to automatically configure Claude:

```bash
npm run setup
```

The setup script will:
- Locate your Claude configuration file based on your operating system
- Add the Cypress Page Object Generator to the MCP servers configuration
- Create the configuration file if it doesn't exist

If you prefer to configure manually, you can:

1. Find your Claude configuration file:
   - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Windows: `%APPDATA%\Claude\claude_desktop_config.json`
   - Linux: `~/.config/Claude/claude_desktop_config.json`

2. Add the following to the MCP servers section:

```json
{
  "mcpServers": {
    "cypress-po-generator": {
      "command": "node",
      "args": ["/absolute/path/to/cypress-po-generator/build/index.js"],
      "disabled": false
    }
  }
}
```

## Usage

Once installed, you can use the page object generator through the Claude interface. This tool is integrated as an MCP (Model Context Protocol) server, allowing Claude to directly interact with it.

### MCP Server Integration

The Cypress Page Object Generator provides a Model Context Protocol (MCP) server that Claude can use to analyze DOM structure and generate intelligent helper methods for page objects. The MCP server exposes the following tools:

- **Tool name**: `modify_page_object`
- **Server name**: `cypress-po-generator`
- **Tool name**: `create_page_object`
- **Server name**: `cypress-po-generator`

### Using the Page Object Creator

The page object creator allows you to create intelligent page objects with helper methods by analyzing both the DOM structure and the application code. This creates more feature-aware page objects that better match how your application works.

1. **Natural language request**:

```
I want to generate helper methods for the ListArea page object using the DOM structure and feature description
```

2. **Direct MCP tool usage**:

```
<use_mcp_tool>
<server_name>cypress-po-generator</server_name>
<tool_name>create_page_object</tool_name>
<arguments>
{
  "pageObjectClassName": "ListArea",
  "domStructure": "<div class=\"list-area\">...</div>",
  "pageObjectPath": "/Users/username/src/project/spec/e2e/cypress/support/page-objects/list-area.ts",
  "featureDescription": "This component displays lists of virtual encounters and opened patient charts. Users can toggle between different views and interact with list items.",
  "appPath": "/path/to/application/code"
}
</arguments>
</use_mcp_tool>
```

> **Important:** The tool adds a new class to the existing file rather than modifying the existing class. This preserves all existing code while adding new functionality.

The generated helper methods include:
- Methods for working with lists (checking if they're empty, getting items, etc.)
- Methods for toggling visibility of elements
- Methods for verifying element states
- Methods based on the application's data structures
- Methods that align with actual application behavior

### Getting Claude to Use the Tools

When using natural language prompts, you may need to be more explicit to get Claude to use the right tool. Here are some tips:

#### For modifying page objects:
```
Please use the cypress-po-generator MCP server's modify_page_object tool to update the existing InboxFilterDialog page object with new methods.
```

#### For creating page objects:
```
Please use the cypress-po-generator MCP server's create_page_object tool to create intelligent helper methods for the ListArea page object based on this DOM structure and feature description.
```

Being explicit about wanting to use the MCP tool in your prompt increases the chance that Claude will use the tool directly rather than trying to write code itself.

### Tool Parameters

#### modify_page_object

The `modify_page_object` tool takes the following parameters:

- `pageObjectClassName`: Name of the page object class to modify
- `componentName`: Name of the component to analyze for new methods
- `pageObjectPath` (optional but strongly recommended): Path to the page object file (e.g., 'spec/e2e/cypress/support/page-objects/inbox/new-filter-header.ts')
- `componentType` (optional): Type of component ('vue', 'react', 'coffee', or 'auto' for auto-detect)
- `additionalContext` (optional): Any additional context about the component to help with generation

If `pageObjectPath` is not provided, the tool will attempt to find the page object file based on the class name in the default page objects directory.

#### create_page_object

The `create_page_object` tool takes the following parameters:

- `pageObjectClassName`: Name of the page object class to create
- `domStructure`: HTML string representing the DOM structure
- `pageObjectPath` (optional but strongly recommended): Path to the page object file (e.g., 'spec/e2e/cypress/support/page-objects/inbox/new-filter-header.ts')
- `featureDescription`: Description of the feature to help analyze the application behavior
- `appPath` (optional): Path to the application code (if different from repository path)

> **Important:** While the `pageObjectPath` parameter is technically optional, it is strongly recommended to provide the full path to ensure that the correct page object file is created or modified. The automatic file finding may not work reliably across complex directory structures.

This tool uses a combination of DOM analysis and code analysis to create intelligent page objects with helper methods that are aware of the application's behavior. It examines the DOM structure to understand UI elements and their relationships, while also analyzing relevant application code to understand how the feature works.

### Example Configuration

Here's an example of how to use the `create_page_object` tool with a complete configuration:

```
<use_mcp_tool>
<server_name>cypress-po-generator</server_name>
<tool_name>create_page_object</tool_name>
<arguments>
{
  "pageObjectClassName": "UserProfilePage",
  "domStructure": "<div class=\"user-profile\"><header class=\"profile-header\"><h1 class=\"user-name\">John Doe</h1><div class=\"user-role\">Administrator</div></header><section class=\"profile-details\"><div class=\"profile-field\"><label>Email:</label><span>john.doe@example.com</span></div><div class=\"profile-field\"><label>Phone:</label><span>+1 555-123-4567</span></div></section><nav class=\"profile-actions\"><button class=\"edit-profile\">Edit Profile</button><button class=\"change-password\">Change Password</button><button class=\"manage-permissions\">Manage Permissions</button></nav></div>",
  "pageObjectPath": "/Users/username/src/project/cypress/support/page-objects/user-profile-page.ts",
  "featureDescription": "This is the user profile page where administrators can view and edit user information, change passwords, and manage user permissions. Users can navigate between different sections of their profile and modify various settings."
}
</arguments>
</use_mcp_tool>
```

This configuration will create a page object with intelligent helper methods for a user profile page, including methods to interact with the edit profile button, check user information, and navigate through the profile sections.

## Configuration

The generator can be configured to work with different repository structures by creating a `.cypress-po-generator.json` file in your repository root. This allows you to customize:

- The repository path (required) - absolute path to your repository root

**Important:** You must specify the repository path in the configuration file.

### Configuration File Location

The tool looks for the configuration file in the following locations, in order:

1. The current working directory (`.cypress-po-generator.json`)
2. The directory where the Cypress Page Object Generator is installed (where the MCP server is running from)

### Example Configuration

```json
{
  "repoPath": "/Users/username/src/chr-backend"
}
```

## How It Works

1. When using the modify_page_object tool, it:
   - Finds the existing page object file
   - Parses the file to identify existing methods
   - Generates only new methods that don't already exist
   - Adds the new methods to the file while preserving existing code
2. When using the create_page_object tool, it:
   - Analyzes both the DOM structure and application code
   - Identifies UI patterns and component behaviors
   - Generates intelligent helper methods that match application behavior
   - Adds a new class with the helper methods to the existing file
3. If an output path is specified, it saves the generated page object to that location
   - Directory structure is automatically created if it doesn't exist
   - Output path defaults to `spec/e2e/cypress/support/page-objects` in your repository

The tool handles:
- Preserving custom code when modifying existing page objects
- Analyzing DOM structure and application behavior to create intelligent helper methods
- Understanding UI patterns and generating appropriate helper methods

## Example Helper Methods Class

Here's an example of a helper methods class that might be generated and appended to your page object file:

```typescript
/**
 * Helper methods for ListArea component
 */
export class ListArea {
  /**
   * Gets the main component element
   * @returns {Cypress.Chainable}
   */
  get(): Cypress.Chainable {
    return cy.get('[data-component-debug="ListArea"], [data-testid="listarea"], .listarea, #listarea');
  }
  
  /**
   * Gets the items in the "Active Virtual Visits" list
   * @returns {Cypress.Chainable}
   */
  getActiveVirtualVisitsItems(): Cypress.Chainable {
    return this.get().contains("Active Virtual Visits").closest('.respondent-list').find('.item-list > li');
  }
  
  /**
   * Checks if the "Active Virtual Visits" list is empty
   * @returns {Cypress.Chainable<boolean>}
   */
  isActiveVirtualVisitsEmpty(): Cypress.Chainable<boolean> {
    return this.get().contains("Active Virtual Visits")
      .closest('.respondent-list')
      .find('.item-list > li')
      .should('have.length.gte', 0)
      .then($items => $items.length === 0);
  }
  
  /**
   * Gets all items from a specific list
   * @param {string} listTitle - Title of the list to get items from
   * @returns {Cypress.Chainable} - List items
   */
  getListItems(listTitle: string): Cypress.Chainable {
    return this.get().contains(listTitle).closest('.respondent-list').find('.item-list > li');
  }
}
```

## Using With Different Repositories

The tool is designed to work with various repository structures. All you need to do is specify the `repoPath` in your `.cypress-po-generator.json` file.

## Advanced Usage

### Create Page Objects for DOM Structures

The create_page_object tool is particularly useful when you have a DOM structure and want to create page object methods that intelligently interact with it. For example:

```
<use_mcp_tool>
<server_name>cypress-po-generator</server_name>
<tool_name>create_page_object</tool_name>
<arguments>
{
  "pageObjectClassName": "ListArea",
  "domStructure": "<div class=\"list-area\"><div class=\"virtual-encounters-wrap\">...</div></div>",
  "pageObjectPath": "/Users/username/src/project/spec/e2e/cypress/support/page-objects/list-area.ts",
  "featureDescription": "This component displays lists of virtual encounters and opened patient charts. Users can toggle between different views and interact with list items."
}
</arguments>
</use_mcp_tool>
```

The tool will:
1. Find the page object file (preferably using the provided pageObjectPath)
2. Analyze the DOM structure to identify UI patterns like lists, toggleable elements, and navigation components
3. Analyze code relevant to the feature description to understand application behavior
4. Generate helper methods like `getActiveVisitsItems()`, `isListEmpty()`, `toggleListVisibility()`, etc.
5. Add these methods as a new class to the existing file (rather than modifying the existing class)

> **Best Practice:** Always provide the full path to the page object file in the `pageObjectPath` parameter to ensure the tool modifies the correct file. For example:
> ```
> "pageObjectPath": "/Users/username/src/chr-backend/spec/e2e/cypress/support/page-objects/inbox/new-filter-header.ts"
> ```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.