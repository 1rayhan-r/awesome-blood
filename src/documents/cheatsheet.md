---
title: "Blood cheatsheet | Commands, syntax, packages and tests"
heading: Blood cheatsheet
description: "A quick reference for Blood with commands and examples for ownership, typed effects, error handling, testing and dependencies."
---

## Start a project

After [installing Blood](https://github.com/anomalyco/blood#get-started), create a package and run the starter program.

```sh
blood --version
blood new counter
cd counter
blood check
blood test
blood run
```

Run the rest of the commands from this folder. The compiler reads `package.blood` to find the entry point, `counter.main`.

## Hello world

Replace `main.blood` with this program and run `blood run`. You can also paste it into the [Blood playground](../playground/).

```blood
namespace counter

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("Hello, world!\n")?
}
```

The program prints `Hello, world!` and starts a new line. `needs` gives the name of the output service. The trailing `?` passes a write error back to the caller, which is why `IoError` appears in `fails`.

## Functions and tests

Replace the greeting in `main.blood` with this ticket counter. Append the remaining Blood snippets to the same file.

```blood
namespace counter

pub fn add_ticket(count: u64) -> u64 { count + 1 }

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let count = add_ticket(2)
    std.sys.Stdio.write_out("Tickets: $count\n")?
}

test "one more ticket" {
    assert add_ticket(2) == 3
}
```

The last expression in `add_ticket` supplies its return value. The `test` block calls it directly. Run `blood test` to check the assertion and `blood run` to print `Tickets: 3`.

## Check, build and run

```sh
blood check                       # Check types, ownership and effects
blood lint                        # Look for unused code and other issues
blood test --list                 # List the tests
blood test -k "one more ticket"   # Run tests whose name contains this text
blood run                         # Build and run the default entry point
blood build --release -o counter  # Write an optimized executable
```

Run the executable with `./counter` on macOS or Linux.

## Ownership and borrowing

- `tally(values)` borrows the vector to read it.
- `record(mut values, 4)` borrows it exclusively so the function can add an item.
- `move values` transfers ownership to `saved`. Use `saved` from that point on.

```blood
priv fn tally(values: Vec<u64>) -> u64 {
    let total: u64 = 0
    for value in values { total += value }
    total
}

priv fn record(mut values: Vec<u64>, n: u64) {
    values.push(n)
}

test "save the counts" {
    let values: Vec<u64> = [2, 3]
    record(mut values, 4)
    assert tally(values) == 9
    let saved = move values
    assert saved.len() == 3
}
```

Follow [a view through a vector update](../ownership/) or read the [ownership guide](https://github.com/anomalyco/blood/blob/dev/docs/guide/ownership.md) for views, slices and the cases where you need a copy.

## Refinement types and options

A `where` clause narrows the allowed values of a type. Use `.check` when you only know the value at runtime. Here a request for 13 seats fails the check before the subtraction runs.

```blood
priv type Seats = u64 where self <= 12

priv fn seats_left(requested: u64) -> Option<u64> {
    match Seats.check(requested) {
        .Some(n) => .Some(12 - n),
        .None => .None,
    }
}

test "check the limit" {
    assert seats_left(7) == .Some(5)
    assert seats_left(13) == .None
}
```

`Option<u64>` can hold a number or be empty. The `match` handles both cases, so a valid request for all 12 seats returns `.Some(0)` and an invalid request returns `.None`. See [how Blood and Python distinguish zero from missing data](../blood-vs-python/).

## Files and test doubles

`needs` declares a service. `fails` declares the errors that may reach the caller. Here the file could be missing or the bytes could be invalid text. The trailing `?` passes a failure to the caller.

```blood
priv fn venue() -> str needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed } {
    std.sys.Fs.read_text("venue.txt")?
}

test "read the venue" {
    provide { std.sys.MemFs } {
        std.sys.write_text("venue.txt", "Hall A")?
        assert venue()? == "Hall A"
    }
}
```

`provide` gives the test a fresh file system in memory. Run `blood test -k "read the venue"` to try it. No `venue.txt` file appears on disk. Compare [how Go supplies a test file system](../blood-vs-go/).

## Property tests

Add a seed and a tape to a test to check a property over generated inputs. Keeping the input below 1,000 leaves room to add one without overflowing.

```blood
test "adding a ticket increases the count" (seed: u64, mut tape: std.Tape) {
    let count = tape.pick(1000)
    assert add_ticket(count) > count
}
```

```sh
blood test -k "adding a ticket" --seeds 50
blood test -k "adding a ticket" --seed 7
```

Change `count + 1` to `count` in `add_ticket` and rerun the property test. Copy the replay command from the failure to reproduce the case. Restore `count + 1` and run `blood test` to check all five tests.

## Packages and versions

```sh
blood pkg search csv      # Search the first-party catalog
blood pkg add csv         # Add a package to this project
blood pkg info csv        # Inspect the selected version and source
blood pkg why csv         # Follow the chain of dependencies
blood pkg fetch           # Fetch and verify the locked dependencies
```

Commit `package.blood` and `package.lock` together. To pin this example to the compiler used here, run `blood toolchain use 0.0.26`. In a workspace, the pin lives in `workspace.blood`. Review the [upgrade guide](https://github.com/anomalyco/blood/blob/dev/docs/guide/upgrading.md) before changing versions.

## Find a function or guide

```sh
blood guide list                # List the offline guides
blood guide language            # Review syntax and types
blood guide effects             # Look up services and failures
blood guide std                 # Find common standard library functions
blood map 'std.path.*' --docs   # Browse a namespace
blood show counter.add_ticket --sig
```

Browse the [code examples](../written-in-blood/code-examples/) for larger programs or the [testing guide](../written-in-blood/testing-and-verification/) for test runners and model checking. If a command fails, [search the compiler diagnostics](../compiler-errors/).
