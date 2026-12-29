---
title: "Blood Language Support for VS Code | Setup and LSP"
heading: "Blood in VS Code"
description: "Set up Blood syntax highlighting and language server diagnostics in VS Code. Verify a project, navigate to a function and fix a missing compiler."
resources: ["Blood for VS Code","Official editor setup","Blood Language for IntelliJ","setup-blood"]
---

## Check the compiler first

Open a terminal in VS Code and run these commands from a folder where you can create a project.

```sh
blood --version
blood new editor
cd editor
blood check
blood test
blood run
```

With Blood 0.0.26 the starter prints `hello from editor`. Choose **File → Open Folder** and open the `editor` directory containing `package.blood`. If the terminal cannot find Blood, follow the [installation steps](../written-in-blood/official-resources/) before troubleshooting the extension.

## Choose an extension

The [official editor package](https://github.com/anomalyco/blood/tree/dev/editors) provides a TextMate grammar for syntax highlighting. To use the compiler for diagnostics, hover and navigation, the community [Blood for VS Code](https://github.com/sankalpmukim/blood-vscode) extension includes a client for `blood lsp`.

Download a VSIX from the [community extension releases](https://github.com/sankalpmukim/blood-vscode/releases). In the Command Palette, run **Extensions: Install from VSIX…**, choose the downloaded file and reload the window. Enable the language server only in a workspace you trust.

## Check that navigation works

Open `main.blood`. In the generated `main` function, put the cursor on the call to `greet` and press **F12**. The editor should jump to the function declaration.

Now change just that call to `greet_missing()`. Look for an error in the Problems panel, then undo the change. Running `blood check` in the integrated terminal gives you a second way to see the [compiler diagnostic](../compiler-errors/#unbound_name).

## Fix a missing server

- **Highlighting works but F12 does nothing.** Check the file’s language mode and run **Blood: Show Language Server Info** in the community extension. Confirm the executable and workspace.
- **The terminal finds Blood but the extension does not.** Find the executable with `command -v blood` on macOS or Linux, or `(Get-Command blood).Source` in PowerShell. Put the absolute path in the extension’s `blood.server.path` setting.
- **The compiler changed.** Run **Blood: Restart Language Server**. Compare the version with the one [pinned for the project](../written-in-blood/getting-started/#which-version-does-a-project-use).
- **Diagnostics appear twice.** Check for competing extensions and leave one language server client enabled.

The [editor tools directory](../written-in-blood/editors-and-tooling/) also covers Neovim, Zed and JetBrains IDEs.
