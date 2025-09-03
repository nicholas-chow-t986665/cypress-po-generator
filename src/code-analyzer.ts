
import { promises as fs } from 'fs';
import path from 'path';

/**
 * Code analysis result containing information about application components and data flow
 */
export class CodeAnalysisResult {
  components: ComponentInfo[];
  dataStructures: DataStructureInfo[];
  dataFlows: DataFlowInfo[];
  
  constructor() {
    this.components = [];
    this.dataStructures = [];
    this.dataFlows = [];
  }
}

/**
 * Information about a component in the application
 */
export class ComponentInfo {
  name: string;
  path: string;
  type: string;
  description: string;
  methods: MethodInfo[];
  props?: any;
  
  constructor(name: string, path: string, type: string, description: string) {
    this.name = name;
    this.path = path;
    this.type = type;
    this.description = description;
    this.methods = [];
  }
}

/**
 * Information about a method in a component
 */
export class MethodInfo {
  name: string;
  description: string;
  params: string[];
  returnType: string;
  
  constructor(name: string, description = '', params: string[] = [], returnType = '') {
    this.name = name;
    this.description = description;
    this.params = params;
    this.returnType = returnType;
  }
}

/**
 * Information about a data structure in the application
 */
export class DataStructureInfo {
  name: string;
  type: string;
  fields: FieldInfo[];
  description: string;
  
  constructor(name: string, type: string, description: string) {
    this.name = name;
    this.type = type;
    this.fields = [];
    this.description = description;
  }
}

/**
 * Information about a field in a data structure
 */
export class FieldInfo {
  name: string;
  type: string;
  description: string;
  
  constructor(name: string, type: string, description = '') {
    this.name = name;
    this.type = type;
    this.description = description;
  }
}

/**
 * Information about data flow between components
 */
export class DataFlowInfo {
  source: string;
  target: string;
  description: string;
  dataType: string;
  
  constructor(source: string, target: string, description: string, dataType = '') {
    this.source = source;
    this.target = target;
    this.description = description;
    this.dataType = dataType;
  }
}

/**
 * Analyzes application code to understand components, data structures, and data flows
 */
export class CodeAnalyzer {
  /**
   * Analyzes a feature description and finds relevant components and data flows
   * 
   * @param {string} featureDescription - Description of the feature
   * @param {string} appPath - Path to the application code
   * @returns {Promise<CodeAnalysisResult>} - Analysis result
   */
  static async analyzeFeature(featureDescription: string, appPath: string): Promise<CodeAnalysisResult> {
    const result = new CodeAnalysisResult();
    
    try {
      // Extract key terms from feature description
      const keyTerms = this.extractKeyTerms(featureDescription);
      console.error(`Extracted key terms: ${keyTerms.join(', ')}`);
      
      // Find relevant files
      const relevantFiles = await this.findRelevantFiles(appPath, keyTerms);
      console.error(`Found ${relevantFiles.length} relevant files`);
      
      // Analyze each file
      for (const filePath of relevantFiles) {
        const fileContent = await fs.readFile(filePath, 'utf-8');
        const fileExtension = path.extname(filePath).toLowerCase();
        
        switch (fileExtension) {
          case '.vue':
            this.analyzeVueComponent(filePath, fileContent, result);
            break;
          case '.ts':
          case '.js':
            this.analyzeTypeScriptFile(filePath, fileContent, result);
            break;
          case '.rb':
            this.analyzeRubyFile(filePath, fileContent, result);
            break;
        }
      }
      
      return result;
    } catch (error) {
      console.error(`Error analyzing feature: ${error}`);
      return result;
    }
  }
  
  /**
   * Extract key terms from feature description
   * 
   * @param {string} description - Feature description
   * @returns {string[]} - Array of key terms
   */
  private static extractKeyTerms(description: string): string[] {
    const terms = new Set<string>();
    
    // Extract component names (capitalized terms)
    const componentRegex = /\b([A-Z][a-zA-Z0-9]+)\b/g;
    let match;
    while ((match = componentRegex.exec(description)) !== null) {
      terms.add(match[1]);
    }
    
    // Extract data structure names (terms in TypeScript notation)
    const typeRegex = /\b(type|interface)\s+(\w+)/g;
    while ((match = typeRegex.exec(description)) !== null) {
      terms.add(match[2]);
    }
    
    // Extract method names
    const methodRegex = /\b([a-z][a-zA-Z0-9]+)\(\)/g;
    while ((match = methodRegex.exec(description)) !== null) {
      terms.add(match[1]);
    }
    
    // Extract feature-specific terms
    const featureRegex = /(filter|view|inbox|save|list|dialog|setting)/gi;
    while ((match = featureRegex.exec(description)) !== null) {
      terms.add(match[1].toLowerCase());
    }
    
    return Array.from(terms);
  }
  
