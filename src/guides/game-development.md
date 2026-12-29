---
title: "Game Development with Blood | Engines and playable demos"
heading: "Games in Blood"
description: "Write a movement rule, test both edges of a board and explore playable Blood games with 2D sprites, 3D scenes and WebAssembly."
resources: ["b2d","platelet","Santa vs Everybody","Vita"]
---

## Start with a playable example

Open the [b2d gallery](https://bjarneo.github.io/b2d/games/). Try **Hop** for a small platform game or **Koi** for a scene with moving light. Each example has source code. Pick one visible change, such as a jump, and look for the input that triggers it.

| Task | Project to study |
| --- | --- |
| Draw a 2D or 3D scene and handle input | b2d |
| Turn pixel art into sprite sheets | platelet |
| Inspect character poses and camera movement | Santa vs Everybody |
| Compare the same simulation in two languages | Vita |

## Test movement before drawing

Imagine a row of eight tiles numbered 0 through 7. A press to the left moves a character one tile. Holding left at tile zero should leave the character on the board.

Run `blood new draw`, enter the folder and replace `main.blood` with this code. Run `blood test`. The example passed with Blood 0.0.26.

```blood
namespace draw

fn step(x: i32, direction: i32) -> i32 {
    let next = x + direction
    if next < 0 { return 0 }
    if next > 7 { return 7 }
    next
}

test "stay on the board" {
    assert step(0, -1) == 0
    assert step(7, 1) == 7
    assert step(4, -1) == 3
}
```

Signed coordinates let the calculation reach −1 before the lower bound is applied. Change the upper limit to 6 and run the test again. The right-edge assertion catches the missing tile.

## Connect the rule to a game loop

1. Read the controls and choose a direction of −1, 0 or 1 for the next update.
2. Store the result of `step` as the new tile.
3. Draw the character at the tile number multiplied by the tile width. For 32-pixel tiles, tile 7 starts at pixel 224.

Keep the update rate separate from the display rate. If the character advances one tile per rendered frame, a faster display also makes it travel faster.

For a second rule, change the edges to wrap around. Write tests for moving left from 0 and right from 7 before changing the function. Try the [Score bonus example](../playground/#how-the-score-works) to see another rule running in the browser, then [build its WebAssembly module](../webassembly/).
