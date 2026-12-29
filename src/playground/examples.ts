export const examples = {
  "Hello, Blood": `namespace hello

pub fn main() -> str {
    let name = "Blood"
    "Hello, $name!"
}`,
  "Score bonus": `namespace game

fn points(hits: u32) -> u32 {
    let bonus: u32 = if hits >= 5 { 10 } else { 0 }
    hits * 2 + bonus
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let total = points(5)
    std.sys.Stdio.write_out("Score $total\\n")?
}`,
  "Fibonacci": `namespace sequence

fn fib(n: u64) -> u64 {
    if n < 2 { n } else { fib(n - 1) + fib(n - 2) }
}

pub fn main() -> str {
    let result = fib(10)
    "The tenth Fibonacci number is $result"
}`,
  "Vectors and ownership": `namespace scores

fn record(mut scores: Vec<u64>, value: u64) {
    scores.push(value)
}

pub fn main() -> u64 {
    let scores: Vec<u64> = [2, 3]
    record(mut scores, 4)
    let saved = move scores
    let total: u64 = 0
    for value in saved { total += value }
    total
}`,
  "Find the type error": `namespace debug

pub fn main() -> u64 {
    // Replace the string with a number.
    "42"
}`,
};
