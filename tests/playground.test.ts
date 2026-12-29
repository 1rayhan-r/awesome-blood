import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { examples } from "../src/playground/examples.ts";
import { execute } from "../src/playground/runtime.ts";

const compiler = new WebAssembly.Module(gunzipSync(readFileSync("public/playground/compiler.wasm.gz")));
const libraries = readdirSync("playground/std").filter(name => name.endsWith(".blood"))
  .map(name => readFileSync("playground/std/" + name, "utf8"));
const run = (source: string) => execute(compiler, [source, ...libraries].join("\0"));

test("the cheatsheet greeting and browser comparisons run as published", () => {
  const examples = [
    ["documents/cheatsheet", "+Hello, world!\n"],
    ["comparisons/blood-vs-javascript", "+1"],
    ["comparisons/blood-vs-typescript", "+Intro / Overture"],
  ];
  for (const [path, expected] of examples) {
    const markdown = readFileSync(`src/${path}.md`, "utf8");
    const program = markdown.match(/```blood\n([\s\S]+?)\n```/)?.[1];
    assert.ok(program, path);
    assert.equal(run(program), expected, path);
  }
});

test("shipped compiler runs the playground examples and reports the intentional error", () => {
  assert.equal(run(examples["Hello, Blood"]), "+Hello, Blood!");
  assert.equal(run(examples["Score bonus"]), "+Score 20\n");
  assert.equal(run(examples.Fibonacci), "+The tenth Fibonacci number is 55");
  assert.equal(run(examples["Vectors and ownership"]), "+9");
  assert.match(run(examples["Find the type error"]), /^!.*type_mismatch/);
});

test("edits run in fresh instances and return source diagnostics and signed values", () => {
  assert.equal(run(examples["Score bonus"].replace("points(5)", "points(4)")), "+Score 8\n");
  assert.match(run("namespace bad\npub fn main() {"), /^@\d+ .*unclosed_delimiter/);
  assert.equal(run("namespace check\npub fn main() -> i32 { -92 }"), "+-92");
  assert.equal(run('namespace greeting\npub fn main() -> str { "Hi!" }'), "+Hi!");
});
