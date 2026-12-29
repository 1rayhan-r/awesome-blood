---
title: "Blood Ownership and Borrowing Explained"
heading: "Ownership in Blood"
description: "Follow one vector from a borrowed view to an owned copy. Fix a live_view error and see when you can move a value without copying it."
resources: ["Ownership rules","Language guides","Bloodlings"]
---

## Keep a title while editing a list

A draft history holds several titles. You want to remember its latest title, append a new one and hand the history to an archive. Decide whether the saved title must survive a change to the list.

Run `blood new access`, enter the folder and replace `main.blood` with the following example. Run `blood test`. The test passed with Blood 0.0.26.

```blood
namespace access

fn latest(notes: Vec<str>) -> view str {
    notes[notes.len() - 1]
}

test "keep the old title" {
    let notes: Vec<str> = ["Draft"]
    let title = latest(notes).to_owned()
    notes.push("Final")
    let archive = move notes
    assert title == "Draft"
    assert latest(archive) == "Final"
}
```

The example starts with one title. `latest` assumes a nonempty vector because it subtracts one from the length. For a list that might be empty, check the length before indexing and consider returning an [option](../cheatsheet/#refinement-types-and-options).

## Trace the owner

| Step | Owner of the vector | What the title refers to |
| --- | --- | --- |
| Create the list | `notes` | The first string belongs to the vector |
| Call `latest(notes)` | `notes` | A read-only view into the vector |
| Call `.to_owned()` | `notes` | A separate string owned by `title` |
| Append `"Final"` | `notes` | The saved string still reads `"Draft"` |
| Run `move notes` | `archive` | The saved string remains independent |

## Reproduce a live borrow

Remove `.to_owned()` and run `blood check`. The assertion uses the borrowed title after the call to `push`. That call could relocate the vector’s contents. The compiler points to the attempted mutation and the earlier borrow.

There are two useful repairs. If you only need to inspect the draft, put the assertion before `push` and let the view end at its last use. If you need the title afterward, keep the owned copy.

## Choose a parameter

- A parameter written as `notes: Vec<str>` lets a function read the caller’s list.
- A parameter written as `mut notes: Vec<str>` lets it edit the list with exclusive access.
- A parameter written as `move notes: Vec<str>` lets it take ownership.

Compare the same transfer [in Rust](../blood-vs-rust/) or look up [use_after_move](../compiler-errors/#use_after_move) if you tried to read `notes` after passing it on.
