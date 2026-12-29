---
title: "Blood editor support | VS Code, Neovim, Zed and JetBrains"
description: "Find editor integrations and language tools. Connect the Blood language server, pin a compiler version or share a Nix environment."
heading: Blood editors and tooling
topic: Blood development tools
---

### What does `blood lsp` do?

It starts Blood’s language server. An editor launches it and uses the connection to show diagnostics, describe a symbol on hover and jump to a definition. Run `blood --version` in the editor’s terminal to check that it can find the compiler.

### How do I set up VS Code or Neovim?

The [official setup guide](https://github.com/anomalyco/blood/tree/dev/editors) includes the TextMate extension for VS Code and instructions for the Neovim parser and language server. For diagnostics in VS Code, [Blood for VS Code](https://github.com/sankalpmukim/blood-vscode) connects the editor to the compiler on your machine.

Follow the [VS Code walkthrough](../../vscode/) to check navigation and fix a missing server. If you also use OpenCode or Claude Code, [give the agent a test it can run](../../ai-agents/).

### Can I run individual tests in IntelliJ IDEA?

Yes. The [Blood Language plugin](https://github.com/jonnyzzz/ij-blood) adds run icons beside tests and `main`. Use the test results panel to jump to a failed assertion or rerun a test.

### How do I keep my editor and CI on the same version?

Set the project version with `blood toolchain use` followed by the version number and commit the changed manifest. [setup-blood](https://github.com/acifani/setup-blood) can read that version in GitHub Actions. Run `blood pkg fetch` before `blood test` when the project has a lockfile.
