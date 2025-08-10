/**
 * Integration tests for main CLI application using Jest.
 */

const { execSync } = require('child_process');
const path = require('path');

// Paths
const testDataDir = path.join(__dirname, 'test-data');
const mainScript = path.join(__dirname, '..', 'src', 'main.js');

/**
 * Run main script with given arguments and return result.
 * @param {string[]} args - Command line arguments
 * @returns {Object} Object with exitCode, stdout, stderr
 */
function runMain(args) {
    try {
        const cmd = `node "${mainScript}" ${args.map(arg => `"${arg}"`).join(' ')}`;
        const stdout = execSync(cmd, { encoding: 'utf8', stderr: 'pipe' });
        return { exitCode: 0, stdout: stdout.trim(), stderr: '' };
    } catch (error) {
        return { 
            exitCode: error.status, 
            stdout: error.stdout ? error.stdout.toString().trim() : '', 
            stderr: error.stderr ? error.stderr.toString().trim() : '' 
        };
    }
}

describe('main CLI application', () => {
    test('should process sample.txt file correctly', () => {
        const sampleFile = path.join(testDataDir, 'sample.txt');
        const result = runMain([sampleFile]);
        
        expect(result.exitCode).toBe(0);
        expect(result.stderr).toBe('');
        
        // Parse JSON output
        const output = JSON.parse(result.stdout);
        expect(output.filename).toBe('sample.txt');
        expect(output.lines).toBe(5);
        expect(output.words).toBe(32);
        expect(output.characters).toBe(186);
        expect(output.characters_no_whitespace).toBe(155);
        expect(output.average_words_per_line).toBeCloseTo(6.4, 1);
        expect(output.reading_time_minutes).toBeCloseTo(0.16, 2);
        expect(output.longest_line_length).toBe(46);
        expect(output.shortest_line_length).toBe(19);
        expect(output.paragraphs).toBe(1);
        expect(output.punctuation_density).toBeCloseTo(2.69, 1);
        expect(output.likely_code).toBe(0);
    });

    test('should process empty.txt file correctly', () => {
        const emptyFile = path.join(testDataDir, 'empty.txt');
        const result = runMain([emptyFile]);
        
        expect(result.exitCode).toBe(0);
        expect(result.stderr).toBe('');
        
        // Parse JSON output
        const output = JSON.parse(result.stdout);
        expect(output.filename).toBe('empty.txt');
        expect(output.lines).toBe(0);
        expect(output.words).toBe(0);
        expect(output.characters).toBe(0);
        expect(output.characters_no_whitespace).toBe(0);
        expect(output.average_words_per_line).toBe(0.0);
        expect(output.reading_time_minutes).toBe(0.0);
        expect(output.longest_line_length).toBe(0);
        expect(output.shortest_line_length).toBe(0);
        expect(output.paragraphs).toBe(0);
        expect(output.punctuation_density).toBe(0.0);
        expect(output.likely_code).toBe(0);
    });

    test('should process oneline.txt file correctly', () => {
        const onelineFile = path.join(testDataDir, 'oneline.txt');
        const result = runMain([onelineFile]);
        
        expect(result.exitCode).toBe(0);
        expect(result.stderr).toBe('');
        
        // Parse JSON output
        const output = JSON.parse(result.stdout);
        expect(output.filename).toBe('oneline.txt');
        expect(output.lines).toBe(1);
        expect(output.words).toBe(5);
        expect(output.characters).toBe(37);
        expect(output.characters_no_whitespace).toBe(33);
        expect(output.average_words_per_line).toBe(5.0);
        expect(output.reading_time_minutes).toBeCloseTo(0.025, 3);
        expect(output.longest_line_length).toBe(37);
        expect(output.shortest_line_length).toBe(37);
        expect(output.paragraphs).toBe(1);
        expect(output.punctuation_density).toBe(0.0);
        expect(output.likely_code).toBe(0);
    });

    test('should process code-sample.txt file correctly', () => {
        const codeFile = path.join(testDataDir, 'code-sample.txt');
        const result = runMain([codeFile]);
        
        expect(result.exitCode).toBe(0);
        expect(result.stderr).toBe('');
        
        // Parse JSON output
        const output = JSON.parse(result.stdout);
        expect(output.filename).toBe('code-sample.txt');
        expect(output.lines).toBe(11);
        expect(output.words).toBe(40);
        expect(output.characters).toBe(251);
        expect(output.characters_no_whitespace).toBe(187);
        expect(output.average_words_per_line).toBeCloseTo(3.636, 2);
        expect(output.reading_time_minutes).toBeCloseTo(0.2, 1);
        expect(output.longest_line_length).toBe(46);
        expect(output.shortest_line_length).toBe(0);
        expect(output.paragraphs).toBe(2);
        expect(output.punctuation_density).toBeCloseTo(17.93, 1);
        expect(output.likely_code).toBe(1);
    });

    test('should handle no arguments with usage error', () => {
        const result = runMain([]);
        
        expect(result.exitCode).toBe(1);
        
        // Parse JSON output
        const output = JSON.parse(result.stdout);
        expect(output.error).toBe('Usage: text_stats <filename>');
    });

    test('should handle nonexistent file with error', () => {
        const result = runMain(['nonexistent.txt']);
        
        expect(result.exitCode).toBe(1);
        
        // Parse JSON output
        const output = JSON.parse(result.stdout);
        expect(output.error).toContain("File 'nonexistent.txt' not found");
    });

    test('should handle too many arguments with usage error', () => {
        const result = runMain(['file1.txt', 'file2.txt']);
        
        expect(result.exitCode).toBe(1);
        
        // Parse JSON output
        const output = JSON.parse(result.stdout);
        expect(output.error).toBe('Usage: text_stats <filename>');
    });
});