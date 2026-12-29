---
title: "Blood compiler | Ownership, profiling and benchmarks"
description: "Read the self-hosted Blood compiler, explore the ownership checker, profile your code and compare the same program in several languages."
heading: The Blood compiler
topic: the Blood compiler
---

### Is the Blood compiler written in Blood?

Yes. The [compiler map](https://github.com/anomalyco/blood/tree/dev/compiler) lists each stage. Start in `syntax/` for parsing, `check/` for types or `own/` for ownership. The [compiler workflow](https://github.com/anomalyco/blood/blob/dev/docs/compiler-workflow.md) explains how to build a development compiler and select the tests that cover a change.

To see a check in action, [reproduce a live borrow](../../ownership/#reproduce-a-live-borrow). Compare how [Rust handles the same transfer](../../blood-vs-rust/) and how [Zig handles cleanup](../../blood-vs-zig/#who-releases-the-memory).

### What gets rechecked after an edit?

An edit to a function body can leave its callers’ type checks valid. A change to its signature can make those checks run again. In the [incremental compilation demo](https://blood-lang.org/#store), edit a price calculation and compare the tests that run after each change.

### How do I find slow code?

Use `blood profile` with your entry point and `--lines` to see where time goes. Switch to `--alloc` to investigate allocations. For a repeatable comparison, write a benchmark and use `blood bench`. The [profiling guide](https://github.com/anomalyco/blood/blob/dev/docs/guide/perf.md) covers the benchmark signature and saved baselines.

### How should I compare benchmark results?

Check the compiler versions, build flags, machine and input. Compare output before comparing timings. In [Crows](https://github.com/eridervishi/blood-benchmark-crows), you can inspect how the three CPU implementations check that they agree after the same number of steps.
