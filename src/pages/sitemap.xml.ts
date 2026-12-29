import type { APIRoute } from "astro";
import { explorer, pages, projects, url } from "../site";
import { repositoryPages } from "../repository-pages";
import { lastUpdated } from "../updated";

export const GET: APIRoute = async () => {
  const all = [...await pages(), ...repositoryPages(explorer, projects.length)];
  const urls = all.map(page => {
    // A snapshot edit can affect just one repository. It cannot date every project page.
    const updated = "key" in page ? "" : `<lastmod>${lastUpdated(...page.sources).toISOString()}</lastmod>`;
    return `  <url><loc>${url(page)}</loc>${updated}</url>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
};
