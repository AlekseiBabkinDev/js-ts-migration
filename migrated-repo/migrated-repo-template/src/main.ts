#!/usr/bin/env node

/**
 * Text File Statistics - Main CLI Application
 *
 * Command-line tool that analyzes text files and outputs statistical information
 * in JSON format.
 */

import {
  analyzeFile,
  FileNotFoundError,
  PermissionDeniedError,
  BinaryFileError
} from './fileStats';

/**
 * Print error message in JSON format.
 * @param message - Error message to print
 */
export function printErrorJson(message: string): void {
  const errorObj = { error: message };
  // Приводим форматирование к виду как в JS-версии
  console.log(
    JSON.stringify(errorObj, null, 0)
      .replace(/,(?!\s)/g, ', ')
      .replace(/:(?!\s)/g, ': ')
  );
}

/**
 * Main entry point for the application.
 */
export function main(): void {
  const args: string[] = process.argv.slice(2);

  if (args.length !== 1) {
    printErrorJson('Usage: text_stats <filename>');
    process.exit(1);
  }

  const filename: string = args[0];

  try {
    const stats = analyzeFile(filename);
    console.log(JSON.stringify(stats, null, 2));
    process.exit(0);
  } catch (error: unknown) {
    if (
      error instanceof FileNotFoundError ||
      error instanceof PermissionDeniedError ||
      error instanceof BinaryFileError
    ) {
      printErrorJson(error.message);
    } else if (error instanceof Error) {
      printErrorJson(`Unexpected error: ${error.message}`);
    } else {
      printErrorJson('Unexpected unknown error');
    }
    process.exit(1);
  }
}

// Run main function if this script is executed directly
if (require.main === module) {
  main();
}
