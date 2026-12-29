---
title: "Apps & projects | Desktop, mobile and web apps in Blood"
description: "Explore {count} Blood applications for desktop, mobile, the web and the command line, from media tools to operating systems."
heading: Apps & projects
topic: Blood apps and projects
---

### Where can I read a complete command-line tool?

Browse the compiler repository’s [apps directory](https://github.com/anomalyco/blood/tree/dev/apps). Try `bcsv` for operations on delimited data, `bgrep` for file search or `bjq` for JSON filters. Each app has a README with its build instructions.

### How can I filter nested JSON with grep?

[bgron](https://github.com/vzkn/bgron) prints one assignment per line, including the path to each value. A pipeline such as `bgron contacts.json | grep email | bgron --ungron` rebuilds a JSON object from the matching lines. The search matches both keys and values.

### What can I learn from a one-file model?

[microGPT-Blood](https://github.com/vixhal-baraiya/microgpt-blood) puts training and text generation in one source file. Start with the name samples, then follow how the program chooses a character. The tests compare the computed gradients with numerical estimates.
