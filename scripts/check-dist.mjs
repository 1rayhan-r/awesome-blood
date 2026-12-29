// Run after astro build. Only inspect the files in dist, never request remote URLs.
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { parse, walkSync } from "ultrahtml";

const root = process.argv[2] || "dist";
const read = file => readFileSync(join(root, file), "utf8");
const files = new Set(readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => relative(root, join(entry.parentPath, entry.name)).replaceAll("\\", "/")));
const issues = new Set();
const report = (page, message) => issues.add(page + " — " + message);
const decode = value => value.replaceAll("&amp;", "&");
const locations = [...read("sitemap.xml").matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m => decode(m[1]));
if (!locations.length) throw Error("No URLs in sitemap.xml");

// Use the built homepage so a deployment under /project/ also works offline.
const homepage = parse(read("index.html"));
let base;
walkSync(homepage, node => {
  if (node.name === "link" && node.attributes.rel === "canonical") base = new URL(node.attributes.href);
});
if (!base || !base.href.endsWith("/")) throw Error("Missing or invalid homepage canonical");
const expected = process.env.SITE_URL;
if (expected && new URL(expected.replace(/\/?$/, "/")).href !== base.href) report("index.html", "Canonical does not match SITE_URL");

const pages = new Map();
const titles = new Map();
const anchors = new Map();
const fragments = [];
const links = new Map();
function target(url) {
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  let path;
  try { path = decodeURIComponent(url.pathname.slice(base.pathname.length)); }
  catch { return; }
  return url.pathname.endsWith("/") ? path + "index.html" : path;
}

for (const location of locations) {
  const url = URL.parse(location);
  const file = url && target(url);
  if (!file || !file.endsWith(".html") || url.search || url.hash) {
    report("sitemap.xml", "Invalid page " + location);
    continue;
  }
  if (pages.has(file)) report(file, "Duplicate sitemap destination");
  if (!files.has(file)) report(file, "Missing sitemap page");
  pages.set(file, url);
}

function checkLink(file, value, navigable = false) {
  if (!value?.trim()) return report(file, "Empty link");
  const url = URL.parse(decode(value), new URL(file, base));
  if (!url) return report(file, "Invalid URL " + value);
  if (url.origin !== base.origin) return;
  const dest = target(url);
  if (!dest || !files.has(dest)) return report(file, "Missing local destination " + value);
  if (navigable) links.get(file).add(dest);
  if (url.hash && dest.endsWith(".html")) {
    try { fragments.push([file, dest, decodeURIComponent(url.hash.slice(1))]); }
    catch { report(file, "Invalid fragment " + value); }
  }
}

function checkCSS(file, css) {
  for (const match of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi)) {
    const value = match[1] ?? match[2] ?? match[3].trim();
    if (!value.startsWith("#") && !value.startsWith("data:")) checkLink(file, value);
  }
}

for (const file of files) {
  if (file.endsWith(".css")) checkCSS(file, read(file));
  if (!file.endsWith(".html")) continue;
  const page = pages.get(file);
  const ids = new Set();
  anchors.set(file, ids);
  links.set(file, new Set());
  const metadata = new Map();
  function record(key, value) {
    if (metadata.has(key)) report(file, "Duplicate " + key);
    metadata.set(key, value?.trim());
  }
  let json = false;
  let headings = 0;
  // ultrahtml treats a literal > inside a quoted meta value as the end of the tag.
  const html = read(file).replace(/<meta\b(?:[^">]|"[^"]*")*>/gi,
    tag => tag.slice(0, -1).replaceAll(">", "&gt;") + ">");
  walkSync(parse(html), node => {
    const { name, attributes: attr } = node;
    if (!attr) return;
    if (name === "h1") headings++;
    if (attr.id) {
      if (ids.has(attr.id)) report(file, "Duplicate id #" + attr.id);
      ids.add(attr.id);
    }
    const text = () => node.children.map(child => child.value).join("");
    if (name === "title" && node.parent.name === "head") record("title", text());
    if (name === "meta" && ["description", "robots"].includes(attr.name)) record(attr.name, attr.content);
    if (name === "meta" && attr.property === "og:image") record("og:image", attr.content);
    if (name === "link" && attr.rel === "canonical") record("canonical", attr.href);
    if (name === "script" && attr.type === "application/ld+json") {
      json = true;
      try { JSON.parse(text()); }
      catch { report(file, "Invalid JSON-LD"); }
    }
    if (name === "style") checkCSS(file, text());
    if (attr.href !== undefined) checkLink(file, attr.href, name === "a");
    for (const key of ["src", "poster", "action", "data-index", "data-json", "data-url", "data-module"]) {
      if (attr[key] !== undefined) checkLink(file, attr[key]);
    }
  });
  const noindex = /\bnoindex\b/i.test(metadata.get("robots") || "");
  if (!page) {
    if (!noindex) report(file, "Indexable page missing from sitemap");
    continue;
  }
  if (noindex) report(file, "Sitemap page marked noindex");
  if (headings !== 1) report(file, "Expected one h1, got " + headings);
  const title = metadata.get("title");
  if (titles.has(title)) report(file, "Shares a title with " + titles.get(title));
  titles.set(title, file);
  if (!json) report(file, "Missing JSON-LD");
  for (const key of ["title", "description", "og:image"]) {
    if (!metadata.get(key)) report(file, "Missing " + key);
  }
  if (metadata.get("canonical") !== page.href) report(file, "Canonical does not match sitemap");
  const image = metadata.get("og:image");
  if (image) {
    const url = URL.parse(image, page);
    if (!url || url.origin !== base.origin) report(file, "Expected a local OG image");
    else checkLink(file, image);
  }
}

for (const [file, dest, id] of fragments) {
  if (!anchors.get(dest)?.has(id)) report(file, "Missing fragment " + dest + "#" + id);
}

// Only real anchor links count. Canonicals, shared assets and cycles of
// otherwise disconnected pages cannot make a page reachable from home.
const reachable = new Set(["index.html"]);
for (const file of reachable) {
  for (const next of links.get(file) || []) reachable.add(next);
}
for (const file of pages.keys()) {
  if (!reachable.has(file)) report(file, "Not linked from the homepage or any reachable page");
}

console.info("Checked " + pages.size + " sitemap pages and " + fragments.length + " fragment links.");
if (issues.size) {
  console.error([...issues].slice(0, 15).join("\n"));
  console.error(issues.size + " release check failures.");
  process.exitCode = 1;
}
