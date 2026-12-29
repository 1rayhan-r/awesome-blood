---
title: "Blood tests | Property tests, replay and model checking"
description: "Run a single Blood test, reproduce a failure, substitute a service or explore a model. Find tools for browser tests and Docker integration tests."
heading: Testing with Blood
topic: testing with Blood
---

### How do I run a single test?

Run `blood test --list` to find the test name. In the [cheatsheet project](../../cheatsheet/#files-and-test-doubles), `blood test -k "read the venue"` selects the test that reads a file from memory. The filter matches part of a name, so it can also select several tests.

### How do I reproduce a property test failure?

A property test can take a seed and a `std.Tape` that supplies generated inputs. When the test fails, the runner looks for a smaller input that still fails. Copy the full `blood test --replay` command it prints. To try the original seed again, use `blood test --seed` with that number.

Try [breaking the ticket counter](../../cheatsheet/#property-tests) to get a replay command. For a test with fixed inputs, check both edges of a [game board](../../game-development/#test-movement-before-drawing).

### Why does a test pass with `blood test` but fail with `--engine vm`?

The default runner can choose native execution for a test that uses host services. Forcing the virtual machine can produce `host effects require native execution`, even when the test supplies an in-memory file system. Run the test with the default engine first.

### When should I use model checking?

Use it when you can describe a system as a finite set of states, the actions allowed in each state and a rule that must always hold. In the [airlock demo](https://blood-lang.org/#verify), both doors must never be open at once. The checker shows the sequence of actions that breaks the rule. The result applies to the model you supplied.
