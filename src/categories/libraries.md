---
title: "Blood libraries | Web, data, graphics and language bindings"
description: "Explore {count} Blood libraries and bindings for terminal apps, HTTP services, databases, graphics, mobile apps and calls between Blood, C and Python."
heading: Blood libraries
topic: Blood packages
---

### How do I add a first-party package?

Use the name after `pkg/` in this list. For example, from a new project you can add the CSV reader and check which revision the compiler selected.

```sh
blood pkg search csv
blood pkg add csv
blood pkg info csv
```

Check the changes in `package.blood` and `package.lock`. Some packages require permissions. Review the proposed grants in the terminal and follow the [package guide](https://github.com/anomalyco/blood/blob/dev/docs/guide/packages.md).

For complete manifests, compare the grants for [an HTTP endpoint](../../web-development/#create-the-api-package) and [an in-memory SQLite database](../../databases/#set-up-sqlite).

### How do I find community packages?

[Blood Bank](https://bloodbank.console.so) shows the compiler version, the install command and the result of a type check. Read the project’s own setup instructions as well. A library may need native dependencies, a specific compiler release or a subdirectory within its repository.

### Which package should I use for a user interface?

Start with [pkg/ui](https://github.com/anomalyco/blood/tree/dev/pkg/ui) for desktop windows, [Batatui](https://github.com/orhun/batatui) for a terminal dashboard or [Blood Native](https://github.com/erkamyaman/blood-native) for an Expo app. Follow the [mobile app tutorial](../../mobile-development/) to change a button and test its behavior. The [UI and graphics section](#ui-and-graphics) also has playable games and interactive charts.

### Can I use Blood from Python?

[PyBlood](https://github.com/kkollsga/pyblood) builds a Python wheel around a Blood library. For the other direction, [python.blood](https://github.com/R1shy/python.blood) embeds CPython so a Blood application can call Python. Both depend on native build tools.
