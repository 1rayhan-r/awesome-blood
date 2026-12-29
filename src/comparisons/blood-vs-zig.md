---
title: "Blood vs Zig | Errors, allocation and safety"
heading: "Blood vs Zig"
description: "Handle a failed order in Blood and Zig, compare how each language manages memory and pick a way to test resource cleanup."
resources: ["Ownership rules","Testing guide","C interoperability"]
---

## Reject an order before subtraction

A shop has eight units in stock. Selling three leaves five. If the stock falls to two, selling three should return an error before unsigned subtraction runs. Here is that rule in two languages.

### Blood

Run `blood new refunds` and replace `refunds/main.blood` with the following code. Run `blood test` inside the package. This example passed with Blood 0.0.26.

```blood
namespace refunds

struct TooMany {}

fn remaining(stock: u32, order: u32) -> u32 fails { TooMany } {
    if order > stock { fail TooMany {} }
    stock - order
}

test "only sell what is in stock" {
    assert remaining(8, 3)? == 5
    assert (remaining(2, 3) ?? 99) == 99
}
```

The `fails` set names the error that can reach the caller. The first assertion propagates an unexpected failure with `?`. The second uses `??` to turn the expected failure into a value outside the possible range for this input. The number 99 belongs only in this test.

### Zig

Save this as `stock.zig` and run `zig test stock.zig`. This example passed with Zig 0.16.0.

```zig
const std = @import("std");

fn remaining(stock: u32, order: u32) error{TooMany}!u32 {
    if (order > stock) return error.TooMany;
    return stock - order;
}

test "only sell what is in stock" {
    try std.testing.expectEqual(5, try remaining(8, 3));
    try std.testing.expectError(error.TooMany, remaining(2, 3));
}
```

Zig combines the possible error and the success type in an error union. `try` returns an error to the caller. Here `expectError` checks the precise error, which is useful when a function has several failure modes.

## Who releases the memory?

The stock check needs no heap allocation. Suppose the shop adds a growing list of orders.

| Decision | Blood | Zig |
| --- | --- | --- |
| Store a growing list | Use an owned `Vec<T>` | Use a container such as `std.ArrayList(T)` |
| Grow the list | Give the helper a `mut` borrow | Supply the allocator to `append` |
| Finish work | The owner releases the vector when its lifetime ends | Arrange cleanup with `defer` and `deinit` |
| Return part of a list | A view keeps its source borrowed | The caller must keep the slice’s backing storage alive |

See the [Blood ownership example](../ownership/) and the [Zig language reference](https://ziglang.org/documentation/0.16.0/) for details on lifetimes and allocators.

## Pick a test for your project

For an optimized run, use `blood test --release` in the Blood package and `zig test stock.zig -O ReleaseSafe` beside the Zig file. Both tests give the same result as before. Zig’s ReleaseSafe mode keeps runtime safety checks enabled.

Try adding an empty order and a sale that consumes all remaining stock. Then decide which failure matters in your real program. For allocation failures, Zig’s testing allocator tools give you control over allocation and cleanup. For a service that reads orders from a file, Blood can [substitute a file system in a test](../cheatsheet/#files-and-test-doubles).
