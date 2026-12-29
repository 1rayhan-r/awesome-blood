import { Resvg } from "@resvg/resvg-js";
import mascot from "../public/drop.svg?raw";
import { home, type Page, url } from "./site";

// The same faces as the site, in TrueType format for resvg.
const options = { font: { loadSystemFonts: false, fontDirs: ["src/fonts"] } };
const escape = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const svg = (content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">${content}</svg>`;

function lines(text: string, width: number) {
  const result: string[] = [];
  for (const word of text.split(/\s+/)) {
    const last = result.at(-1);
    if (!last || last.length + word.length >= width) result.push(word);
    else result[result.length - 1] += " " + word;
  }
  return result;
}

export function cardResponse(page: Page): Response {
  const title = lines(page.heading.toUpperCase(), 21);
  const subtitle = lines(page.description, 46);
  const domain = new URL(url(home)).host;
  const heading = title.map((line, i) =>
    `<text font-family="Anton" font-size="100" y="${100 + i * 112}">${escape(line).replace(/\bBLOOD\b/g, '<tspan fill="#dc1f3a">BLOOD</tspan>')}</text>`
  ).join("");
  const box = new Resvg(svg(heading), options).getBBox()!;
  const scale = Math.min(1.05, 675 / box.width, 178 / box.height);
  const top = 315 - (box.height * scale + 36 + subtitle.length * 36) / 2;
  const description = subtitle.map((line, i) =>
    `<text x="66" y="${top + box.height * scale + 58 + i * 36}">${escape(line)}</text>`
  ).join("");
  const card = svg(`
    <rect width="1200" height="630" fill="#0a0a0a"/>
    <g fill="#f3f2ef" font-family="OpenMono Kinky" font-size="25">
      <text x="66" y="77">Awesome Blood</text>
      <g transform="translate(66 ${top - box.y * scale}) scale(${scale})">${heading}</g>
      <g fill="#c1bfbe">${description}</g>
      <g transform="translate(710 110) scale(1.02)">${mascot}</g>
      <path d="M66 523H1134" stroke="#302e2c" stroke-width="2"/>
      <text fill="#ff4258" x="66" y="581">${escape(domain)}</text>
    </g>`);
  const png = new Resvg(card, options).render().asPng();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