  /**
   * Find files relevant to the feature
   * 
   * @param {string} appPath - Path to the application code
   * @param {string[]} keyTerms - Key terms to search for
   * @returns {Promise<string[]>} - Array of relevant file paths
   */
  private static async findRelevantFiles(appPath: string, keyTerms: string[]): Promise<string[]> {
    const relevantFiles: string[] = [];
    const ignoreDirs = ['node_modules', '.git', 'tmp', 'log', 'coverage', 'dist', 'build'];
    
    // Create a regex to match key terms
    const termPattern = keyTerms.join('|');
    const regex = new RegExp(termPattern, 'i');
    
    async function searchDirectory(dirPath: string) {
      try {
        const entries = await fs.readdir(dirPath, { withFileTypes: true });
        
        for (const entry of entries) {
          const fullPath = path.join(dirPath, entry.name);
          
          if (entry.isDirectory()) {
            // Skip ignored directories
            if (ignoreDirs.includes(entry.name)) {
              continue;
            }
            
            // Recursively search subdirectories
            await searchDirectory(fullPath);
          } else if (entry.isFile()) {
            // Check if filename contains any key terms
            if (regex.test(entry.name)) {
              relevantFiles.push(fullPath);
              continue;
            }
            
            // For certain file types, check the content
            const ext = path.extname(entry.name).toLowerCase();
            if (['.vue', '.ts', '.js', '.rb'].includes(ext)) {
              try {
                const content = await fs.readFile(fullPath, 'utf-8');
                
                // Check first 1000 characters to avoid reading large files entirely
                const sample = content.slice(0, 1000);
                if (regex.test(sample)) {
                  relevantFiles.push(fullPath);
                }
              } catch (err) {
                // Ignore read errors
              }
            }
          }
        }
      } catch (err) {
        console.error(`Error searching directory ${dirPath}: ${err}`);
      }
    }
    
    await searchDirectory(appPath);
    return relevantFiles;
  }
  
  /**
   * Analyze a Vue component file
   * 
   * @param {string} filePath - Path to the Vue component
   * @param {string} content - File content
   * @param {CodeAnalysisResult} result - Analysis result to update
   */
  private static analyzeVueComponent(filePath: string, content: string, result: CodeAnalysisResult) {
    // Extract component name from filename
    const fileName = path.basename(filePath, '.vue');
    const componentName = fileName.charAt(0).toUpperCase() + fileName.slice(1);
    
    // Create component info
    const component = new ComponentInfo(
      componentName,
      filePath,
      'vue',
      `Vue component for ${componentName}`
    );
    
    // Extract methods from script section
    const scriptMatch = /<script.*>([\s\S]*?)<\/script>/i.exec(content);
    if (scriptMatch) {
      const script = scriptMatch[1];
      
      // Extract method definitions
      const methodRegex = /methods\s*:\s*{([^}]*)}/g;
      const methodsMatch = methodRegex.exec(script);
      
      if (methodsMatch) {
        const methodsBlock = methodsMatch[1];
        const methodDefRegex = /(\w+)\s*\([^)]*\)\s*{/g;
        let methodMatch;
        
        while ((methodMatch = methodDefRegex.exec(methodsBlock)) !== null) {
          const methodName = methodMatch[1];
          component.methods.push(new MethodInfo(
            methodName,
            `Method ${methodName} in ${componentName} component`
          ));
        }
      }
      
      // Extract props
      const propsRegex = /props\s*:\s*{([^}]*)}/g;
      const propsMatch = propsRegex.exec(script);
      
