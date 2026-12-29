---
heading: Frequently asked questions
---

### What is Blood?

[Blood](https://blood-lang.org) is an open-source programming language from Anomaly. It compiles to native code and WebAssembly. Functions can declare the services they use and the errors they can return. For example, a test can run the same file-reading function as the real program and supply a file system that lives in memory.

### How do I start with Blood?

Follow the [installation instructions](https://github.com/anomalyco/blood#get-started) for your system. Then create a small project and run it.

```sh
blood new hello
cd hello
blood test
blood run
```

Open `main.blood`. Change the greeting in `greet`, run `blood test` again and read the failure. Update the expected text in the test to match your new greeting. The [Hello world example](./cheatsheet/#hello-world) shows how to write directly to the terminal.

### Can I try Blood in a browser?

Yes. Try the [Blood playground](./playground/) to run and edit programs locally. [The Blood Book](https://kamellperry.github.io/blood-tour/) lets you edit a program and run it in the page. [Bloodletter](https://bloodletter.vibes.dev) gives you exercises with compiler feedback.

### Does Blood use a garbage collector?

No. The compiler tracks which value owns a resource and when code borrows it. Follow the [ownership walkthrough](./ownership/) or try the [interactive borrowing example](https://blood-lang.org/#borrowing). The [ownership rules](https://github.com/anomalyco/blood/blob/dev/docs/features/ownership-spec.md) show which programs the checker accepts and rejects.

### What do `needs` and `fails` mean?

`needs` lists the services a function calls, such as a clock or file system. `fails` lists the errors a caller may have to handle. A `provide` block chooses the implementation of a service. Try switching the file system in the [effects demo](https://blood-lang.org/#effects) to see a write fail.

### Is Blood ready for production?

Blood is in pre-alpha. Releases can break existing code, and the ownership checker still has known gaps. The maintainers [warn against using its cryptography and TLS in production](https://github.com/anomalyco/blood/blob/dev/.github/SECURITY.md). Check a project’s compiler version before trying an example.

### What can I build with Blood?

Start with a [small command-line program](./written-in-blood/code-examples/) or explore the [UI libraries](./written-in-blood/libraries/#ui-and-graphics). For larger examples, browse [apps and projects](./written-in-blood/apps-projects/) or switch between Blood and Go while [Vita](./written-in-blood/acifani/vita/) runs a Game of Life simulation.
