import { entries } from "tar";
import { lineCount } from "../src/stats.ts";

async function github(path: string, token: string) {
  const response = await fetch(`https://api.github.com/repos/${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
  const result = await response.json();
  if (result.truncated) throw new Error("Incomplete file tree");
  return result;
}

// Read just the Blood files when a huge archive contains mostly unrelated assets.
async function measureTree(key: string, commit: string, token: string) {
  const tree = await github(`${key}/git/trees/${commit}?recursive=1`, token);
  let files = 0, lines = 0;
  for (const item of tree.tree) {
    if (item.type !== "blob" || item.mode === "120000" || !item.path.endsWith(".blood")) continue;
    const path = item.path.split("/").map(encodeURIComponent).join("/");
    const response = await fetch(`https://raw.githubusercontent.com/${key}/${commit}/${path}`, { signal: AbortSignal.timeout(20000) });
    if (!response.ok || !response.body) throw new Error(`Source returned ${response.status}`);
    files++;
    lines += await lineCount(response.body);
  }
  return { commit, files, lines };
}

// Stream a pinned public archive without extracting or running third-party code.
export async function measure(key: string, commit: string, sizeKiB: number, token: string) {
  if (!/^(?:[\da-f]{40}|[\da-f]{64})$/.test(commit)) throw new Error("Invalid revision");
  if (sizeKiB > 500000) return measureTree(key, commit, token);
  const response = await fetch(`https://codeload.github.com/${key}/tar.gz/${commit}`, {
    signal: AbortSignal.timeout(180000),
  });
  if (!response.ok || !response.body) throw new Error(`Archive returned ${response.status}`);
  let files = 0, lines = 0;
  for await (const item of entries(response.body, { strict: true })) {
    if (item.type !== "File" || !item.path.endsWith(".blood")) continue;
    files++;
    lines += await lineCount(item.body);
  }
  return { commit, files, lines };
}
