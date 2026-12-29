import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";

// Thousands of repository pages depend on the same pair of source files.
const dates = new Map<string, Date>();

export function lastUpdated(...files: [string, ...string[]]): Date {
  const key = files.join("\0");
  if (!dates.has(key)) dates.set(key, modified(files));
  return dates.get(key)!;
}

// The date of the last commit that changed one of the files, or their newest change on disk before the first commit.
function modified(files: string[]): Date {
  try {
    const date = execFileSync("git", ["log", "-1", "--format=%cI", "--", ...files], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (date) return new Date(date);
  } catch {
    // Not a git checkout, or no commits yet.
  }
  return new Date(Math.max(...files.map((file) => statSync(file).mtimeMs)));
}
