use std::env;
use std::process;

mod file_stats;
use file_stats::analyze_file;

fn main() {
    let args: Vec<String> = env::args().collect();

    if args.len() != 2 {
        let err = serde_json::json!({
            "error": "Usage: text_stats <filename>"
        });
        println!("{}", err);
        process::exit(1);
    }

    let filename = &args[1];

    match analyze_file(filename) {
        Ok(stats) => {
            let json = serde_json::to_string(&stats).unwrap();
            println!("{}", json);
        }
        Err(e) => {
            let err_msg = if e.to_string().to_lowercase().contains("no such file")
                || e.to_string().to_lowercase().contains("not found")
                || e.to_string().to_lowercase().contains("the system cannot find the file")
            {
                // Здесь возвращаем строго "File not found"
                "File not found".to_string()
            } else {
                e.to_string()
            };

            let err = serde_json::json!({
                "error": err_msg
            });
            println!("{}", err);
            process::exit(1);
        }
    }
}
