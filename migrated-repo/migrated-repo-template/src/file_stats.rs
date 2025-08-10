use std::fs::File;
use std::io::{BufRead, BufReader};
use std::path::Path;
use std::error::Error;
use serde::Serialize;

#[derive(Serialize, Debug)]
pub struct Stats {
    pub filename: String,

    #[serde(rename = "line_count")]
    pub line_count: usize,

    #[serde(rename = "word_count")]
    pub word_count: usize,

    #[serde(rename = "char_count")]
    pub char_count: usize,

    #[serde(rename = "char_count_no_ws")]
    pub char_count_no_ws: usize,

    #[serde(rename = "average_words_per_line")]
    pub average_words_per_line: f64,

    #[serde(rename = "reading_time_minutes")]
    pub reading_time_minutes: f64,

    #[serde(rename = "longest_line_length")]
    pub longest_line_length: usize,

    #[serde(rename = "shortest_line_length")]
    pub shortest_line_length: usize,

    pub paragraphs: usize,

    #[serde(rename = "punctuation_density")]
    pub punctuation_density: f64,

    #[serde(rename = "likely_code")]
    pub likely_code: u8,
}

pub fn analyze_file<P: AsRef<Path>>(filename: P) -> Result<Stats, Box<dyn Error>> {
    let filename = filename.as_ref();

    let file = File::open(filename)?;
    let reader = BufReader::new(file);

    let mut lines_count = 0usize;
    let mut words_count = 0usize;
    let mut characters_count = 0usize;
    let mut characters_no_ws_count = 0usize;
    let mut longest_line_length = 0usize;
    let mut shortest_line_length = usize::MAX;
    let mut paragraphs = 0usize;
    let mut punctuation_count = 0usize;
    let mut likely_code_lines = 0usize;

    let mut prev_line_empty = true;

    for line_result in reader.lines() {
        let line = line_result?;
        let line_len = line.len();

        lines_count += 1;

        if line.trim().is_empty() {
            if !prev_line_empty {
                paragraphs += 1;
            }
            prev_line_empty = true;
            continue;
        } else {
            prev_line_empty = false;
        }

        let word_count_in_line = line.split_whitespace().count();
        words_count += word_count_in_line;

        characters_count += line_len;
        characters_no_ws_count += line.chars().filter(|c| !c.is_whitespace()).count();

        if line_len > longest_line_length {
            longest_line_length = line_len;
        }
        if line_len < shortest_line_length {
            shortest_line_length = line_len;
        }

        // Count punctuation marks in the line
        punctuation_count += line.chars().filter(|c| c.is_ascii_punctuation()).count();

        // Simple heuristic to detect code lines:
        // If line contains symbols like '{', '}', ';' or '()' etc.
        if line.contains('{') || line.contains('}') || line.contains(';') || line.contains("()") {
            likely_code_lines += 1;
        }
    }

    // If file not empty and last line not empty, count last paragraph
    if !prev_line_empty {
        paragraphs += 1;
    }

    // Handle case when file is empty so shortest_line_length is usize::MAX, reset it to 0
    if shortest_line_length == usize::MAX {
        shortest_line_length = 0;
    }

    let average_words_per_line = if lines_count > 0 {
        words_count as f64 / lines_count as f64
    } else {
        0.0
    };

    // Reading time estimate, assuming 200 words per minute reading speed
    let reading_time_minutes = words_count as f64 / 200.0;

    // Punctuation density = punctuation_count per 100 characters_no_ws
    let punctuation_density = if characters_no_ws_count > 0 {
        (punctuation_count as f64 / characters_no_ws_count as f64) * 100.0
    } else {
        0.0
    };

    // likely_code as 1 if >30% of lines look like code, else 0
    let likely_code = if lines_count > 0 && (likely_code_lines as f64 / lines_count as f64) > 0.3 {
        1
    } else {
        0
    };

    Ok(Stats {
        filename: filename.to_string_lossy().to_string(),
        line_count: lines_count,
        word_count: words_count,
        char_count: characters_count,
        char_count_no_ws: characters_no_ws_count,
        average_words_per_line,
        reading_time_minutes,
        longest_line_length,
        shortest_line_length,
        paragraphs,
        punctuation_density,
        likely_code,
    })
}
