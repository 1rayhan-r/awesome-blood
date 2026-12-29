---
title: "Blood vs Python | Type hints, range checks and tests"
heading: "Blood vs Python"
description: "Validate a battery reading in Python and Blood. Compare type hints with refinement types and test how each program handles zero and invalid input."
resources: ["Language guides","Blood by Example"]
---

## Keep zero distinct from a missing reading

A battery monitor reports a percentage. A reading of 0 means the battery is empty. A reading of 101 means the sensor sent bad data. A useful test catches code that treats both as missing.

### Python

Save this as `battery.py` and run `python3 battery.py` with Python 3.10 or later.

```python
def reading(value: int) -> int | None:
    if 0 <= value <= 100:
        return value
    return None

assert reading(0) == 0
assert reading(100) == 100
assert reading(101) is None

for raw in [0, 100, 101]:
    level = reading(raw)
    print("unknown" if level is None else f"{level}%")
```

You should see `0%`, `100%` and `unknown`. Change `level is None` to `not level` and run the script again. The first line now says `unknown` because [zero is false in a Python condition](https://docs.python.org/3/library/stdtypes.html#truth-value-testing).

### Blood

Run `blood new battery`, replace `battery/main.blood` with this code and run `blood test` inside the project.

```blood
namespace battery

type Percent = u64 where self <= 100

fn reading(value: u64) -> Option<Percent> {
    Percent.check(value)
}

fn label(level: Option<Percent>) -> str {
    match level {
        .Some(n) => {
            let value: u64 = n
            "$value%"
        },
        .None => "unknown",
    }
}

test "keep an empty battery distinct from a bad reading" {
    assert label(reading(0)) == "0%"
    assert label(reading(100)) == "100%"
    assert label(reading(101)) == "unknown"
}
```

The unsigned integer type rules out negative values. The [refinement](https://github.com/anomalyco/blood/blob/dev/docs/guide/language.md) adds an upper bound. Calling `Percent.check` returns either a checked percentage or `.None`. A caller can use [`match`](../cheatsheet/#refinement-types-and-options) to handle both cases.

## What does the compiler know?

Python's `int | None` tells a type checker that a reading might be absent. A function that returns `101` still satisfies that annotation. The range check lives in the function body. Python also [leaves type hints unenforced at runtime](https://docs.python.org/3/library/typing.html), so a caller can pass `12.5` and get it back unchanged.

In Blood, the successful result carries the `Percent` type. Another function that takes a `Percent` can rely on the same bound. Try passing `12.5` directly to `reading`. The call fails the compiler's type check before it reaches `Percent.check`.

## Port the input boundary first

If the original script reads a CSV file, start with the column that holds the percentage. Test blank fields, negative numbers, fractions, zero and 101. Decide which values the parser should reject and which should reach the range check. Then run the same cases in both programs before comparing their output.

Explore [data formats and parsing](../written-in-blood/topics/data-formats/) for readers, or turn the range check into a [property test](../cheatsheet/#property-tests).
