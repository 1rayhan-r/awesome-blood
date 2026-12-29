---
title: "Blood vs JavaScript | Numbers and browser games"
heading: "Blood vs JavaScript"
description: "Find a sprite on a grid in Blood and JavaScript. Compare integer division, check browser input and decide when to use WebAssembly."
resources: ["Crows","Vita","C interoperability"]
---

## Find the right sprite

A browser game stores 64 animation frames in an image, eight across and eight down. Frames and rows both start at zero. Frame 15 sits at the end of row 1. Frame 16 starts row 2.

### JavaScript

Run this in the browser console.

```js
function row(frame) {
  return Math.floor(frame / 8)
}

console.log(row(15), row(16))
```

The console shows `1 2`. Remove `Math.floor` and the first result becomes `1.875`. JavaScript [division with Number values](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Division) keeps the fractional part. Testing only frame 16 would miss the mistake.

### Blood

Paste this into the [Blood playground](../playground/). Run it once, then change the argument to 16.

```blood
namespace sprites

fn row(frame: u32) -> u32 {
    frame / 8
}

pub fn main() -> u32 {
    row(15)
}
```

Both operands are unsigned integers here. The division gives the whole number of rows before the frame, so the results are 1 and 2. Try `row("15")` in both versions. JavaScript converts the string during division. The Blood compiler rejects the call because the parameter expects a `u32`.

## Check the frame before drawing

Both functions return 8 for frame 64, one row past the bottom of the image. A `u32` can hold a much larger number than this sprite sheet allows.

For an HTML number input, read [`input.valueAsNumber`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/valueAsNumber). An empty field gives `NaN`. Use the same check whether the next call goes to JavaScript or a Blood function exported from WebAssembly.

```js
function validFrame(n) {
  return Number.isInteger(n) && n >= 0 && n < 64
}
```

| Input | Draw a frame? | Row |
| --- | --- | --- |
| Empty field | No | — |
| 7.5 | No | — |
| 8 | Yes | 1 |
| 63 | Yes | 7 |
| 64 | No | — |

If several Blood functions rely on the same limit, a [refinement type](../cheatsheet/#refinement-types-and-options) can carry the result of that check through the program.

## Decide what runs in WebAssembly

For a sprite picker, keep the input handler and the single division in JavaScript. If the game already updates hundreds of characters in Blood, calculate their frame positions together and let JavaScript draw the results. Measure a complete update, including any data you copy between the two.

The [WebAssembly walkthrough](../webassembly/) shows how to export a function and call it from JavaScript. Check the [Blood browser interface](https://github.com/anomalyco/blood/blob/dev/docs/guide/ffi.md#webassembly) before passing larger values. A `u64` crosses that boundary as a JavaScript `BigInt`. For a working game to inspect, see [Make a browser game](../guides/make-a-browser-game/).
