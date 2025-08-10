#!/usr/bin/env node
"use strict";
/**
 * Text File Statistics - Main CLI Application
 *
 * Command-line tool that analyzes text files and outputs statistical information
 * in JSON format.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.printErrorJson = printErrorJson;
exports.main = main;
const fileStats_1 = require("./fileStats");
/**
 * Print error message in JSON format.
 * @param message - Error message to print
 */
function printErrorJson(message) {
    const errorObj = { error: message };
    // Приводим форматирование к виду как в JS-версии
    console.log(JSON.stringify(errorObj, null, 0)
        .replace(/,(?!\s)/g, ', ')
        .replace(/:(?!\s)/g, ': '));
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
        const stats = (0, fileStats_1.analyzeFile)(filename);
        console.log(JSON.stringify(stats, null, 2));
        process.exit(0);
    }
    catch (error) {
        if (error instanceof fileStats_1.FileNotFoundError ||
            error instanceof fileStats_1.PermissionDeniedError ||
            error instanceof fileStats_1.BinaryFileError) {
            printErrorJson(error.message);
        }
        else if (error instanceof Error) {
            printErrorJson(`Unexpected error: ${error.message}`);
        }
        else {
            printErrorJson('Unexpected unknown error');
        }
        process.exit(1);
    }
}
// Run main function if this script is executed directly
if (require.main === module) {
    main();
}
