---
title: "Blood Compiler Errors and Fixes | Search diagnostics"
heading: "Blood compiler errors"
description: "Find a Blood diagnostic by name or message. See the failing line, the reason the compiler stopped and a small change that fixes it."
resources: ["Common errors","Bloodlings","Ownership rules"]
---

## no_project

**Symptom.** `blood check` cannot find a package or workspace. With Blood 0.0.26, `blood --json check` reports `no_project` when run outside a project.

**Fix.** Change into the folder that contains `package.blood` or `workspace.blood`. If you have no package yet, [create a starter](../written-in-blood/getting-started/#how-do-i-check-that-the-installation-works). Run the remaining examples inside a test block in that package.

## untyped_literal

**Why it fails.** The compiler needs a concrete number type. Nothing in this declaration tells it how wide the integer should be.

```blood
let count = 3
```

**Fix.** Choose a type based on how you will use the value. For an unsigned count, write `let count: u64 = 3` or `let count = 3u64`. Use a signed type if the calculation must pass through negative numbers.

## type_mismatch

**Why it fails.** The vector holds numbers. Quotation marks make the second value a string.

```blood
let values: Vec<u64> = [3]
values.push("4")
```

**Fix.** Use `values.push(4)`. For text that comes from outside the program, parse it and handle invalid input before pushing it. Look for the expected and actual types in the diagnostic.

## unbound_name

**Why it fails.** A variable must be in scope and spelled exactly as declared.

```blood
let number: u64 = 3
assert namber == 3
```

**Fix.** Change `namber` to `number`. If the spelling already matches, check whether you declared the variable inside an earlier block. In [VS Code](../vscode/), try Go to Definition at the use site.

## use_after_move

**Why it fails.** The vector has moved to `saved`. Reading it through the old name is no longer valid.

```blood
let counts: Vec<u64> = [2]
let saved = move counts
assert counts.len() == 1
```

**Fix.** Write `assert saved.len() == 1`. If a helper only needs to read the vector, pass a borrow and keep the original owner. See the [Blood and Rust comparison](../blood-vs-rust/#where-ownership-changes).

## live_view

**Why it fails.** A view still borrows a list at the point where a write might relocate its contents. Start with the [complete title history example](../ownership/#keep-a-title-while-editing-a-list), which defines `notes` and `latest`. Remove `.to_owned()` from the test to reproduce the conflict shown here.

```blood
let title = latest(notes)
notes.push("Final")
assert title == "Draft"
```

**Fix.** Move the assertion before the push if that is the last read. To keep the old title after the write, use `let title = latest(notes).to_owned()`.

If the problem persists, search the [Blood issue tracker](https://github.com/anomalyco/blood/issues) for the diagnostic. When reporting a new bug, include the output of `blood --version`, the command you ran and the smallest program that reproduces it.
