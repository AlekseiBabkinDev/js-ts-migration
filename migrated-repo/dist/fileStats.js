"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BinaryFileError = exports.PermissionDeniedError = exports.FileNotFoundError = void 0;
exports.analyzeFile = analyzeFile;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
/**
 * Custom error classes for different types of file analysis errors.
 */
class FileNotFoundError extends Error {
    constructor(message) {
        super(message);
        this.name = 'FileNotFoundError';
    }
}
exports.FileNotFoundError = FileNotFoundError;
class PermissionDeniedError extends Error {
    constructor(message) {
        super(message);
        this.name = 'PermissionDeniedError';
    }
}
exports.PermissionDeniedError = PermissionDeniedError;
class BinaryFileError extends Error {
    constructor(message) {
        super(message);
        this.name = 'BinaryFileError';
    }
}
exports.BinaryFileError = BinaryFileError;
/**
 * Analyze a text file and return statistical information.
 *
 * @param filename - Path to the file to analyze
 * @throws {FileNotFoundError} If the file doesn't exist
 * @throws {PermissionDeniedError} If the file can't be read due to permissions
 * @throws {BinaryFileError} If the file appears to be binary
 */
function analyzeFile(filename) {
    if (!fs_1.default.existsSync(filename)) {
        throw new FileNotFoundError(`File '${path_1.default.basename(filename)}' not found`);
    }
    try {
        fs_1.default.accessSync(filename, fs_1.default.constants.R_OK);
    }
    catch (error) {
        if (error instanceof Error &&
            error.code === 'EACCES') {
            throw new PermissionDeniedError(`Cannot read '${path_1.default.basename(filename)}' - permission denied`);
        }
        throw new FileNotFoundError(`File '${path_1.default.basename(filename)}' not found`);
    }
    let content;
    try {
        content = fs_1.default.readFileSync(filename, 'utf8');
    }
    catch (error) {
        const err = error;
        if (err.code === 'ENOENT') {
            throw new FileNotFoundError(`File '${path_1.default.basename(filename)}' not found`);
        }
        else if (err.code === 'EACCES') {
            throw new PermissionDeniedError(`Cannot read '${path_1.default.basename(filename)}' - permission denied`);
        }
        else if (err.code === 'EISDIR') {
            throw new FileNotFoundError(`File '${path_1.default.basename(filename)}' not found`);
        }
        throw err;
    }
    if (content.includes('\0')) {
        throw new BinaryFileError('File appears to be binary');
    }
    if (content.length === 0) {
        return {
            filename: path_1.default.basename(filename),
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
        filename: path_1.default.basename(filename),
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
