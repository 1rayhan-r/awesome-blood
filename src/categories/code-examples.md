---
title: "Blood code examples | CLI, tests, native UI and concurrency"
description: "Explore {count} official and community Blood examples. Parse arguments, replace services in tests, build a native window and race HTTP requests."
heading: Blood code examples
topic: Blood examples
---

### Which example is small enough to read in one sitting?

Start with [the greeting command](https://github.com/anomalyco/blood/blob/dev/skills/blood/examples/cli/main.blood). The fields of `Greet` describe the arguments. The first test checks how the command parses names and a count. The second captures the output so you can see exactly what gets printed.

### How does the scoreboard handle a tie?

[The ranking function](https://github.com/anomalyco/blood/blob/dev/skills/blood/examples/top3.blood) sorts larger totals first. When two totals match, it compares names in ascending order. Try adding a test with two equal scores and the names in reverse order.

To try a smaller scoring rule first, [experiment with the bonus threshold](../../playground/) and [compile the function for a browser](../../webassembly/).

### How do I run the native checklist?

From the root of a Blood source checkout, run `blood run ui.checklist.main`. Check the [native UI prerequisites](https://github.com/anomalyco/blood/tree/dev/pkg/ui) for your system. In the source, follow `Toggle` from the switch to the `on` function, then find the condition that enables the button.

### Which example shows cancellation?

[EasyRacer](https://github.com/anomalyco/blood/tree/dev/examples/easyracer) runs several requests together. Scenario 4 gives one a timeout. Scenario 8 shows how to release a resource even when the other request wins. The example has its own build instructions and a local test server.

For the server side, [build a JSON endpoint](../../web-development/#serve-a-seat-count) with an in-memory client test.
