import fs from 'fs';
import path from 'path';

/**
 * Custom error classes for different types of file analysis errors.
 */
export class FileNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FileNotFoundError';
  }
}

export class PermissionDeniedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PermissionDeniedError';
  }
}

export class BinaryFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BinaryFileError';
  }
}

/**
 * Interface describing the result of file analysis.
 */
export interface FileStats {
  filename: string;
  lines: number;
  words: number;
  characters: number;
  characters_no_whitespace: number;
  average_words_per_line: number;
  reading_time_minutes: number;
  longest_line_length: number;
  shortest_line_length: number;
  paragraphs: number;
  punctuation_density: number;
  likely_code: 0 | 1;
}

/**
 * Analyze a text file and return statistical information.
 * 
 * @param filename - Path to the file to analyze
 * @throws {FileNotFoundError} If the file doesn't exist
 * @throws {PermissionDeniedError} If the file can't be read due to permissions
 * @throws {BinaryFileError} If the file appears to be binary
 */
export function analyzeFile(filename: string): FileStats {
  if (!fs.existsSync(filename)) {
    throw new FileNotFoundError(`File '${path.basename(filename)}' not found`);
  }

  try {
    fs.accessSync(filename, fs.constants.R_OK);
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      (error as NodeJS.ErrnoException).code === 'EACCES'
    ) {
      throw new PermissionDeniedError(
        `Cannot read '${path.basename(filename)}' - permission denied`
      );
    }
    throw new FileNotFoundError(`File '${path.basename(filename)}' not found`);
  }

  let content: string;
  try {
    content = fs.readFileSync(filename, 'utf8');
  } catch (error: unknown) {
    const err = error as NodeJS.ErrnoException;
    if (err.code === 'ENOENT') {
      throw new FileNotFoundError(`File '${path.basename(filename)}' not found`);
    } else if (err.code === 'EACCES') {
      throw new PermissionDeniedError(
        `Cannot read '${path.basename(filename)}' - permission denied`
      );
    } else if (err.code === 'EISDIR') {
      throw new FileNotFoundError(`File '${path.basename(filename)}' not found`);
    }
    throw err;
  }

  if (content.includes('\0')) {
    throw new BinaryFileError('File appears to be binary');
  }

  if (content.length === 0) {
    return {
      filename: path.basename(filename),
      lines: 0,
      words: 0,
      characters: 0,
      characters_no_whitespace: 0,
      average_words_per_line: 0,
      reading_time_minutes: 0,
      longest_line_length: 0,
      shortest_line_length: 0,
      paragraphs: 0,
      punctuation_density: 0,
      likely_code: 0,
    };
  }

  const lines = content.split(/\r?\n/);
  const lineLengths = lines.map((line) => line.length);
  const words = content.split(/\s+/).filter(Boolean);
  const characters = content.length;
  const characters_no_whitespace = content.replace(/\s/g, '').length;

  const average_words_per_line = words.length / lines.length;
  const reading_time_minutes = words.length / 200; // допустим 200 слов в минуту

  const paragraphs = content.split(/\n\s*\n/).length;

  const punctuationCount = (content.match(/[^\w\s]/g) || []).length;
  const punctuation_density = punctuationCount / characters * 100;

  const likely_code = /[\{\};=\(\)]/.test(content) ? 1 : 0;

  return {
    filename: path.basename(filename),
    lines: lines.length,
    words: words.length,
    characters: characters,
    characters_no_whitespace: characters_no_whitespace,
    average_words_per_line: average_words_per_line,
    reading_time_minutes: reading_time_minutes,
    longest_line_length: Math.max(...lineLengths),
    shortest_line_length: Math.min(...lineLengths),
    paragraphs: paragraphs,
    punctuation_density: punctuation_density,
    likely_code: likely_code,
  };
}