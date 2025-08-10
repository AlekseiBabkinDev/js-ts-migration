# Text File Statistics - JavaScript Implementation

A standalone command-line tool that analyzes text files and outputs comprehensive statistics in JSON format.

## What it does

Analyzes text files and provides detailed statistics including:
- Basic counts (lines, words, characters)
- Reading time estimation (200 WPM)
- Line length analysis (longest/shortest)
- Paragraph counting
- Punctuation density
- Basic code detection

## Quick Start

```bash
# Install dependencies
npm install

# Run
node src/main.js tests/test-data/sample.txt

# Test
npm test
```

## Example Output

```json
{
  "filename": "sample.txt",
  "lines": 5,
  "words": 32,
  "characters": 186,
  "characters_no_whitespace": 155,
  "average_words_per_line": 6.4,
  "reading_time_minutes": 0.16,
  "longest_line_length": 46,
  "shortest_line_length": 19,
  "paragraphs": 1,
  "punctuation_density": 2.69,
  "likely_code": 0
}
```

## Requirements

- Node.js 12.0.0 or later
- Jest (for testing)

## Commands

```bash
# Install dependencies
npm install

# Run the tool
node src/main.js <filename>

# Run all tests
npm test

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## File Structure

```
javascript-implementation/
├── src/              # Source code (JavaScript modules)
├── tests/            # Test files and test data
├── package.json      # NPM configuration and dependencies
└── README.md         # This file
```

This implementation demonstrates automatic garbage collection, event-driven architecture, and modern JavaScript/Node.js patterns.