import type { APIRoute } from "astro";
import type { Group } from "../list";
import { home, list, pages, projects, resourceCategories, url } from "../site";

const section = (title: string, group: Group) =>
  group.entries.length > 0
    ? [`## ${title}`, "", ...group.entries.map((entry) => `- [${entry.name}](${entry.url}): ${entry.description}`), ""]
    : [];

// The list in the llms.txt format, for AI assistants that read it. See https://llmstxt.org.
export const GET: APIRoute = async () => {
  const lines = [
    `# ${list.title}`,
    "",
    `> ${home.description}`,
    "",
    "## Pages",
    "",
    ...(await pages()).filter(page => !("key" in page)).map((page) => `- [${page.heading}](${url(page)}): ${page.description}`),
    "",
    "## Repository pages",
    "",
    ...projects.map(project => `- [${project.key}](${url(project)})`),
    "",
    ...resourceCategories.flatMap((category) => [
      ...section(category.title, category),
      ...category.subcategories.flatMap((sub) => section(`${category.title}: ${sub.title}`, sub)),
    ]),
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
