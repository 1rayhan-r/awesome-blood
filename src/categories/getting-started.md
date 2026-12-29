---
title: "Getting started with Blood | Awesome Blood guides"
description: "Explore {count} Awesome Blood guides. Try the playground, set up your editor and build your first web, mobile or game project."
heading: Getting started with Blood
topic: getting started with Blood
---

### Which systems can run the compiler?

The [official downloads](https://github.com/anomalyco/blood/releases) include macOS on Apple silicon, Linux on x86-64 and arm64, and an experimental build for Windows x86-64. Check the [official resources](../official-resources/) for installation instructions and release notes.

### How do I check that the installation works?

Run these commands in a folder where you can create a project.

```sh
blood --version
blood new hello
cd hello
blood check
blood test
blood run
```

The starter package has a greeting and a test. With Blood 0.0.26, the last command prints `hello from hello`. If you see [`no_project`](../../compiler-errors/#no_project), make sure you changed into the folder that contains `package.blood`. Once it runs, [set up VS Code](../../vscode/) or try [Hello world in the cheatsheet](../../cheatsheet/#hello-world).

### Which version does a project use?

Look for `toolchain` in `workspace.blood` or, for a standalone project, in `package.blood`. Run `blood --version` inside the project to see which compiler is active. Check the [changelog](https://blood-lang.org/changelog) before changing the version.

### Can I read the docs offline?

Yes. Run `blood guide list` for topics, `blood guide language` for syntax and `blood guide std` for common library functions. These guides ship with your compiler, so they also help when an example online targets a newer release.
