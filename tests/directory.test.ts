import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { entriesOf, indexedKeys, parseList, repositoryKey } from "../src/list.ts";
import { lineCount, type Snapshot } from "../src/stats.ts";

test("the directory preserves README groups, names and GitHub anchors", () => {
  const list = parseList(readFileSync("README.md", "utf8"));
  const apps = list.categories.find(c => c.title === "Apps & projects")!;
  assert.equal(apps.slug, "apps-projects");
  assert.ok(apps.subcategories.length);
  assert.ok(entriesOf(apps).some(entry => repositoryKey(entry)));
  for (const section of list.categories) {
    assert.ok(entriesOf(section).length);
    assert.ok(readFileSync(`src/categories/${section.slug}.md`, "utf8"));
  }
});

test("only repository roots get a local project page", () => {
  const urls = [
    "https://github.com/Test/Some.Project-1/",
    "https://github.com/Test/Some.Project-1/issues",
    "https://github.com/Test/Some.Project-1/blob/dev/README.md",
    "https://github.com/Test/Some.Project-1#install",
    "https://github.com/Test/Some.Project-1?tab=readme",
    "https://awesome-blood.com/playground/",
    "https://blood-lang.org",
  ];
  const markdown = urls.map(url => `- [A](${url}) - Example.`).join("\n");
  const list = parseList("# Sample\n\n## Libraries\n\n" + markdown);
  const items = entriesOf(list.categories[0]);
  assert.equal(repositoryKey(items[0]), "Test/Some.Project-1");
  for (const item of items.slice(1)) assert.equal(repositoryKey(item), undefined);
});

test("the two lists cover each GitHub repository only once, regardless of case", () => {
  const list = parseList(readFileSync("README.md", "utf8"));
  const curated = list.categories.flatMap(entriesOf).map(repositoryKey).filter(k => k !== undefined);
  const index = indexedKeys(readFileSync("src/data/repositories.md", "utf8"));
  const seen = new Set<string>();
  for (const key of [...curated, ...index]) {
    assert.ok(!seen.has(key.toLowerCase()), `Duplicate repository: ${key}`);
    seen.add(key.toLowerCase());
  }
  const snapshot: Snapshot = JSON.parse(readFileSync("src/data/repositories.json", "utf8"));
  for (const key of index) {
    const source = snapshot.repos[key]?.source;
    assert.ok(source && source.files > 0, `Missing Blood source for ${key}`);
    assert.match(source.commit, /^(?:[\da-f]{40}|[\da-f]{64})$/, key);
    assert.ok(Number.isSafeInteger(source.lines) && source.lines >= 0, key);
  }
});

test("the supplemental index accepts matching GitHub names and links only", () => {
  const valid = "- [Author/Some.Project](https://github.com/Author/Some.Project)";
  assert.deepEqual(indexedKeys("# More\n\n" + valid), ["Author/Some.Project"]);
  for (const entry of [valid.replace("[Author/", "[Other/"), valid.replace("github.com", "example.org"),
    valid.replaceAll("Some.Project", ".."), valid.replace(")", "/issues)")]) {
    assert.throws(() => indexedKeys(entry), /Invalid repositories.md/);
  }
});

test("line counts include blank lines and a final line without a newline", async () => {
  const count = (...chunks: string[]) => lineCount(new ReadableStream({
    start(controller) {
      for (const str of chunks) controller.enqueue(new TextEncoder().encode(str));
      controller.close();
    },
  }));
  assert.equal(await count(), 0);
  assert.equal(await count("\n"), 1);
  assert.equal(await count("x\r", "\n\r\n", "π"), 3);
  assert.equal(await count("abc", "de\n", ""), 1);
});
