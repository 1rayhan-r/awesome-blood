import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { topics } from "../src/classify.ts";
import { startingPoints, topicInfo, typeLabels } from "../src/discovery.ts";
import { entriesOf, indexedKeys, parseList, repositoryKey } from "../src/list.ts";
import { tasks } from "../src/tasks.ts";
import { pageSize, repositoryPagePath, repositoryPages } from "../src/repository-pages.ts";

const markdown = (path: string) => readFileSync(path, "utf8");
const resources = parseList(markdown("README.md")).categories.flatMap(entriesOf);
const repositories = new Set([
  ...resources.map(repositoryKey).filter(key => key !== undefined),
  ...indexedKeys(markdown("src/data/repositories.md")),
]);
const guides = new Set(resources.filter(x => x.url.startsWith("https://awesome-blood.com/"))
  .map(x => new URL(x.url).pathname));

function checkSource(key:string) {
  assert.ok(repositories.has(key) || guides.has(key), "Missing project or guide: " + key);
}

test("repository pagination has one root and no missing or empty pages", () => {
  const root = "written-in-blood/repositories/";
  const explorer = { path: root, title: "Repositories", heading: "Repositories", description: "", sources: ["README.md"] as [string] };
  assert.equal(repositoryPagePath("/subpath/" + root, 1), "/subpath/" + root);
  assert.deepEqual(repositoryPages(explorer, pageSize), []);
  const pages = repositoryPages(explorer, pageSize * 2 + 1);
  assert.deepEqual(pages.map(page => page.path), [root + "page/2/", root + "page/3/"]);
  assert.notEqual(pages[0].title, pages[1].title);
});

test("all starting points and topic picks link to existing resources", () => {
  startingPoints.forEach(checkSource);
  assert.deepEqual(Object.keys(topicInfo).sort(), Object.keys(topics).sort());
  for (const {picks} of Object.values(topicInfo)) {
    assert.ok(picks.length);
    assert.equal(new Set(picks).size, picks.length);
    picks.forEach(checkSource);
  }
});

test("task collections have distinct paths, valid topics and real resources", () => {
  assert.equal(new Set(tasks.map(x=>x.slug)).size, tasks.length);
  for (const task of tasks) {
    assert.match(task.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    for (const topic of task.topics) assert.ok(Object.hasOwn(topics, topic), topic);
    const sources = task.sections.flatMap(section=>section.choices.map(c=>c.source));
    assert.ok(sources.length && new Set(sources).size === sources.length, task.slug);
    sources.forEach(checkSource);
  }
});

test("classification records only use listed repositories and supported filters", () => {
  const annotations: Record<string,{type?:string;topics?:string[];platforms?:string[];targets?:string[]}> =
    JSON.parse(markdown("src/data/classifications.json"));
  for (const [repo, item] of Object.entries(annotations)) {
    assert.ok(repositories.has(repo), repo);
    if (item.type) assert.ok(Object.hasOwn(typeLabels,item.type),repo);
    for (const t of item.topics ?? []) assert.ok(Object.hasOwn(topics,t),repo);
    for (const p of item.platforms ?? []) assert.ok(["iOS","Linux","macOS","Windows","Android","Web"].includes(p),repo);
    for (const t of item.targets ?? []) assert.ok(["Native","WebAssembly"].includes(t),repo);
  }
});
