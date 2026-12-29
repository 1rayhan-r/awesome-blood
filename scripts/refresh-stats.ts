import { readFileSync, writeFileSync } from "node:fs";
import { entriesOf, indexedKeys, parseList, repositoryKey } from "../src/list.ts";
import type { RepoStats, Snapshot } from "../src/stats.ts";
import { metadata, repositories, type Repository } from "./github.ts";
import { measure } from "./measure.ts";

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!token) {
  console.info("Using the saved GitHub snapshot. Set GITHUB_TOKEN to refresh it.");
  process.exit(0);
}
const file = "src/data/repositories.json";
const previous: Snapshot = JSON.parse(readFileSync(file, "utf8"));
const readme = parseList(readFileSync("README.md", "utf8"));
const listed = readme.categories.flatMap(entriesOf).map(repositoryKey).filter(key => key !== undefined);
const extra = indexedKeys(readFileSync("src/data/repositories.md", "utf8"));
const keys = [...new Set([...listed, ...extra])].sort();
const observed = new Date().toISOString();
const ownRepo = "awesome-blood/awesome-blood";
const snapshot: Snapshot = { listStars: previous.listStars, repos: {} };

// Query only names explicitly listed in the project.
const live = new Map<string, Repository>();
const requested = [ownRepo, ...keys];
for (let i = 0; i < requested.length; i += 50) {
  try {
    const batch = await repositories(requested.slice(i, i + 50), token);
    for (const { key, repo } of batch) {
      if (repo?.defaultBranchRef && !repo.isDisabled) live.set(key, repo);
    }
  } catch (error) {
    console.warn("GitHub metadata unavailable. Keeping saved observations.", (error as Error).message);
    break;
  }
}
snapshot.listStars = live.get(ownRepo)?.stargazerCount ?? snapshot.listStars;

async function collect(key: string): Promise<RepoStats | undefined> {
  const repo = live.get(key);
  const saved = previous.repos[key];
  if (!repo) return saved;
  const commit = repo.defaultBranchRef!.target.oid;
  let source = saved?.source ?? null;
  if (commit !== source?.commit) {
    try {
      source = await measure(repo.nameWithOwner, commit, repo.diskUsage, token!);
    } catch (error) {
      console.warn(`${key}: could not count source lines`, (error as Error).message);
    }
  }
  return { ...metadata(repo, observed), source };
}

const queue = keys.values();
const results = new Map<string, RepoStats>();
await Promise.all(Array.from({ length: 3 }, async () => {
  for (const key of queue) {
    const repo = await collect(key);
    if (repo) results.set(key, repo);
  }
}));
for (const key of keys) {
  const repo = results.get(key);
  if (repo) snapshot.repos[key] = repo;
}
writeFileSync(file, JSON.stringify(snapshot, null, 2) + "\n");
console.info(`Refreshed ${live.size - Number(live.has(ownRepo))} of ${keys.length} GitHub repositories.`);
