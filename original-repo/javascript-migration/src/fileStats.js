/**
 * Text file statistics analysis module.
 * 
 * This module provides functionality to analyze text files and extract
 * statistical information including line count, word count, character count,
 * average words per line, reading time estimation, line length analysis,
 * paragraph counting, punctuation density, and basic code detection.
 */

const fs = require('fs');
const path = require('path');

/**
 * Custom error classes for different types of file analysis errors.
 */
class FileNotFoundError extends Error {
    constructor(message) {
        super(message);
        this.name = 'FileNotFoundError';
    }
}

class PermissionDeniedError extends Error {
    constructor(message) {
        super(message);
        this.name = 'PermissionDeniedError';
    }
}

class BinaryFileError extends Error {
    constructor(message) {
        super(message);
        this.name = 'BinaryFileError';
    }
}

/**
 * Analyze a text file and return statistical information.
 * 
 * @param {string} filename - Path to the file to analyze
 * @returns {Object} Object containing file statistics with properties:
 *   - filename: basename of the file
 *   - lines: number of lines
 *   - words: number of words
 *   - characters: total character count
 *   - characters_no_whitespace: character count excluding whitespace
 *   - average_words_per_line: average words per line
 *   - reading_time_minutes: estimated reading time at 200 WPM
 *   - longest_line_length: length of longest line in characters
 *   - shortest_line_length: length of shortest line in characters
 *   - paragraphs: number of paragraphs (blank line separated)
 *   - punctuation_density: percentage of punctuation characters
 *   - likely_code: 1 if file appears to be code, 0 otherwise
 * @throws {FileNotFoundError} If the file doesn't exist
 * @throws {PermissionDeniedError} If the file can't be read due to permissions
 * @throws {BinaryFileError} If the file appears to be binary
 */
function analyzeFile(filename) {
    // Check if file exists
    if (!fs.existsSync(filename)) {
        throw new FileNotFoundError(`File '${path.basename(filename)}' not found`);
    }

    // Check if file is readable
    try {
        fs.accessSync(filename, fs.constants.R_OK);
    } catch (error) {
        if (error.code === 'EACCES') {
            throw new PermissionDeniedError(`Cannot read '${path.basename(filename)}' - permission denied`);
        }
        throw new FileNotFoundError(`File '${path.basename(filename)}' not found`);
    }

    let content;
    try {
        content = fs.readFileSync(filename, 'utf8');
    } catch (error) {
        if (error.code === 'ENOENT') {
            throw new FileNotFoundError(`File '${path.basename(filename)}' not found`);
        } else if (error.code === 'EACCES') {
            throw new PermissionDeniedError(`Cannot read '${path.basename(filename)}' - permission denied`);
        } else if (error.code === 'EISDIR') {
            throw new FileNotFoundError(`File '${path.basename(filename)}' not found`);
        }
        throw error;
    }

    // Check for binary content (null bytes)
    if (content.includes('\0')) {
        throw new BinaryFileError('File appears to be binary');
    }

    // Calculate basic statistics
    if (content.length === 0) {
        // Empty file
        return {
            filename: path.basename(filename),
            lines: 0,
            words: 0,
            characters: 0,
            characters_no_whitespace: 0,
            average_words_per_line: 0.0,
            reading_time_minutes: 0.0,
            longest_line_length: 0,
            shortest_line_length: 0,
            paragraphs: 0,
            punctuation_density: 0.0,
            likely_code: 0
        };
    }

    // Split content into lines for analysis
    const lines = content.split('\n');
    let lineCount;
    let lineList;
    
    if (content.endsWith('\n')) {
        // If file ends with newline, split creates an extra empty element
        lineCount = lines.length - 1;
        lineList = lines.slice(0, -1);  // Remove the empty last element
    } else {
        // If file doesn't end with newline
        lineCount = lines.length;
        lineList = lines;
    }

    const words = content.trim() === '' ? 0 : content.trim().split(/\s+/).length;
    const characters = content.length;
    const charactersNoWhitespace = content.replace(/\s/g, '').length;

    // Calculate average words per line
    const averageWordsPerLine = lineCount > 0 ? words / lineCount : 0.0;

    // Enhanced analysis
    // Reading time estimation (200 WPM)
    const readingTimeMinutes = words / 200.0;

    // Line length analysis
    const lineLengths = lineList.map(line => line.length);
    const longestLineLength = lineLengths.length > 0 ? Math.max(...lineLengths) : 0;
    const shortestLineLength = lineLengths.length > 0 ? Math.min(...lineLengths) : 0;

    // Paragraph counting (blank line separated)
    let paragraphs = 0;
    let inParagraph = false;
    
    for (const line of lineList) {
        if (line.trim() === '') {  // Empty line
            if (inParagraph) {
                paragraphs++;
                inParagraph = false;
            }
        } else {  // Non-empty line
            if (!inParagraph) {
                inParagraph = true;
            }
        }
    }
    
    // Count final paragraph if we're in one
    if (inParagraph) {
        paragraphs++;
    }
    
    // Ensure at least 1 paragraph if there's content
    if (paragraphs === 0 && lineCount > 0) {
        paragraphs = 1;
    }

    // Punctuation density and code detection
    const punctuationChars = new Set('!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~');
    let punctuationCount = 0;
    
    for (const char of content) {
        if (punctuationChars.has(char)) {
            punctuationCount++;
        }
    }
    
    const punctuationDensity = characters > 0 ? (punctuationCount / characters) * 100.0 : 0.0;
    
    // Basic code detection heuristic
    const codeIndicators = new Set('{};#<>');
    let codeIndicatorCount = 0;
    
    for (const char of content) {
        if (codeIndicators.has(char)) {
            codeIndicatorCount++;
        }
    }
    
    const codeRatio = punctuationCount > 0 ? codeIndicatorCount / punctuationCount : 0.0;
    const likelyCode = (codeRatio > 0.3 || punctuationDensity > 15.0) ? 1 : 0;

    return {
        filename: path.basename(filename),
        lines: lineCount,
        words: words,
        characters: characters,
        characters_no_whitespace: charactersNoWhitespace,
        average_words_per_line: averageWordsPerLine,
        reading_time_minutes: readingTimeMinutes,
        longest_line_length: longestLineLength,
        shortest_line_length: shortestLineLength,
        paragraphs: paragraphs,
        punctuation_density: punctuationDensity,
        likely_code: likelyCode
    };
}

module.exports = {
    analyzeFile,
    FileNotFoundError,
    PermissionDeniedError,
    BinaryFileError
};