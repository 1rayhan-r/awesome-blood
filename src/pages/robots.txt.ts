import type { APIRoute } from "astro";
import { base } from "../site";

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error("set site in astro.config.mjs");
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL(`${base}sitemap.xml`, site).href}\n`, {
    headers: { "Content-Type": "text/plain" },
  });
};
