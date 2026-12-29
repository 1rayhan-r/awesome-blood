import { spawnSync } from "node:child_process";
import lint from "awesome-lint/index.js";
import config from "awesome-lint/config.js";
import github from "awesome-lint/rules/github.js";

// Actions also checks out detached pull requests, where git has no upstream branch.
const slug = process.env.GITHUB_REPOSITORY;
const repoURL = slug
  ? `https://github.com/${slug}`
  : spawnSync("git", ["remote", "get-url", "origin"], { encoding: "utf8" }).stdout?.trim();

if (repoURL) {
  await lint.report({ filename: "README.md", repoURL });
} else {
  console.info("No Git remote configured. Checking the list without GitHub metadata.");
  await lint.report({
    filename: "README.md",
    config: config.filter((rule) => !Array.isArray(rule) || rule[0] !== github),
  });
}
