export type RepoStats = {
  stars: number;
  forks: number;
  license: string | null;
  description: string | null;
  topics: string[];
  branch: string;
  pushed: string;
  observed: string;
  archived?: boolean;
  source: { commit: string; files: number; lines: number } | null;
};

export type Snapshot = {
  listStars: number | null;
  repos: Record<string, RepoStats>;
};

// Count physical lines, including a final line without a trailing newline.
export async function lineCount(body: ReadableStream<Uint8Array>) {
  let lines = 0, last = 10;
  for await (const chunk of body) {
    for (const byte of chunk) if (byte === 10) lines++;
    if (chunk.length) last = chunk[chunk.length - 1];
  }
  return lines + Number(last !== 10);
}
