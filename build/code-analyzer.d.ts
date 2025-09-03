/**
 * Code analysis result containing information about application components and data flow
 */
export declare class CodeAnalysisResult {
    components: ComponentInfo[];
    dataStructures: DataStructureInfo[];
    dataFlows: DataFlowInfo[];
    constructor();
}
/**
 * Information about a component in the application
 */
export declare class ComponentInfo {
    name: string;
    path: string;
    type: string;
    description: string;
    methods: MethodInfo[];
    props?: any;
    constructor(name: string, path: string, type: string, description: string);
}
/**
 * Information about a method in a component
 */
export declare class MethodInfo {
    name: string;
    description: string;
    params: string[];
    returnType: string;
    constructor(name: string, description?: string, params?: string[], returnType?: string);
}
/**
 * Information about a data structure in the application
 */
export declare class DataStructureInfo {
    name: string;
    type: string;
    fields: FieldInfo[];
    description: string;
    constructor(name: string, type: string, description: string);
}
/**
 * Information about a field in a data structure
 */
export declare class FieldInfo {
    name: string;
    type: string;
    description: string;
    constructor(name: string, type: string, description?: string);
}
/**
 * Information about data flow between components
 */
export declare class DataFlowInfo {
    source: string;
    target: string;
    description: string;
    dataType: string;
    constructor(source: string, target: string, description: string, dataType?: string);
}
/**
 * Analyzes application code to understand components, data structures, and data flows
 */
export declare class CodeAnalyzer {
    /**
     * Analyzes a feature description and finds relevant components and data flows
     *
     * @param {string} featureDescription - Description of the feature
     * @param {string} appPath - Path to the application code
     * @returns {Promise<CodeAnalysisResult>} - Analysis result
     */
    static analyzeFeature(featureDescription: string, appPath: string): Promise<CodeAnalysisResult>;
    /**
     * Extract key terms from feature description
     *
     * @param {string} description - Feature description
     * @returns {string[]} - Array of key terms
     */
    private static extractKeyTerms;
    /**
     * Find files relevant to the feature
     *
     * @param {string} appPath - Path to the application code
     * @param {string[]} keyTerms - Key terms to search for
     * @returns {Promise<string[]>} - Array of relevant file paths
     */
    private static findRelevantFiles;
    /**
     * Analyze a Vue component file
     *
     * @param {string} filePath - Path to the Vue component
     * @param {string} content - File content
     * @param {CodeAnalysisResult} result - Analysis result to update
     */
    private static analyzeVueComponent;
    /**
     * Analyze a TypeScript/JavaScript file
     *
     * @param {string} filePath - Path to the TypeScript file
     * @param {string} content - File content
     * @param {CodeAnalysisResult} result - Analysis result to update
     */
    private static analyzeTypeScriptFile;
    /**
     * Analyze a Ruby file
     *
     * @param {string} filePath - Path to the Ruby file
     * @param {string} content - File content
     * @param {CodeAnalysisResult} result - Analysis result to update
     */
    private static analyzeRubyFile;
}