      if (propsMatch) {
        component.props = {};
        const propsBlock = propsMatch[1];
        const propDefRegex = /(\w+)\s*:/g;
        let propMatch;
        
        while ((propMatch = propDefRegex.exec(propsBlock)) !== null) {
          component.props[propMatch[1]] = true;
        }
      }
    }
    
    // Add component to result
    result.components.push(component);
  }
  
  /**
   * Analyze a TypeScript/JavaScript file
   * 
   * @param {string} filePath - Path to the TypeScript file
   * @param {string} content - File content
   * @param {CodeAnalysisResult} result - Analysis result to update
   */
  private static analyzeTypeScriptFile(filePath: string, content: string, result: CodeAnalysisResult) {
    // Extract interfaces and types
    const interfaceRegex = /interface\s+(\w+)\s*{([^}]*)}/g;
    let match;
    
    while ((match = interfaceRegex.exec(content)) !== null) {
      const interfaceName = match[1];
      const interfaceBody = match[2];
      
      const interfaceDataStructure = new DataStructureInfo(
        interfaceName,
        'interface',
        `Interface definition for ${interfaceName}`
      );
      
      // Extract fields
      const fieldRegex = /(\w+)\s*:\s*([^;]*);/g;
      let fieldMatch;
      
      while ((fieldMatch = fieldRegex.exec(interfaceBody)) !== null) {
        const fieldName = fieldMatch[1];
        const fieldType = fieldMatch[2].trim();
        
        interfaceDataStructure.fields.push(new FieldInfo(
          fieldName,
          fieldType,
          `${fieldName} field of type ${fieldType}`
        ));
      }
      
      result.dataStructures.push(interfaceDataStructure);
    }
    
    // Extract type definitions
    const typeRegex = /type\s+(\w+)\s*=\s*{([^}]*)}/g;
    while ((match = typeRegex.exec(content)) !== null) {
      const typeName = match[1];
      const typeBody = match[2];
      
      const typeDataStructure = new DataStructureInfo(
        typeName,
        'type',
        `Type definition for ${typeName}`
      );
      
      // Extract fields
      const fieldRegex = /(\w+)\s*:\s*([^;]*);/g;
      let fieldMatch;
      
      while ((fieldMatch = fieldRegex.exec(typeBody)) !== null) {
        const fieldName = fieldMatch[1];
        const fieldType = fieldMatch[2].trim();
        
        typeDataStructure.fields.push(new FieldInfo(
          fieldName,
          fieldType,
          `${fieldName} field of type ${fieldType}`
        ));
      }
      
      result.dataStructures.push(typeDataStructure);
    }
    
    // Extract functions/methods
    const functionRegex = /(function|const)\s+(\w+)\s*=?\s*(\([^)]*\))/g;
    while ((match = functionRegex.exec(content)) !== null) {
      const funcName = match[2];
      const params = match[3];
      
      // Add as a component if it looks like a composable (e.g., useFilterManagement)
      if (funcName.startsWith('use')) {
        const component = new ComponentInfo(
          funcName,
          filePath,
          'composable',
          `Composable function ${funcName}`
        );
        
        component.methods.push(new MethodInfo(
          funcName,
          `Main composable function`,
          params.replace(/[()]/g, '').split(',').map(p => p.trim())
        ));
        
        result.components.push(component);
      }
    }
  }
  
  /**
   * Analyze a Ruby file
   * 
   * @param {string} filePath - Path to the Ruby file
   * @param {string} content - File content
   * @param {CodeAnalysisResult} result - Analysis result to update
   */
  private static analyzeRubyFile(filePath: string, content: string, result: CodeAnalysisResult) {
    // Extract class definitions
    const classRegex = /class\s+(\w+::\w+|\w+)/g;
    let match;
    
    while ((match = classRegex.exec(content)) !== null) {
      const className = match[1];
      
      // Create a data structure for the class
      const rubyClassDataStructure = new DataStructureInfo(
        className,
        'ruby_class',
        `Ruby class definition for ${className}`
      );
      
      // Extract attributes
      const attrRegex = /attribute\s+:(\w+)/g;
      let attrMatch;
      
      while ((attrMatch = attrRegex.exec(content)) !== null) {
        const attrName = attrMatch[1];
        
        rubyClassDataStructure.fields.push(new FieldInfo(
          attrName,
          'attribute',
          `${attrName} attribute of class ${className}`
        ));
      }
      
      result.dataStructures.push(rubyClassDataStructure);
      
      // Also add as backend component
      const component = new ComponentInfo(
        className,
        filePath,
        'ruby_class',
        `Ruby class ${className}`
      );
      
      // Extract methods
      const methodRegex = /def\s+(\w+)/g;
      let methodMatch;
      while ((methodMatch = methodRegex.exec(content)) !== null) {
        const methodName = methodMatch[1];
        component.methods.push(new MethodInfo(
          methodName,
          `Method ${methodName} in ${className} class`
        ));
      }
      
      result.components.push(component);
    }
  }
}