import { defineConfig } from "astro/config";

// Pages supplies the full URL, including the repository path for project sites.
const target = new URL(process.env.SITE_URL || "https://awesome-blood.com/");

export default defineConfig({
  site: target.origin,
  base: target.pathname,
  markdown: { syntaxHighlight: false },
});
