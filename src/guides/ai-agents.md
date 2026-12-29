---
title: "Coding in Blood with AI Agents | OpenCode and Claude Code"
heading: "AI agents and Blood"
description: "Give OpenCode or Claude Code a Blood reference, a small failing case and a way to verify its edits using the compiler and test runner."
resources: ["Blood skill","Freehands Blood notebook","setup-blood"]
---

## Give the agent a reference

Blood changes quickly. Run `blood --version` from the project directory and check [which version the project requests](../written-in-blood/getting-started/#which-version-does-a-project-use). Give the agent the local `blood guide language` command and the [official Blood skill](https://github.com/anomalyco/blood/blob/dev/skills/blood/SKILL.md). The local reference is useful when the development branch has moved ahead of your compiler.

Put recurring project instructions in [OpenCode’s AGENTS.md](https://opencode.ai/docs/instructions/) or [Claude Code’s CLAUDE.md](https://code.claude.com/docs/en/memory). A short instruction for this exercise is enough.

> Work in the current package. Read the existing tests first. Keep the public function signature, use the installed compiler and leave dependencies and capability grants unchanged. Report the commands you ran and any failures.

## Give it one observable change

Create a scratch package with `blood new agent`. In `agent/main.blood` replace the starter with this program. The test covers zero, one and several replies.

```blood
namespace agent

fn label(count: u64) -> str {
    if count == 0 { return "No replies" }
    if count == 1 { return "1 reply" }
    "$count replies"
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let line = label(2)
    std.sys.Stdio.write_out("$line\n")?
}

test "reply labels" {
    assert label(0) == "No replies"
    assert label(1) == "1 reply"
    assert label(2) == "2 replies"
}
```

Run `blood test -k "reply labels"` inside the package. Now give the agent this request.

> Change the zero case to display “Start the conversation”. Keep the singular and plural labels. Update the zero assertion first and show the failing test before editing the function. Run the tests again and summarize the diff.

## Verify the result

```sh
blood test -k "reply labels"
blood test
blood check
blood lint
blood run
```

The program should still print `2 replies`. That output alone tells you nothing about zero. Read the changed assertion and check that all three cases are still present. The example and commands were checked with Blood 0.0.26.

If a generated edit uses an unfamiliar name, check `blood guide std` and the [compiler error index](../compiler-errors/) before adding a package. For edits involving files, ask for a test with an [in-memory file system](../cheatsheet/#files-and-test-doubles).

## Review before merging

Look at any changes to `package.blood`, `workspace.blood` and `package.lock`. A label change needs no new file, network or process access. For a larger change, check why each dependency and permission is needed. Use the same [compiler version in CI](../written-in-blood/editors-and-tooling/#how-do-i-keep-my-editor-and-ci-on-the-same-version) so the agent and the build see the same diagnostics.
