/**
 * Unit tests for fileStats module using Jest.
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const { analyzeFile, FileNotFoundError, PermissionDeniedError, BinaryFileError } = require('../src/fileStats');

// Test data directory
const testDataDir = path.join(__dirname, 'test-data');

describe('fileStats module', () => {
    test('should analyze sample.txt file correctly', () => {
        const filename = path.join(testDataDir, 'sample.txt');
        const stats = analyzeFile(filename);
        
        expect(stats.filename).toBe('sample.txt');
        expect(stats.lines).toBe(5);
        expect(stats.words).toBe(32);
        expect(stats.characters).toBe(186);
        expect(stats.characters_no_whitespace).toBe(155);
        expect(stats.average_words_per_line).toBeCloseTo(6.4, 1);
        expect(stats.reading_time_minutes).toBeCloseTo(0.16, 2);
        expect(stats.longest_line_length).toBe(46);
        expect(stats.shortest_line_length).toBe(19);
        expect(stats.paragraphs).toBe(1);
        expect(stats.punctuation_density).toBeCloseTo(2.69, 1);
        expect(stats.likely_code).toBe(0);
    });

    test('should analyze empty.txt file correctly', () => {
        const filename = path.join(testDataDir, 'empty.txt');
        const stats = analyzeFile(filename);
        
        expect(stats.filename).toBe('empty.txt');
        expect(stats.lines).toBe(0);
        expect(stats.words).toBe(0);
        expect(stats.characters).toBe(0);
        expect(stats.characters_no_whitespace).toBe(0);
        expect(stats.average_words_per_line).toBe(0.0);
        expect(stats.reading_time_minutes).toBe(0.0);
        expect(stats.longest_line_length).toBe(0);
        expect(stats.shortest_line_length).toBe(0);
        expect(stats.paragraphs).toBe(0);
        expect(stats.punctuation_density).toBe(0.0);
        expect(stats.likely_code).toBe(0);
    });

    test('should analyze oneline.txt file correctly', () => {
        const filename = path.join(testDataDir, 'oneline.txt');
        const stats = analyzeFile(filename);
        
        expect(stats.filename).toBe('oneline.txt');
        expect(stats.lines).toBe(1);
        expect(stats.words).toBe(5);
        expect(stats.characters).toBe(37);
        expect(stats.characters_no_whitespace).toBe(33);
        expect(stats.average_words_per_line).toBe(5.0);
        expect(stats.reading_time_minutes).toBeCloseTo(0.025, 3);
        expect(stats.longest_line_length).toBe(37);
        expect(stats.shortest_line_length).toBe(37);
        expect(stats.paragraphs).toBe(1);
        expect(stats.punctuation_density).toBe(0.0);
        expect(stats.likely_code).toBe(0);
    });

    test('should analyze unicode.txt file correctly', () => {
        const filename = path.join(testDataDir, 'unicode.txt');
        const stats = analyzeFile(filename);
        
        expect(stats.filename).toBe('unicode.txt');
        expect(stats.lines).toBe(3);
        expect(stats.words).toBe(16);
        // Note: exact character count may vary with unicode
        expect(stats.characters).toBeGreaterThan(0);
        expect(stats.characters_no_whitespace).toBeGreaterThan(0);
        expect(stats.reading_time_minutes).toBeGreaterThan(0);
        expect(stats.longest_line_length).toBeGreaterThan(0);
        expect(stats.shortest_line_length).toBeGreaterThan(0);
        expect(stats.paragraphs).toBeGreaterThan(0);
    });

    test('should analyze code-sample.txt file correctly', () => {
        const filename = path.join(testDataDir, 'code-sample.txt');
        const stats = analyzeFile(filename);
        
        expect(stats.filename).toBe('code-sample.txt');
        expect(stats.lines).toBe(11);
        expect(stats.words).toBe(40);
        expect(stats.characters).toBe(251);
        expect(stats.characters_no_whitespace).toBe(187);
        expect(stats.average_words_per_line).toBeCloseTo(3.636, 2);
        expect(stats.reading_time_minutes).toBeCloseTo(0.2, 1);
        expect(stats.longest_line_length).toBe(46);
        expect(stats.shortest_line_length).toBe(0);
        expect(stats.paragraphs).toBe(2);
        expect(stats.punctuation_density).toBeCloseTo(17.93, 1);
        expect(stats.likely_code).toBe(1);
    });

    test('should throw FileNotFoundError for nonexistent file', () => {
        expect(() => analyzeFile('nonexistent.txt')).toThrow(FileNotFoundError);
    });

    test('should throw BinaryFileError for binary file with null bytes', () => {
        // Create temporary binary file
        const tempFile = path.join(os.tmpdir(), 'test_binary.bin');
        fs.writeFileSync(tempFile, Buffer.from([0x48, 0x65, 0x6c, 0x6c, 0x6f, 0x00, 0x57, 0x6f, 0x72, 0x6c, 0x64]));
        
        try {
            expect(() => analyzeFile(tempFile)).toThrow(BinaryFileError);
        } finally {
            fs.unlinkSync(tempFile);
        }
    });

    test('should throw PermissionDeniedError for unreadable file', () => {
        // Skip this test on Windows as file permissions work differently
        if (process.platform === 'win32') {
            return;
        }

        // Create temporary file and remove read permissions
        const tempFile = path.join(os.tmpdir(), 'test_protected.txt');
        fs.writeFileSync(tempFile, 'test content');
        
        try {
            // Remove read permissions
            fs.chmodSync(tempFile, 0o000);
            
            expect(() => analyzeFile(tempFile)).toThrow(PermissionDeniedError);
        } finally {
            // Restore permissions and clean up
            fs.chmodSync(tempFile, 0o644);
            fs.unlinkSync(tempFile);
        }
    });
});