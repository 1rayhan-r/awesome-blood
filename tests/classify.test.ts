import assert from "node:assert/strict";
import test from "node:test";
import { classify } from "../src/classify.ts";

const item = {
  label: "Repository index",
  name: "test-project",
  href: "/written-in-blood/author/test-project/",
  description: "",
  tags: [] as string[],
};

test("Blood Native is a framework for mobile and desktop interfaces", () => {
  const result = classify({
    ...item, name: "Blood Native", repo: "erkamyaman/blood-native", tags: ["programming-language", "cli", "mobile"],
    label: "Libraries", group: "UI and graphics",
    description: "Write iOS and Android screens in Blood and run them through Expo.",
  });
  assert.equal(result.type, "Framework");
  assert.ok(result.topics.includes("mobile-development"));
  assert.ok(result.topics.includes("desktop-gui"));
  assert.ok(!result.topics.includes("cli-terminals"));
  assert.deepEqual(result.platforms, ["iOS", "Android"]);
  assert.deepEqual(result.targets, ["Native"]);
});

test("audio tools are discoverable across the README and supplemental index", () => {
  const resources = [
    { label: "Apps & projects", group: "Desktop utilities", name: "Trauma", description: "Record and transcribe meetings on Linux." },
    { label: "Apps & projects", group: "Desktop and terminal apps", name: "Vein Transcriber", tags: ["macos"] },
    { repo: "tedin7/chiaro", name: "chiaro", description: "Voice note transcriber for Android." },
    { label: "Libraries", group: "Audio", name: "blood-stt" },
  ];
  for (const resource of resources) {
    const result = classify({ ...item, ...resource });
    assert.ok(result.topics.includes("audio-video"), resource.name);
    assert.equal(result.type, resource.label === "Libraries" ? "Library" : "App");
  }
});

test("MCP libraries stay distinct from tools which use MCP", () => {
  for (const resource of [
    { name: "blood-mcp", label: "Libraries", group: "Web and APIs" },
    { name: "blood-mcp-sdk", description: "Model Context Protocol server SDK for Blood." },
  ]) {
    const result = classify({ ...item, ...resource });
    assert.equal(result.type, "Library");
    assert.ok(result.topics.includes("agents-mcp"));
    assert.ok(result.topics.includes("apis-networking"));
  }
  assert.equal(classify({ ...item, label: "Developer tools", tags: ["mcp"] }).type, "Tool");
});

test("promoted sections work both as labels and as subgroups", () => {
  for (const [label, group] of [
    ["Editors and tooling", "Developer tools"],
    ["Apps & projects", "Interpreters and compilers"],
    ["Apps & projects", "Graphics and games"],
  ]) {
    assert.deepEqual(classify({ ...item, label, group }), classify({ ...item, label: group }));
  }
});

test("platforms and compilation targets are independent", () => {
  const result = classify({ ...item, description: "Draw windows in a Linux desktop app.", tags: ["wasm32"] });
  assert.deepEqual(result.platforms, ["Linux"]);
  assert.deepEqual(result.targets, ["WebAssembly"]);
  const browser = classify({ ...item, description: "Play a game in a browser." });
  assert.deepEqual(browser.platforms, ["Web"]);
  assert.deepEqual(browser.targets, []);
});

test("opaque repo names, owners and generated fallback descriptions supply no evidence", () => {
  const resource = {
    ...item, repo: "android/vein", name: "vein",
    description: "Explore android’s vein repository, Blood source counts and GitHub activity.",
  };
  assert.deepEqual(classify(resource), { type: "Other", topics: [], platforms: [], targets: [] });
});
