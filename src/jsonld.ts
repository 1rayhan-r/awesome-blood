import type { Entry } from "./list";
import { cardUrl, entryUrl, home, list, type Page, url } from "./site";

const website = { "@id": `${url(home)}#website` };

const blood = {
  "@type": "ComputerLanguage",
  name: "Blood",
  url: "https://blood-lang.org",
  sameAs: "https://github.com/anomalyco/blood",
};

export const websiteNode = {
  "@type": "WebSite",
  ...website,
  url: url(home),
  name: list.title,
  description: home.description,
  inLanguage: "en",
};

export const pageNode = (type: string, page: Page, updated?: Date) => ({
  "@type": type,
  "@id": `${url(page)}#page`,
  url: url(page),
  name: page.title,
  description: page.description,
  inLanguage: "en",
  isPartOf: website,
  dateModified: updated?.toISOString(),
  about: blood,
});

export const collectionNode = (page: Page, updated: Date, entries: Entry[]) => ({
  ...pageNode("CollectionPage", page, updated),
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: entries.length,
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      url: entryUrl(entry),
    })),
  },
});

export const articleNode = (page: Page, updated: Date) => ({
  ...pageNode("TechArticle", page, updated),
  headline: page.heading,
  image: cardUrl(page),
  author: { "@type": "Organization", name: list.title, url: url(home) },
});

export const breadcrumbNode = (page: Page, parents: Page[] = []) => ({
  "@type": "BreadcrumbList",
  itemListElement: [home, ...parents, page].map((p, index) => ({
    "@type": "ListItem", position: index + 1, name: p.heading, item: url(p),
  })),
});
