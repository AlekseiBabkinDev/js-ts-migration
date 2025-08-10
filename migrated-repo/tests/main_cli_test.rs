use assert_cmd::Command;
use predicates::str::contains;
use std::fs;

#[test]
fn test_valid_file() {
    // создаём временный файл с тестовыми данными
    let file_path = "test_input.txt";
    fs::write(file_path, "Hello world\nThis is a test\n").unwrap();

    Command::cargo_bin("text_stats")
        .unwrap()
        .arg(file_path)
        .assert()
        .success()
        .stdout(contains("\"line_count\""))
        .stdout(contains("\"word_count\""))
        .stdout(contains("\"char_count\""));

    fs::remove_file(file_path).unwrap();
}

#[test]
fn test_no_arguments() {
    Command::cargo_bin("text_stats")
        .unwrap()
        .assert()
        .failure()
        .stdout(contains("Usage: text_stats <filename>"));
}

#[test]
fn test_file_not_found() {
    Command::cargo_bin("text_stats")
        .unwrap()
        .arg("non_existent.txt")
        .assert()
        .failure()
        .stdout(contains("\"error\":\"File not found\""));
}
