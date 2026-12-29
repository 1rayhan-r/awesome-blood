import type { Resource } from "./catalog";
import type { Page } from "./site";

export const pageSize = 30;

export function repositoryPagePath(root: string, page: number) {
  return page === 1 ? root : `${root}page/${page}/`;
}

// The explorer itself is page one. Only the numbered routes need new metadata.
export function repositoryPages(explorer: Page, count: number): Page[] {
  return Array.from({ length: Math.ceil(count / pageSize) - 1 }, (_, index) => {
    const current = index + 2;
    const start = (current - 1) * pageSize;
    return {
      ...explorer,
      path: repositoryPagePath(explorer.path, current),
      title: `Blood repositories, page ${current} | Awesome Blood`,
      heading: `Repositories, page ${current}`,
      description: `Browse Blood repositories ${start + 1}–${Math.min(start + pageSize, count)} of ${count}, ranked by GitHub stars. Filter by topic, platform or license.`,
      sharedCard: true,
    };
  });
}

// Initial HTML and client-side filtering must order ties the same way.
const names = new Intl.Collator("en", { sensitivity: "base", numeric: true });

export function byName(a: Resource, b: Resource) {
  return names.compare(a.name, b.name) || names.compare(a.repo ?? "", b.repo ?? "");
}

export function byStars(a: Resource, b: Resource) {
  return (b.stars ?? -1) - (a.stars ?? -1) || byName(a, b);
}
