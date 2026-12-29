import { classify } from "./classify";
import { startingPoints, topicInfo } from "./discovery";
import { entriesOf, repositoryKey, type Entry } from "./list";
import { base, categories, data, entryHref, href, indexed, taskPages } from "./site";

export type Resource = {
  name: string; href: string; description: string; repo?: string; label: string; group?: string;
  type: string; topics: string[]; platforms: string[]; targets: string[];
  stars?: number; lines?: number; pushed?: string; license?: string | null; archived?: boolean;
};

function resource(entry: Entry, label: string, group?: string): Resource {
  const repo = repositoryKey(entry);
  const stats = repo ? data.repos[repo] : undefined;
  const item = { name: entry.name, href: entryHref(entry), description: entry.description, repo, label, group };
  return {
    ...item, ...classify({ ...item, tags: stats?.topics ?? [] }),
    stars: stats?.stars, lines: stats?.source?.lines, pushed: stats?.pushed,
    license: stats?.license, archived: stats?.archived,
  };
}

export const catalog: Resource[] = [
  ...categories.flatMap(category => entriesOf(category).map(entry => resource(
    entry, category.title, category.subcategories.find(g => g.entries.includes(entry))?.title,
  ))),
  ...taskPages.map(page => ({
    name: page.heading, href: href(page), description: page.description, label: "Guides by task",
    type: "Guide", topics: page.task.topics, platforms: [], targets: [],
  })),
  ...indexed.map(({entry}) => resource(entry, "Repository index")),
];

export const byRepository = new Map(catalog.filter(x => x.repo).map(x => [x.repo!, x]));
const local = new Map(catalog.filter(x => x.href.startsWith(base)).map(x => ["/" + x.href.slice(base.length), x]));
export const getPicks = (keys:string[]) => keys.flatMap(k => byRepository.get(k) ?? local.get(k) ?? []);
for (const [slug,info] of Object.entries(topicInfo)) {
  for (const item of getPicks(info.picks)) {
    if (!item.topics.includes(slug)) item.topics.push(slug);
  }
}

// A stable order keeps search results and the initial HTML consistent.
const featured = new Map(getPicks(startingPoints).map((item, index) => [item, index]));
const weight = (x:Resource) => featured.get(x) ?? (featured.size + Number(x.label === "Repository index"));
catalog.sort((a,b) => {
  return weight(a) - weight(b) || (b.stars ?? 0) - (a.stars ?? 0) || a.name.localeCompare(b.name, "en");
});
