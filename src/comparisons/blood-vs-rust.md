---
title: "Blood vs Rust | Syntax, ownership and performance"
heading: "Blood vs Rust"
description: "Append a score and transfer a vector in both languages. Compare the borrow rules at each call, then measure the same simulation in Blood and Rust."
resources: ["blood-samples","Crows","Blood benchmarks"]
---

## Append one score

A leaderboard starts with two scores. A helper adds a third, then a different part of the program takes ownership of the list. Both compilers check that the helper has exclusive access while it changes the vector.

### Blood

Run `blood new roster`, enter the `roster` folder and replace `main.blood` with this test. Run `blood test`. This example was checked with Blood 0.0.26.

```blood
namespace roster

fn award(mut scores: Vec<u64>) {
    scores.push(9)
}

test "add a score" {
    let scores: Vec<u64> = [4, 7]
    award(mut scores)
    let saved = move scores
    assert saved.len() == 3
    assert saved[2] == 9
}
```

### Rust

Save this as `scores.rs`. Run `rustc --test scores.rs -o scores` and then `./scores` on macOS or Linux. This example was checked with Rust 1.100.

```rust
fn award(scores: &mut Vec<u64>) {
    scores.push(9);
}

#[test]
fn add_a_score() {
    let mut scores = vec![4, 7];
    award(&mut scores);
    let saved = scores;
    assert_eq!(saved, [4, 7, 9]);
}
```

## Where ownership changes

| Operation | Blood | Rust |
| --- | --- | --- |
| Allow an update | Pass `mut scores` | Declare `let mut scores` and pass `&mut scores` |
| Read a vector in a helper | A parameter of type `Vec<u64>` borrows by default | A parameter of type `&[u64]` borrows a slice |
| Transfer this vector | `let saved = move scores` | `let saved = scores;` |
| Keep two independent copies | Clone the vector | Clone the vector |

Try reading `scores.len()` after the assignment to `saved`. Both compilers reject the old name. The interesting difference appears when porting a helper that accepts a vector by value. In Rust, passing the vector transfers it. In Blood, use `move` on the parameter to request that transfer.

For a borrowed result, compare [Blood views](../ownership/) with [references in Rust](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html).

## Compare performance on one workload

Open the [Crows simulation](https://eridervishi.github.io/blood-benchmark-crows/). Keep the flock size fixed, press **E** to switch engines and **C** to compare them. Look at time per simulation step. Frame rate also includes drawing the scene.

That experiment measures [WebAssembly](../webassembly/) in your browser. For a native program, check the inputs and compiler flags in the [benchmark methodology](../written-in-blood/compiler-and-performance/#how-should-i-compare-benchmark-results). If your project depends on a specific Rust crate, check for a suitable [Blood library](../written-in-blood/libraries/) before planning a port.
