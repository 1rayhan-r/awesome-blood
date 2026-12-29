---
title: "Blood vs TypeScript | Borrowing and readonly arrays"
heading: "Blood vs TypeScript"
description: "Save a playlist before editing it. See how TypeScript readonly arrays and Blood views handle changes, and when each language needs a copy."
resources: ["Ownership rules","Bloodlings","Testing guide"]
---

## Save a playlist before an edit

A playlist editor shows the saved track list beside a working draft. Rename the first track from **Intro** to **Overture**. Which title should the saved list show?

### TypeScript

Run this in the [TypeScript playground](https://www.typescriptlang.org/play).

```ts
const tracks = ["Intro", "Song"]
const saved: readonly string[] = tracks

tracks[0] = "Overture"
console.log(saved[0], tracks[0])
```

Both columns show **Overture**. The two names refer to the same array. TypeScript rejects an assignment through `saved[0]`, but the original `tracks` reference still allows writes. The [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/2/objects.html#the-readonlyarray-type) explains which operations a read-only array exposes.

Change the second line to `const saved: readonly string[] = tracks.slice()`. Now the first column keeps **Intro**. A [shallow copy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice) works here because each title is a string. If the array held objects, editing a shared object's `title` property would still affect both columns.

### Blood

Run this in the [Blood playground](../playground/). The saved vector owns its copy of the titles.

```blood
namespace playlist

pub fn main() -> str {
    let tracks: Vec<str> = ["Intro", "Song"]
    let saved = tracks.clone()
    tracks[0] = "Overture"
    let before = saved[0]
    let after = tracks[0]
    "$before / $after"
}
```

The result is `Intro / Overture`. Now replace `tracks.clone()` with `tracks[0..2]`. This slice borrows the first two entries. The compiler reports [`live_view`](../compiler-errors/#live_view) at the edit because the program reads the slice afterward. The [Blood ownership guide](https://github.com/anomalyco/blood/blob/dev/docs/guide/ownership.md) explains how the last use of a view determines when the borrow ends.

## Choose what to keep

| What the editor needs | TypeScript | Blood |
| --- | --- | --- |
| Read the titles before an edit | Pass a `readonly string[]` to a helper | Pass a `Vec<str>` by read borrow |
| Remember only the first title | Save `tracks[0]` before the edit | Save `tracks[0].clone()` before the edit |
| Keep both lists for comparison | Copy the array with `tracks.slice()` | Copy the vector with `tracks.clone()` |

For a single undo action, try keeping just the original title. In the Blood program, replace the `saved` line with `let before = tracks[0].clone()` and delete the later declaration of `before`. The output stays the same and the other tracks never need copying.

For a larger edit, follow [an owned string through a vector update](../ownership/). If the editor hands off the entire playlist and stops using it, compare [moving a vector in Blood and Rust](../blood-vs-rust/).
