#!/usr/bin/env node

/**
 * Text File Statistics - Main CLI Application
 * 
 * Command-line tool that analyzes text files and outputs statistical information
 * in JSON format.
 */

const { analyzeFile, FileNotFoundError, PermissionDeniedError, BinaryFileError } = require('./fileStats');

/**
 * Print error message in JSON format.
 * @param {string} message - Error message to print
 */
function printErrorJson(message) {
    const errorObj = { error: message };
    console.log(JSON.stringify(errorObj, null, 0).replace(/,(?!\s)/g, ', ').replace(/:(?!\s)/g, ': '));
}

/**
 * Main entry point for the application.
 */
function main() {
    const args = process.argv.slice(2);
    
    if (args.length !== 1) {
        printErrorJson('Usage: text_stats <filename>');
        process.exit(1);
    }
    
    const filename = args[0];
    
    try {
        const stats = analyzeFile(filename);
        console.log(JSON.stringify(stats, null, 2));
        process.exit(0);
        
    } catch (error) {
        if (error instanceof FileNotFoundError ||
            error instanceof PermissionDeniedError ||
            error instanceof BinaryFileError) {
            printErrorJson(error.message);
        } else {
            printErrorJson(`Unexpected error: ${error.message}`);
        }
        process.exit(1);
    }
}

// Run main function if this script is executed directly
if (require.main === module) {
    main();
}

module.exports = { main, printErrorJson };