// The check page in a real browser: the part of a link after # survives it,
// and a form sent without a valid pass still arrives.
//   npm ci --prefix ui && CHROME=/path/to/chrome node tests/e2e/browser.mjs
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const puppeteer = createRequire(path.join(root, "ui/package.json"))("puppeteer-core");
const bin = process.env.SENTINEL_BIN || path.join(root, "target/debug/koha-sentinel");
const dir = mkdtempSync(path.join(tmpdir(), "ks-browser-"));
const port = 18000 + Math.floor(Math.random() * 2000);
const site = `http://127.0.0.1:${port}`;

const cfg = JSON.parse(execFileSync(bin, ["default-config", "--instance", "demo"]));
Object.assign(cfg.server, { listen: `127.0.0.1:${port}`, admin_listen: `unix:${dir}/admin.sock`, upstream: `unix:${dir}/plack.sock`, mode: "enforce" });
cfg.challenge.reject_automation = false;   // this browser is one
cfg.rules = cfg.rules.filter((r) => r.name !== "scripted-clients");
writeFileSync(`${dir}/sentinel.json`, JSON.stringify(cfg));
const procs = [
  spawn("python3", [path.join(here, "mock_koha.py"), `${dir}/plack.sock`]),
  spawn(bin, ["run", "--config", `${dir}/sentinel.json`]),
];
let failed = 0;
const check = (name, ok, detail = "") => { console.log(`  ${ok ? "ok   " : "FAIL "} ${name}${ok ? "" : "  " + detail}`); if (!ok) failed++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let browser;
try {
  for (let i = 0; i < 100 && !(existsSync(`${dir}/plack.sock`) && existsSync(`${dir}/admin.sock`)); i++) await wait(50);
  browser = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--disable-gpu"] });
  const fresh = async () => (await browser.createBrowserContext()).newPage();
  const body = (page) => page.evaluate(() => document.body?.innerText ?? "").catch(() => "");
  const until = async (page, test) => { for (let i = 0; i < 200; i++) { if (test(await body(page))) return true; await wait(50); } return false; };

  let page = await fresh();
  await page.goto(`${site}/cgi-bin/koha/opac-detail.pl?biblionumber=5#holdings`);
  check("the record opens after the check", await until(page, (t) => t.includes("/opac/opac-detail.pl?biblionumber=5")), await body(page));
  check("and #holdings is still in the address", page.url().endsWith("biblionumber=5#holdings"), page.url());

  page = await fresh();
  await page.goto(`${site}/cgi-bin/koha/opac-form.pl`);
  await page.type("[name=title]", 'Café "x" & <b>');
  await page.type("[name=note]", "one\ntwo");
  await page.click("button");
  const sent = await until(page, (t) => t.includes('"method": "POST"'));
  const got = sent ? new URLSearchParams(JSON.parse(await body(page)).body) : new URLSearchParams();
  check("a form sent without a pass arrives by itself after the check", sent, await body(page));
  check("with every field intact", got.get("title") === 'Café "x" & <b>' && got.get("note") === "one\r\ntwo" && got.get("submit") === "go", got.toString());

  page = await fresh();
  await page.goto(`${site}/cgi-bin/koha/opac-form.pl`);
  await page.$eval("form", (f) => { f.enctype = "multipart/form-data"; });
  await page.click("button");
  check("one that can't be carried over asks to be sent again", await until(page, (t) => t.includes("Please send your form again") && t.includes("Back to the form")), await body(page));
  await page.click("#ks button");
  check("the button goes back to the form", await page.waitForSelector("[name=title]", { timeout: 5000 }).then(() => true, () => false), page.url());
  await page.click("button");
  check("and this time it goes through", await until(page, (t) => t.includes('"method": "POST"')), await body(page));
} finally {
  await browser?.close();
  procs.forEach((p) => p.kill());
}
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
