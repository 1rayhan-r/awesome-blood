export type Repository = {
  nameWithOwner: string;
  isPrivate: boolean;
  isArchived: boolean;
  isDisabled: boolean;
  isFork: boolean;
  stargazerCount: number;
  forkCount: number;
  description: string | null;
  diskUsage: number;
  pushedAt: string;
  licenseInfo: { spdxId: string } | null;
  repositoryTopics: { nodes: { topic: { name: string } }[] };
  defaultBranchRef: { name: string; target: { oid: string } } | null;
};

// A Pages build has a limited API budget. Fetch the metadata and the revision
// for an entire batch in one request, including renamed repositories.
export async function repositories(keys: string[], token: string) {
  const fields = keys.map((key, index) => {
    if (!/^[\w-]+\/[\w.-]+$/.test(key)) throw Error(`Invalid repository name: ${key}`);
    const [owner, name] = key.split("/");
    return `r${index}: repository(owner:"${owner}", name:"${name}") { ...metadata }`;
  });
  const query = `query { ${fields.join("\n")} }
    fragment metadata on Repository {
      nameWithOwner isPrivate isArchived isDisabled isFork stargazerCount forkCount
      description diskUsage pushedAt licenseInfo { spdxId }
      repositoryTopics(first: 15) { nodes { topic { name } } }
      defaultBranchRef { name target { oid } }
    }`;
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok) throw Error(`GitHub returned ${response.status}`);
  const result = await response.json();
  if (!result.data) throw Error(result.errors?.[0]?.type ?? "Missing GitHub data");
  return keys.map((key, i) => {
    const repo: Repository | null = result.data["r" + i];
    return { key, repo: repo?.isPrivate ? null : repo };
  });
}

export function metadata(repo: Repository, observed: string) {
  const license = repo.licenseInfo?.spdxId;
  return {
    stars: repo.stargazerCount, forks: repo.forkCount,
    license: license && license !== "NOASSERTION" ? license : null,
    description: repo.description, topics: repo.repositoryTopics.nodes.map(n => n.topic.name),
    branch: repo.defaultBranchRef!.name, pushed: repo.pushedAt, observed,
    archived: repo.isArchived || undefined,
  };
}
