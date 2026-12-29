import { byRepository } from "./catalog";
import { projects, type Project } from "./site";

// Keep README recommendations in their section. The wider index uses topic
// and resource type, so a shared generic tag alone can't match two projects.
const groups = new Map<string, Project[]>();
function groupsFor(page: Project) {
  const item = byRepository.get(page.key)!;
  const keys = item.topics.map(topic => `${topic}/${item.type}`);
  if (page.category) keys.push(page.category.slug);
  return keys;
}

for (const project of projects) {
  for (const key of groupsFor(project)) {
    const group = groups.get(key) ?? [];
    group.push(project);
    groups.set(key, group);
  }
}

export function relatedProjects(page: Project) {
  const keys = page.category ? [page.category.slug] : groupsFor(page);
  const scores = new Map<Project, number>();
  const topics = byRepository.get(page.key)!.topics;
  for (const key of keys) {
    const group = groups.get(key)!;
    // Break ties by proximity to this entry so every page has its own neighbors.
    const start = group.indexOf(page);
    for (let i = 1; i < group.length; i++) {
      const other = group[(start + i) % group.length];
      if (scores.has(other) || other.key === page.key) continue;
      const item = byRepository.get(other.key)!;
      if (item.archived) continue;
      const shared = item.topics.filter(topic => topics.includes(topic)).length;
      const sameGroup = page.group && page.group === other.group;
      scores.set(other, (sameGroup ? 1 : 0) + shared / Math.max(1, item.topics.length + topics.length));
    }
  }
  return [...scores].sort((a,b) => b[1] - a[1]).slice(0,3).map(([other]) => other.entry);
}
