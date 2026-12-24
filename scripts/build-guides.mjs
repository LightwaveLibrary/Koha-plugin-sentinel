// Builds the owner's manual and the quick start guide from docs/guides/ into
// the plugin's guides/ folder. Each is one self-contained HTML file: font,
// styles and pictures are embedded, so it also works as a download.
//
//   node scripts/build-guides.mjs
//
// Marks used in the source files:
//   {{version}}                   the plugin version being built
//   {{levels}}                    the Strictness table, from ui/src/lib/profiles.js
//   {{img:name|alt text|caption}} a picture from docs/guides/images/
//   {{cmd:shell commands}}        a command box with a Copy button
//   @@                            the reader's instance name (@@@ is "@" and the name)
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROFILES } from "../ui/src/lib/profiles.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "docs/guides");
const plugin = path.join(root, "Koha/Plugin/Com/LightwaveLibrary/Sentinel");
const out = path.join(plugin, "guides");
const read = (...p) => readFileSync(path.join(...p), "utf8");
const base64 = (...p) => readFileSync(path.join(...p)).toString("base64");
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const attribute = (s) => escape(s).replace(/"/g, "&quot;");

const version = read(plugin + ".pm").match(/^our \$VERSION\s*=\s*'([^']+)'/m)?.[1];
if (!version) throw new Error("could not read the plugin version");

const LEVEL_ROWS = [
  ["Pass lasts (days)", (p) => p.ttl / 86400],
  ["Pages per pass", (p) => p.budget],
  ["Searches a minute", (p) => p.search],
  ["Record pages a minute", (p) => p.catalog],
  ["All pages a minute", (p) => p.everything],
  ["Missing pages before a block", (p) => p.notFound],
  ["Attack spike level (requests a second)", (p) => p.spike],
  ["Points for a check", (p) => p.challenge],
  ["Points for a block", (p) => p.deny],
  ["Puzzle difficulty", (p) => p.difficulty],
  ["Difficulty under attack", (p) => p.attack],
];
const levels = LEVEL_ROWS.map(([name, value]) => {
  const cells = PROFILES.map((p, i) => `<td${i === 2 ? ' class="rec"' : ""}>${value(p).toLocaleString("en-US")}</td>`);
  return `<tr><td>${name}</td>${cells.join("")}</tr>`;
}).join("\n");

// Width and height of a lossy WebP, so the page doesn't jump while loading.
function webpSize(file) {
  const b = readFileSync(file);
  if (b.toString("latin1", 12, 16) !== "VP8 ") throw new Error(`${file}: save it as a plain lossy WebP`);
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
function picture(name, alt, caption) {
  const file = path.join(src, "images", name + ".webp");
  const [width, height] = webpSize(file);
  return `<figure><img width="${width}" height="${height}" alt="${attribute(alt)}" src="data:image/webp;base64,${base64(file)}"><figcaption>${escape(caption)}</figcaption></figure>`;
}

const INSTANCE = '<span class="inst">INSTANCE</span>';
const fill = (text) => text
  .replaceAll("{{version}}", version)
  .replace("{{levels}}", () => levels)
  .replace(/\{\{cmd:(.*?)\}\}(?=\n|<)/gs, (_, cmd) => `<div class="cmd"><button type="button">Copy</button><pre>${escape(cmd)}</pre></div>`)
  .replace(/\{\{img:([^|]*)\|([^|]*)\|(.*?)\}\}/g, (_, name, alt, caption) => picture(name, alt, caption))
  .replaceAll("@@@", () => "@" + INSTANCE)
  .replaceAll("@@", () => INSTANCE);

const css = `/* Atkinson Hyperlegible Next: SIL Open Font License 1.1, https://openfontlicense.org */
@font-face{font-family:'Atkinson Hyperlegible Next';font-weight:200 800;src:url(data:font/woff2;base64,${base64(src, "atkinson-hyperlegible-next.woff2")}) format('woff2')}
${read(src, "style.css")}`;
const mascot = read(root, "art/sentinel-mascot.svg").replace("viewBox", 'width="340" viewBox');
// Sentinel.pm fills in value="" with the instance name when the guide is
// opened from the plugin.
const instanceBar = `<div class="instbar"><div><label for="inst">Your Koha instance name</label><input id="inst" value="" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="library"><span id="instmsg" aria-live="polite">Run koha-list on the server if you don't know it.</span></div></div>`;

function page({ title, sub, meta, description, style, body }) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${description}"><style>${css}${read(src, style)}</style></head><body><header class="cover"><div><div><h1>${title.replace("Koha Sentinel ", "Koha Sentinel<br>")}</h1><p class="sub">${sub}</p><p class="meta">${meta}</p></div>${mascot}</div></header>${instanceBar}${body}<footer><div>Koha Sentinel ${version}. Screenshots show sample traffic. Koha Sentinel is free software under GPL-3.0-or-later.</div></footer><script>${read(src, "guide.js")}</script></body></html>
`;
}

const manual = fill(read(src, "manual.html"));
const contents = [...manual.matchAll(/<section id="(\w+)"><h2>(.*?)<\/h2>/g)].map(([, id, name]) => `<li><a href="#${id}">${name}</a></li>`).join("");
const guides = {
  "koha-sentinel-owners-manual.html": page({
    title: "Koha Sentinel owner's manual",
    sub: "Everything needed to install, run and look after crawler protection for a Koha catalog.",
    meta: `For version ${version}. In a hurry? Use the <a href="koha-sentinel-quick-start.html">quick start guide</a>.`,
    description: `How to install, use and maintain Koha Sentinel ${version}.`,
    style: "manual.css",
    body: `<div class="wrap book"><nav class="side" aria-label="Contents"><p>Contents</p><ol>${contents}</ol></nav><main>${manual}</main></div>`,
  }),
  "koha-sentinel-quick-start.html": page({
    title: "Koha Sentinel quick start",
    sub: "From upload to a protected catalog in four steps: a few minutes of setup, then a day of watching.",
    meta: `For version ${version}. Full details are in the <a href="koha-sentinel-owners-manual.html">owner's manual</a>.`,
    description: `Install Koha Sentinel ${version} in four steps.`,
    style: "quick.css",
    body: fill(read(src, "quick.html")),
  }),
};

// A half-filled page or a dead link must stop the build, not ship.
for (const [name, html] of Object.entries(guides)) {
  const left = html.match(/\{\{.{0,40}|@@/);
  if (left) throw new Error(`${name}: unfilled mark ${left[0]}`);
  const ids = new Set([...html.matchAll(/ id="([\w-]+)"/g)].map((m) => m[1]));
  const dead = [...html.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]).filter((id) => !ids.has(id));
  if (dead.length) throw new Error(`${name}: links to missing sections: ${dead.join(", ")}`);
}
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const [name, html] of Object.entries(guides)) {
  writeFileSync(path.join(out, name), html);
  console.log(`built ${name} (${Math.round(html.length / 1024)} KB)`);
}
