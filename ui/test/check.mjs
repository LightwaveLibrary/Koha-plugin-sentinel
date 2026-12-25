// Drives the built interface in headless Chrome against the dev bridge and
// a real gatekeeper.  Run:  node ui/test/check.mjs [screenshot dir]
import puppeteer from "puppeteer-core";
const shots = process.argv[2];
const URL = "http://127.0.0.1:8088/";
let failed = 0;
const check = (name, cond, detail = "") => { console.log(`  ${cond ? "ok   " : "FAIL "} ${name}${cond ? "" : "  " + detail}`); if (!cond) failed++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.setViewport({ width: 1320, height: 900 });
const text = (sel) => page.$eval(sel, (e) => e.textContent.trim());
const tab = async (name) => { await page.evaluate((n) => [...document.querySelectorAll('[role="tab"]')].find((t) => t.textContent.trim() === n).click(), name); await wait(300); };
const clickButton = (label) => page.evaluate((l) => { const b = [...document.querySelectorAll("#koha-sentinel button")].find((x) => x.textContent.trim() === l); if (!b) return false; b.click(); return true; }, label);
const shot = async (name) => { if (shots) await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true }); };

console.log("Live");
await page.goto(URL + "?view=live", { waitUntil: "networkidle0" });
await wait(4500);
check("status pill says Protecting", (await text(".top .ks-badge")) === "Protecting");
check("stat tiles show numbers", Number((await text(".tile .v")).replace(/\D/g, "")) > 0);
check("chart has columns", (await page.$$eval("svg path", (p) => p.length)) > 3);
check("feed lists stopped requests", (await page.$$eval(".feed tbody tr", (r) => r.length)) > 5);
{
  const rows = await page.$$eval(".feed tbody tr", (r) => r.map((x) => [x.cells[3].firstChild.textContent, !!x.querySelector(".attack")]));
  check("SQL injection and XSS carry the red Attack tag, and nothing else does", rows.some((x) => x[1]) && rows.every(([why, tag]) => tag === ["sql-injection", "xss"].includes(why)), JSON.stringify(rows.slice(0, 5)));
  await shot("live-attacks");
}
await clickButton("Not found"); await wait(300);
check("Live has a Not found filter that shows only not-found pages", await page.$$eval(".feed tbody tr", (r) => r.length > 0 && r.every((x) => x.textContent.includes("Not found"))));
await clickButton("Everything"); await wait(300);
check("and Everything leaves them out", await page.$$eval(".feed tbody tr", (r) => r.every((x) => !x.textContent.includes("Not found"))));
await clickButton("Allowed"); await wait(300);
{
  const ip = await page.evaluate(() => { const r = [...document.querySelectorAll(".feed tbody tr")].find((x) => x.querySelector("button.danger")); return r?.querySelector(".ks-mono:not(td)")?.textContent ?? r?.cells[1].querySelector(".ks-mono").textContent; });
  check("allowed rows in the feed have an Always block button", !!ip, "no button");
  if (ip) {
    await page.evaluate((ip) => [...document.querySelectorAll(".feed tbody tr")].find((r) => r.cells[1].querySelector(".ks-mono").textContent === ip).querySelector("button.danger").click(), ip); await wait(1500);
    check(`Always block adds ${ip}/32 to Always blocked`, (await page.evaluate(() => document.querySelector(".feed + .ks-note.good, .ks-note.good")?.textContent ?? "")).includes(ip + "/32"), await page.evaluate(() => document.querySelector(".ks-note.good")?.textContent ?? "none"));
    check("the blocked row stays a moment, marked done", await page.evaluate((ip) => [...document.querySelectorAll(".feed tbody tr")].some((r) => r.cells[1].querySelector(".ks-mono").textContent === ip && r.classList.contains("leaving")), ip));
    await wait(4000);
    check("then its allowed rows leave the table", await page.evaluate((ip) => ![...document.querySelectorAll(".feed tbody tr")].some((r) => r.cells[1].querySelector(".ks-mono").textContent === ip && r.querySelector("td:nth-child(3)").textContent.includes("Allowed")), ip));
  }
}
await page.setViewport({ width: 820, height: 1180 }); await wait(300);
{
  const cut = await page.$$eval(".feed .acts", (cells) => { const box = document.querySelector(".feed").getBoundingClientRect(); return cells.filter((c) => [...c.querySelectorAll("button")].some((b) => b.getBoundingClientRect().right > box.right + 1 || b.offsetWidth > 180)).length; });
  check("on a tablet the feed's buttons are whole and no wider than they need", cut === 0, cut + " rows");
  const wide = await page.$$eval(".groups", (t) => t.filter((x) => x.getBoundingClientRect().right > x.closest(".ks-card").getBoundingClientRect().right).length).catch(String);
  check("and the crawler groups stay inside their card", wide === 0, String(wide));
  check("the Under-attack tile is not coloured like an Attack tag", await page.$eval(".tile.attack:not(.on)", (e) => getComputedStyle(e).backgroundColor === getComputedStyle(document.querySelectorAll(".tile")[1]).backgroundColor));
  await shot("live-tablet");
}
await page.setViewport({ width: 1320, height: 900 });
await clickButton("Stopped"); await wait(300);
check("top offenders listed", (await page.$$eval(".ks-grid2 .ks-card:first-child tbody tr", (r) => r.length)) > 2);
// Crawler-group members carry a tag instead of a Block button, so use the first row that has one.
const ip = await page.$$eval(".ks-grid2 .ks-card:first-child tbody tr", (rows) => rows.find((r) => r.querySelector("button.danger"))?.querySelector(".ks-mono")?.textContent);
await clickButton("Block 24 h"); await wait(1200);
check(`blocking ${ip} lists it under "Blocked addresses"`, (await text(".ks-grid2 .ks-card:nth-child(2)")).includes(ip));
await shot("live");
await clickButton("Unblock"); await wait(1200);
check("unblocking removes it", !(await text(".ks-grid2 .ks-card:nth-child(2)")).includes(ip + "\n") && !(await page.$$eval(".ks-grid2 .ks-card:nth-child(2) .ks-mono", (m, ip) => m.some((x) => x.textContent === ip), ip)));
await clickButton("Turn on now"); await wait(2500);
check("under-attack mode can be forced on", (await text(".tile.attack .v")) === "On");
await clickButton("Turn off"); await wait(2500);
check("and off again", (await text(".tile.attack .v")) === "Off");
await page.focus(".tile.attack .q"); await wait(100);
check("? bubble opens on keyboard focus", (await page.$$eval('[role="tooltip"]', (t) => t.length)) === 1);

{
  check("every feed row has View log detail", await page.$$eval(".feed tbody tr", (r) => r.length > 0 && r.every((x) => [...x.querySelectorAll("button")].some((b) => b.textContent.trim() === "View log detail"))));
  const ip = await page.$eval(".feed tbody tr", (r) => r.cells[1].querySelector(".ks-mono").textContent);
  await clickButton("View log detail"); await wait(1500);
  check(`it opens the logs for ${ip}`, await page.$$eval(".results tbody tr td:nth-child(2) .ks-mono", (c, ip) => c.length > 0 && c.every((x) => x.textContent.trim() === ip), ip));
  await shot("log-detail");
  await clickButton("← Live"); await wait(2500);
  await clickButton("Not found"); await wait(500);
  if (await clickButton("View log detail")) { await wait(1500); check("a not-found row opens its not-found entries", await page.$$eval(".results tbody tr", (r) => r.length > 0 && r.every((x) => x.textContent.includes("Not found")))); }
  await tab("Live"); await tab("Logs"); await wait(1200);
  check("the Logs tab itself starts unfiltered", (await page.$eval('.filters input[placeholder="198.51.100.0/24"]', (i) => i.value)) === "");
}

console.log("Staff activity");
await tab("Staff activity"); await wait(1500);
{
  const rows = await page.$$eval(".clients tbody tr", (r) => r.map((x) => [...x.cells].map((c) => c.textContent.trim())));
  const row = (ip) => rows.find((r) => r[0] === ip) ?? [];
  check("a program over the limit at the catalog address stands out", row("10.20.0.40")[2] === "Catalog address" && row("10.20.0.40")[6] === "Over the limit", JSON.stringify(row("10.20.0.40")));
  check("a busier one at the staff address has no limit", row("10.20.0.41")[2] === "Staff address" && row("10.20.0.41")[6] === "No limit", JSON.stringify(row("10.20.0.41")));
  check("it says how to fix that", (await text(".clients .ks-note.warn")).includes("Trusted applications"));
  check("readers' requests are counted apart", (await page.$$eval(".tiles .tile", (t) => t.map((x) => x.textContent)))[3].includes("Catalog requests"));
  check("background jobs are listed", (await text(".jobs")).includes("Marc import commit batch"));
  const all = await page.$$eval(".programs tbody tr", (r) => r.length);
  check("Koha's own programs are explained", all > 40 && (await text(".programs")).includes("Calculates fines on overdue items."));
  const dev = (b) => page.evaluate((u, x) => fetch(u, { method: "POST", body: x, headers: { "CSRF-TOKEN": "dev-token" } }), "/api/v1/contrib/sentinel/dev/staff", JSON.stringify(b));
  const refresh = async () => { await clickButton("Refresh"); await wait(1500); };
  const setting = (id) => text(`[data-setting="${id}"]`);
  const box = (k) => page.$eval(`[data-alert="${k}"] input`, (i) => [i.checked, i.disabled].join());
  check("Koha's own sign-in settings are shown with what they mean", /Optional.*9 of 42 accounts/s.test(await setting("two")) && /Off.*could then lock that account/s.test(await setting("lock")) && (await setting("version")).includes("25.05.17"), await text(".signin"));
  check("each links to the setting in Koha", (await page.$$eval(".signin a", (a) => a.map((x) => x.getAttribute("href").split("searchfield=")[1]).join())) === "TwoFactorAuthentication,FailedLoginAttempts,AuthFailureLog");
  check("staff alerts are off and say what they need first", (await box("burst")) === "false,true" && (await text(".staffalerts")).includes("First turn on e-mail alerts"));
  await dev({ mail: true }); await refresh();
  check("one that can't work can't be turned on", (await box("logins")) === "false,true" && (await box("addresses")) === "false,false" && (await text('[data-alert="logins"]')).includes("AuthFailureLog"));
  await dev({ log: true }); await refresh();
  await page.$eval('[data-alert="logins"] input', (i) => i.click()); await wait(500); await refresh();
  check("a switch is kept", (await box("logins")) === "true,false" && (await box("addresses")) === "false,false");
  await dev({ log: false }); await refresh();
  check("one that stopped working says so and can be turned off", (await box("logins")) === "true,false" && !!(await page.$('[data-alert="logins"] .ks-note.warn')));
  await shot("staff");
  await page.$eval(".programs .ks-switch input", (i) => i.click()); await wait(200);
  check("and can be narrowed to those seen", (await page.$$eval(".programs tbody tr", (r) => r.length)) === 8);
  await page.setViewport({ width: 390, height: 844 }); await wait(300);
  check("the tab fits a phone", await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await shot("staff-phone");
  await page.setViewport({ width: 1320, height: 900 });
  await dev({ mail: false, log: false });
}

console.log("Settings");
await tab("Settings");
check("rule switches reflect saved state (all on)", await page.$$eval(".switchrow:not(.dbswitch):not(.cabswitch):not(.apiswitch):not(.alertswitch) input", (i) => i.length >= 7 && i.every((x) => x.checked)));
check("public API protection starts off", await page.$eval(".apiswitch input", (i) => !i.checked));
check("the login limit shows 10 per five minutes", await page.$$eval(".field", (fs) => fs.some((f) => /^\s*Login attempts/.test(f.textContent) && f.querySelector("input[type=number]")?.value === "10")));
check("nothing to save at first", (await text(".savebar .msg")) === "All changes are saved.");
await page.$eval('.mode input[value="monitor"]', (e) => e.click()); await wait(200);
check("changing mode marks the page unsaved", (await text(".savebar .msg")).startsWith("You have changes"));
await shot("settings");
await clickButton("Save changes"); await wait(1500);
check("saving reports success", (await text(".savebar .msg")).startsWith("Saved."), await text(".savebar .msg"));
check("status pill follows: Watching only", (await text(".top .ks-badge")) === "Watching only");
check("in Watch only, Settings says what to look for before Protect", (await text("#koha-sentinel")).includes("Before you switch to Protect"));
await tab("Live"); await wait(2500);
check("and the stopped tile explains readers' first searches", (await text(".tile.stopped")).includes("first searches"));
await shot("watch-only");
await tab("Settings");
await page.$eval('.mode input[value="enforce"]', (e) => e.click()); await clickButton("Save changes"); await wait(1500);
check("back to Protecting", (await text(".top .ks-badge")) === "Protecting");
check("Cloudflare is detected by itself", /Cloudflare found/.test(await text(".cfsrc")), await text(".cfsrc"));
check("countries seen in traffic are shown as bubbles with flags", await page.$$eval(".picker h3 + .bubbles .bubble", (b) => b.length >= 3 && b.every((x) => x.querySelector(".flag").textContent.length > 0)));
const tapFirst = () => page.$eval(".picker .bubbles .bubble:nth-child(2)", (b) => { b.click(); return b.querySelector(".code").textContent; });
const firstCc = await tapFirst(); await wait(150);
check("one tap marks a country always checked", await page.$eval(".picker .bubbles .bubble:nth-child(2)", (b) => b.classList.contains("check")));
await tapFirst(); await wait(150);
check("a second tap blocks it", await page.$eval(".picker .bubbles .bubble:nth-child(2)", (b) => b.classList.contains("block")));
await tapFirst(); await wait(150);
check("a third tap sets it back", await page.$eval(".picker .bubbles .bubble:nth-child(2)", (b) => !b.className.match(/check|block/)));
check(`and nothing is left to save (${firstCc})`, !(await text(".savebar .msg")).startsWith("You have changes"), await text(".savebar .msg"));
await clickButton("Show all countries"); await wait(200);
await page.type('.picker input[type="search"]', "france"); await wait(200);
check("the full list can be searched by name", await page.$$eval(".picker .bubbles.all .bubble .code", (c) => c.length === 1 && c[0].textContent === "FR"));
await page.$eval(".picker .bubbles.all .bubble", (b) => b.click()); await clickButton("Save changes"); await wait(1500);
check("an always-checked country saves", (await text(".savebar .msg")).startsWith("Saved."), await text(".savebar .msg"));
check("and is listed under Also set", await page.$$eval(".picker .bubble.check .code", (c) => c.some((x) => x.textContent === "FR")));
await page.evaluate(() => [...document.querySelectorAll(".ks-switch")].find((l) => l.textContent.includes("without Cloudflare")).querySelector("input").click()); await wait(200);
await clickButton("Save changes"); await wait(1500);
await page.$eval(".dbline button", (b) => b.click()); await wait(1500);
check("the country database can be downloaded from the page", /Downloaded the 2026-12 tables/.test(await text("#koha-sentinel")));
await page.evaluate(() => [...document.querySelectorAll(".ks-switch")].find((l) => l.textContent.includes("pass a daily limit")).querySelector("input").click()); await wait(200);
await page.evaluate(() => { const i = [...document.querySelectorAll(".autoc input[type=number]")][0]; i.value = "50"; i.dispatchEvent(new Event("input", { bubbles: true })); }); await wait(200);
check("the automatic country block can be switched on with a limit", await page.$eval(".autoc input[type=number]", (i) => !i.disabled && i.value === "50"));
await shot("countries");
await clickButton("Discard changes"); await wait(300);
await clickButton("Check again"); await wait(1200);
check("the relay can be checked again from Settings", /relay|Sentinel keeps watching/.test(await page.evaluate(() => document.querySelector(".relayline + .ks-note")?.textContent ?? "")), await page.evaluate(() => document.querySelector(".relayline + .ks-note")?.textContent ?? "none"));
await page.evaluate(() => [...document.querySelectorAll(".setall button")].find((b) => b.textContent.trim() === "Block").click()); await wait(300);
check("every country can be blocked at once", (await page.$$eval(".picker .bubble.block", (b) => b.length)) > 200);
check("except the country most readers come from", !(await page.$$eval(".picker .bubble.block .code", (c) => c.some((x) => x.textContent === "US"))) && /leaves out US/.test(await text(".setall-note")), await text(".setall-note"));
for (let i = 0; i < 3; i++) await page.evaluate(() => [...document.querySelectorAll(".picker .bubble")].find((b) => !b.closest(".legend") && b.querySelector(".code")?.textContent === "US").click());
await wait(300);
check("and tapping it never reaches Block", !(await page.$$eval(".picker .bubble.block .code", (c) => c.some((x) => x.textContent === "US"))));
await clickButton("Save changes"); await wait(1500);
check("so the rest saves", !/Not saved/.test(await text(".savebar .msg")), await text(".savebar .msg"));
{
  const relays = await page.$('textarea[aria-label="Proxies and relays"]') ?? (await page.$$(".ks-card textarea"))[1];
  const before = await relays.evaluate((t) => t.value);
  await relays.evaluate((t) => { t.value += "\nmy relay"; t.dispatchEvent(new Event("input", { bubbles: true })); });
  await clickButton("Save changes"); await wait(500);
  check("a mistake is explained before anything is sent", /Not saved: "my relay" under .* is not an address or network/.test(await text(".savebar .msg")), await text(".savebar .msg"));
  await relays.evaluate((t, v) => { t.value = v; t.dispatchEvent(new Event("input", { bubbles: true })); }, before);
}
await page.evaluate(() => [...document.querySelectorAll(".setall button")].find((b) => b.textContent.trim() === "Clear all").click()); await wait(300);
await clickButton("Save changes"); await wait(1500);
check("and Clear all empties both lists", (await page.$$eval(".picker .bubble.block, .picker .bubble.check", (b) => b.filter((x) => !x.closest(".legend")).length)) === 0);

{
  const svc = (name) => page.evaluate((n) => { const r = [...document.querySelectorAll(".svc")].find((x) => x.querySelector(".name")?.textContent.trim() === n); return r ? { on: r.querySelector("input").checked, meta: r.querySelector(".meta").textContent.trim() } : null; }, name);
  const flip = (name) => page.evaluate((n) => [...document.querySelectorAll(".svc")].find((x) => x.querySelector(".name")?.textContent.trim() === n).querySelector("input").click(), name);
  check("Trusted applications lists the monitoring services", (await page.$$eval(".svc .name", (n) => n.map((x) => x.textContent.trim()))).join() === "UptimeRobot,Pingdom,StatusCake,Better Stack,Uptime Kuma,OCLC WorldCat (Digital Collection Gateway),Ex Libris Primo VE and Alma,Ex Libris Summon");
  check("UptimeRobot comes with its addresses", /Comes with 103 addresses/.test((await svc("UptimeRobot")).meta), (await svc("UptimeRobot")).meta);
  await flip("UptimeRobot"); await wait(200);
  check("switching it on uses them", (await svc("UptimeRobot")).on && /103 addresses \(built-in list\)/.test((await svc("UptimeRobot")).meta), JSON.stringify(await svc("UptimeRobot")));
  await flip("Pingdom"); await wait(600);
  check("Pingdom downloads its list when switched on", (await svc("Pingdom")).on && /2 addresses, updated 2026-12-21/.test((await svc("Pingdom")).meta), JSON.stringify(await svc("Pingdom")));
  await flip("StatusCake"); await wait(600);
  check("a failed download says why and stays off", !(await svc("StatusCake")).on && /Could not download statuscake/.test(await page.evaluate(() => [...document.querySelectorAll(".ks-note.error")].map((e) => e.textContent).join())));
  const { request } = await import("node:http");
  await new Promise((ok, no) => request({ socketPath: (process.env.SENTINEL_DEMO_DIR ?? "/tmp/ksd") + "/gate.sock", path: "/cgi-bin/koha/opac-search.pl?q=kuma", headers: { host: "opac", "user-agent": "Uptime-Kuma/2.2.1", "x-forwarded-for": "192.0.2.200" } }, (r) => { r.resume(); r.on("end", ok); }).on("error", no).end());
  await wait(1500);
  await flip("Uptime Kuma"); await wait(200);
  check("Uptime Kuma asks for its address", /Fill in the address Uptime Kuma/.test(await text('.own[data-id="uptimekuma"]')));
  await clickButton("Find it in the logs"); await wait(800);
  check("offers the one seen in the logs, without adding it", /\+ 192\.0\.2\.200/.test(await text('.own[data-id="uptimekuma"]')) && await page.$eval('.own[data-id="uptimekuma"] textarea', (t) => t.value) === "", await text('.own[data-id="uptimekuma"]'));
  await clickButton("+ 192.0.2.200"); await wait(200);
  check("and adds it on a click", await page.$eval('.own[data-id="uptimekuma"] textarea', (t) => t.value) === "192.0.2.200");
  await flip("Ex Libris Summon"); await wait(200);
  check("a harvester is switched on with the list that comes with the plugin", (await svc("Ex Libris Summon")).on && /8 addresses/.test((await svc("Ex Libris Summon")).meta), JSON.stringify(await svc("Ex Libris Summon")));
  check("Koha settings to check lists what is on", (await page.$$eval(".kc .item", (i) => i.map((x) => x.dataset.id))).join() === "relay,ilsdi,selfcheck,oai,reports,rest,rss");
  check("naming the relay Koha doesn't trust", /198\.51\.100\.9/.test(await text('.kc [data-id="relay"]')));
  check("and no text is missing", !/\bkc_|\{\w+\}/.test(await text(".kc")), await text(".kc"));
  await page.click('.kc [data-id="ilsdi"] button'); await wait(200);
  check("ILS-DI's addresses become a trusted application", /already trusted/.test(await text('.kc [data-id="ilsdi"]')) && await page.$eval('.own:not([data-id]) input[type="text"]', (i) => i.value) === "ILS-DI");
  await clickButton("Remove"); await wait(200);
  await clickButton("Add an application"); await wait(200);
  await page.type('.own:not([data-id]) input[type="text"]', "Discovery layer");
  await page.$eval(".own:not([data-id]) textarea", (t) => { t.value = "198.51.100.0/24"; t.dispatchEvent(new Event("input", { bubbles: true })); });
  await clickButton("Save changes"); await wait(1500);
  check("services and your own application save", !/Not saved/.test(await text(".savebar .msg")), await text(".savebar .msg"));
  const st = await page.evaluate(async () => (await (await fetch(location.origin + "/api/v1/contrib/sentinel/settings")).json()).settings.policy.apps);
  check("as named lists", st.map((a) => `${a.name}:${a.cidrs.length}`).join() === "UptimeRobot:103,Pingdom:2,Uptime Kuma:1,Ex Libris Summon:8,Discovery layer:1", JSON.stringify(st.map((a) => [a.name, a.cidrs.length])));
  await page.$eval(".own:not([data-id]) textarea", (t) => { t.value = "45.0.0.0/8"; t.dispatchEvent(new Event("input", { bubbles: true })); });
  await clickButton("Save changes"); await wait(500);
  check("a range that's too wide is explained before sending", /covers too many addresses/.test(await text(".savebar .msg")), await text(".savebar .msg"));
  await clickButton("Discard changes"); await wait(300);
  await shot("apps");
}

console.log("Advanced");
await tab("Advanced");
check("all rules listed", (await page.$$eval(".rule", (r) => r.length)) === 19);
await page.$eval(".rule:nth-child(3) .name", (e) => e.click()); await wait(200);
const input = await page.$('.rule.open input[placeholder="Any"]');
await input.click({ clickCount: 3 }); await input.type("(");
await clickButton("Save changes"); await wait(1500);
check("a broken pattern is refused with the reason", /Not saved: .*ai-crawlers/.test(await text(".savebar .msg")), await text(".savebar .msg"));
await shot("advanced");
await clickButton("Discard changes"); await wait(300);
check("discard restores the saved settings", (await text(".savebar .msg")) === "All changes are saved.");
{
  const fs = await import("node:fs");
  const file = "/tmp/ks-import-test.json";
  fs.writeFileSync(file, JSON.stringify({ format: "koha-sentinel-settings", version: 1, instance: "other", exported: new Date().toISOString(),
    sections: { places: { policy: { block_countries: ["AQ"], allow_regions: ["US:Alaska"] } }, networks: { policy: { deny_cidrs: ["198.51.100.250/32"] } } } }));
  check("the copy-settings card is on Advanced", await page.evaluate(() => [...document.querySelectorAll(".ks-card h2")].some((h) => h.textContent.includes("Copy settings to another instance"))));
  const picker = await page.$('.filebtn input[type=file]');
  await picker.uploadFile(file); await wait(400);
  check("an import file is read and its parts offered", /From other/.test(await page.$eval(".from", (e) => e.textContent)) && (await page.$$eval(".filebtn ~ .ks-check input", (i) => i.length)) === 2);
  await clickButton("Bring these in"); await wait(300);
  check("bringing it in leaves changes to save", /Brought in/.test(await page.evaluate(() => document.querySelector(".ks-note.good")?.textContent ?? "")) && (await text(".savebar .msg")) !== "All changes are saved.");
  await clickButton("Save changes"); await wait(1800);
  check("the imported lists save", (await text(".savebar .msg")) !== "" && !/Not saved/.test(await text(".savebar .msg")), await text(".savebar .msg"));
  // A whole export, rules included, as another instance's Download makes it.
  const full = "/tmp/ks-import-full.json";
  const cur = await page.evaluate(async () => (await (await fetch(location.origin + "/api/v1/contrib/sentinel/settings")).json()).settings);
  fs.writeFileSync(full, JSON.stringify({ format: "koha-sentinel-settings", version: 1, instance: "rusk", exported: new Date().toISOString(), sections: {
    rules: { rules: cur.rules, rate_limits: cur.rate_limits, policy: { strictness: cur.policy.strictness }, challenge: { difficulty: cur.challenge.difficulty }, adaptive: { enabled: cur.adaptive.enabled } },
    places: { policy: { block_countries: ["AQ", "BV"], check_regions: ["US:Texas"] } },
    networks: { policy: { allow_cidrs: [], deny_cidrs: ["198.51.100.251/32"] } } } }));
  await picker.uploadFile(full); await wait(400);
  await page.evaluate(() => [...document.querySelectorAll('input[name="ks-xf-add"]')][1].click()); await wait(100);
  await clickButton("Bring these in"); await wait(300);
  check("a whole export, rules included, is brought in", /Brought in/.test(await page.evaluate(() => document.querySelector(".ks-note.good")?.textContent ?? "")) && (await text(".savebar .msg")) !== "All changes are saved.", await page.evaluate(() => document.querySelector(".ks-note.error")?.textContent ?? "no note"));
  await clickButton("Save changes"); await wait(1800);
  check("and saves", !/Not saved/.test(await text(".savebar .msg")) && (await page.evaluate(async () => (await (await fetch(location.origin + "/api/v1/contrib/sentinel/settings")).json()).settings.policy.deny_cidrs)).includes("198.51.100.251/32"), await text(".savebar .msg"));
  const bad = "/tmp/ks-import-bad.json"; fs.writeFileSync(bad, '{"hello": 1}');
  const newer = "/tmp/ks-import-newer.json";
  fs.writeFileSync(newer, JSON.stringify({ format: "koha-sentinel-settings", version: 1, plugin_version: "9.9.9", instance: "other", sections: { places: { policy: { block_countries: ["AQ"] } } } }));
  await picker.uploadFile(newer); await wait(400);
  check("a file from a newer plugin is refused", /newer Koha Sentinel/.test(await page.evaluate(() => document.querySelector(".ks-note.error")?.textContent ?? "")) && !(await page.$(".from")));
  await picker.uploadFile(bad); await wait(400);
  check("a file that isn't an export is refused in plain words", /isn.t a Koha Sentinel settings file/.test(await page.evaluate(() => document.querySelector(".ks-note.error")?.textContent ?? "")));
}

console.log("Logs");
await tab("Logs"); await wait(1500);
check("logs tab finds stored requests", /\d+ matching requests/.test(await text("#koha-sentinel")), (await text("#koha-sentinel")).slice(0, 200));
const firstAddr = await page.$eval(".facets .ks-btn.link", (b) => b.textContent.trim());
await page.$eval(".facets .ks-btn.link", (b) => b.click()); await wait(1200);
check("clicking a top address filters to it", await page.$$eval(".results tbody tr td:nth-child(2) .ks-mono", (c, ip) => c.length > 0 && c.every((x) => x.textContent.trim() === ip), firstAddr));
check("Logs: block buttons stay inside their table", await page.evaluate(() => [...document.querySelectorAll(".facets td.act .ks-btn")].every((b) => b.getBoundingClientRect().right <= b.closest("table").getBoundingClientRect().right + 1)));
check("Logs: browsers get a readable name", await page.$$eval(".agents .ua-name", (c) => c.length > 0 && c.some((x) => /Chrome|GPTBot|Bytespider|python|Scrapy|Googlebot|AhrefsBot/.test(x.textContent))));
check("Logs: All leaves not-found pages out", await page.$$eval(".results tbody tr", (r) => r.every((x) => !x.textContent.includes("Not found"))));
await clickButton("Clear"); await wait(1000);
{
  const choose = async (v) => { await page.select(".attack-in", v); await wait(1000); return page.$$eval(".results tbody tr", (r) => r.map((x) => x.textContent)); };
  const sql = await choose("sql-injection"), xss = await choose("xss"), both = await choose("sql-injection,xss");
  check("Logs: the attack filter shows SQL injection only", sql.length > 0 && sql.every((t) => t.includes("sql-injection")), sql[0]);
  check("Logs: or XSS only", xss.length > 0 && xss.every((t) => t.includes("xss")), xss[0]);
  check("Logs: or both", both.some((t) => t.includes("sql-injection")) && both.some((t) => t.includes("xss")));
  await shot("logs-attacks");
  await clickButton("Clear"); await wait(1000);
  check("Logs: Clear resets it", (await page.$eval(".attack-in", (s) => s.value)) === "");
}
await shot("logs");
await page.$eval(".cc-in", (i) => { i.value = "ZZ"; i.dispatchEvent(new Event("input", { bubbles: true })); });
await clickButton("Search"); await wait(1200);
check("a country filter offers block and always-check", (await clickButton("Always check ZZ")) === true);
await wait(1500);
check("always-check is saved and confirmed", (await text(".ks-note.good")).includes("ZZ"), await text("#koha-sentinel"));
await tab("Settings");
check("and it shows up in the Countries card", await page.$$eval(".picker .bubble.check .code", (c) => c.some((x) => x.textContent === "ZZ")));
await tab("Logs");

console.log("Ai Log Analysis");
{
  const button = () => page.$eval(".aibtn", (b) => ({ text: b.textContent.trim(), off: b.disabled }));
  const card = (sel) => page.evaluate((s) => document.querySelector(s)?.textContent.trim() ?? "", sel);
  await tab("Live"); await tab("Logs"); await wait(1200);
  check("without a key the button is there and grayed out", JSON.stringify(await button()) === '{"text":"Ai Log Analysis","off":true}', JSON.stringify(await button()));
  check("and says why", /Needs an OpenAI key/.test(await card(".aibar")));
  await shot("ai-no-key");
  await tab("Settings"); await wait(300);
  check("the key field hides what is typed", (await page.$eval(".aikey input", (i) => i.type)) === "password");
  await page.type(".aikey input", "sk-wrong-0123456789abcdef"); await clickButton("Save key"); await wait(500);
  check("a refused key is explained and not saved", /did not accept/.test(await card(".aikey .ks-note.error")));
  await page.$eval(".aikey input", (i) => { i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.type(".aikey input", "sk-dev-0123456789abcdef"); await (await page.$(".aikey")).scrollIntoView(); await clickButton("Save key"); await wait(500);
  check("a good key is saved and shows as dots", /is saved/.test(await card(".aikey .ks-note.good")) && await page.$eval(".aikey input", (i) => i.value === "" && /^\u2022+$/.test(i.placeholder)));
  if (shots) await (await page.$(".aikey")).screenshot({ path: `${shots}/ai-key.png` });
  check("the settings sent to the page don't hold it", !(await page.evaluate(async () => await (await fetch("/api/v1/contrib/sentinel/settings")).text())).includes("sk-dev"));
  await tab("Logs"); await wait(1200);
  check("then the button works", !(await button()).off);
  await clickButton("Ai Log Analysis"); await wait(400);
  check("it says it is busy", (await button()).off && /Reading the log/.test(await text("#koha-sentinel")));
  await page.waitForSelector(".ai .headline", { timeout: 20000 });
  const asked = await page.evaluate(async () => await (await fetch("/api/v1/contrib/sentinel/dev/ai-asked")).json());
  check("no IP address or search word was sent", !/(?<![\/\d.])\d{1,3}(\.\d{1,3}){3}(?![\d.])|q=/.test(asked.input) && /ADDR-1/.test(asked.input), asked.input?.match(/(?<![\/\d.])\d{1,3}(\.\d{1,3}){3}|q=/)?.[0]);
  check("the report shows real addresses, not labels", !/ADDR-|NET-/.test(await text(".ai")) && (await page.$$eval(".ai .addr", (a) => a.length)) === 2);
  check("with findings and suggested settings", (await page.$$eval(".ai > ul:not(.recs) > li", (l) => l.length)) === 3 && (await page.$$eval(".ai .recs li", (l) => l.length)) === 3);
  check("and no missing text", !/\bai_\w+|undefined|\{\w+\}/.test(await text(".ai")), await text(".ai"));
  await shot("ai-report");
  if (shots) await (await page.$(".ai")).screenshot({ path: `${shots}/ai-report-card.png` });
  await page.$eval(".ai .recs li:last-child input", (i) => i.click());
  await clickButton("Review in Settings"); await wait(500);
  check("Review opens Settings with the changes unsaved", (await text(".savebar .msg")).startsWith("You have changes"), await text(".savebar .msg"));
  check("the ticked ones filled in", (await page.$eval(".profile.active .num", (e) => e.textContent)) === "4" && await page.evaluate(() => [...document.querySelectorAll(".field")].find((f) => f.querySelector(".label span").textContent === "Searches").querySelector("input").value === "10"));
  check("the unticked one left out", !(await page.$$eval(".picker .bubble.check .code", (c) => c.some((x) => x.textContent === "SG"))));
  await clickButton("Save changes"); await wait(1500);
  check("and they save", (await text(".savebar .msg")).startsWith("Saved."), await text(".savebar .msg"));
  await tab("Logs"); await wait(1000);
  check("the report is still there afterwards", !!(await page.$(".ai .headline")));
  const ip = await text(".ai .addr .ks-mono"); await page.click(".ai .addr .ks-mono"); await wait(1000);
  check("its addresses open in the log", await page.$$eval(".results tbody tr td:nth-child(2) .ks-mono", (c, ip) => c.length > 0 && c.every((x) => x.textContent.trim() === ip), ip));
  await tab("Staff activity"); await wait(1800);
  const askedNow = () => page.evaluate(async () => await (await fetch("/api/v1/contrib/sentinel/dev/ai-asked")).json());
  check("the staff report says what is sent before anything is", /What OpenAI receives:.*What it never receives:.*IP addresses/s.test(await text(".staffai")) && (await askedNow()).text.format.name === "log_report");
  await clickButton("Show exactly what is sent"); await wait(1500);
  const shown = await text(".staffai .preview");
  check("and can show it, still without sending", shown.includes('"ADDR-1"') && (await askedNow()).text.format.name === "log_report", shown.slice(0, 200));
  await shot("staff-ai-preview");
  await clickButton("Hide"); await clickButton("Ai Staff Log Analysis");
  await page.waitForSelector(".ai .headline", { timeout: 20000 });
  const staffAsked = await askedNow();
  const leak = staffAsked.input.match(/(?<![\/\d.])\d{1,3}(\.\d{1,3}){3}|Windows NT|example\.org|lightwave/i);
  check("no address, full browser string or library name was sent", !leak && JSON.parse(staffAsked.input).addresses[0].label === "ADDR-1", leak?.[0]);
  check("what was shown is what was sent", JSON.stringify(Object.keys(JSON.parse(shown)).sort()) === JSON.stringify(Object.keys(JSON.parse(staffAsked.input)).sort()));
  check("the staff report has real addresses, advice and a link to Koha's setting", !/ADDR-/.test(await text(".ai")) && (await page.$$eval(".ai .advice li", (l) => l.length)) === 2 && (await page.$eval(".ai .advice a", (a) => a.href)).endsWith("searchfield=AuthFailureLog"));
  check("and no button that blocks or changes anything", (await page.$$eval(".ai button", (b) => b.map((x) => x.textContent.trim()).join())) === "Close");
  await shot("staff-ai");
  await tab("Settings"); await wait(300); await clickButton("Remove key"); await wait(500);
  await tab("Logs"); await wait(800);
  check("removing the key grays the button out again", (await button()).off);
}

console.log("Setup");
await page.evaluate(() => fetch("/api/v1/contrib/sentinel/dev/fake", { method: "POST", headers: { "CSRF-TOKEN": "dev-token" }, body: JSON.stringify({ apache: 0 }) }));
await tab("Setup & updates"); await clickButton("Check again"); await wait(800);
check("unfinished setup shows the commands to paste", (await text(".steps .cmd pre")).includes("KOHA_SENTINEL_SETUP"));
check("the command box fits the page and its Copy button is in view", await page.evaluate(() => { const c = document.querySelector(".steps .cmd"), b = c.querySelector(".ks-btn"), r = b.getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth && r.right <= innerWidth && c.querySelector("pre").scrollWidth <= c.querySelector("pre").clientWidth + 1; }));
check("it names the detected instance, confirmed by koha-list", (await text(".steps .target")).includes("lightwave") && (await text(".steps .target")).includes("koha-list"));
check("the emergency switch is always shown", (await text(".emergency pre")).includes("emergency-off"));
check("status pill explains", (await text(".top .ks-badge")).startsWith("Running, not yet"));
{
  const links = await page.$$eval(".guides a", (a) => a.map((x) => ({ text: x.textContent.trim(), href: x.href, target: x.target })));
  check("both guides have a button at the top, opening in a new tab", links.length === 2 && links.every((l) => l.target === "_blank") && await page.evaluate(() => document.querySelector('[role="tabpanel"]').firstElementChild.classList.contains("guides")));
  const pages = await page.evaluate((urls) => Promise.all(urls.map((u) => fetch(u).then((r) => r.text()))), links.map((l) => l.href));
  check("the buttons open the quick start guide and the owner's manual", /<title>Koha Sentinel quick start</.test(pages[0]) && /<title>Koha Sentinel owner's manual</.test(pages[1]));
}
await shot("setup");
await page.evaluate(() => fetch("/api/v1/contrib/sentinel/dev/fake", { method: "POST", headers: { "CSRF-TOKEN": "dev-token" }, body: JSON.stringify({ apache: 1 }) }));

await clickButton("Check again"); await wait(800);
check("once connected, the setup script is out of the way", !(await page.$(".steps .cmd")) && (await text(".steps .script")).includes("Run it once more"));
await clickButton("Show shell script"); await wait(200);
check("and one button shows it", (await text(".steps .cmd pre")).includes("KOHA_SENTINEL_SETUP"));
await shot("setup-again");

console.log("Languages");
const KEYLIKE = /\b(?:[a-z]+_){1,3}[a-z0-9]+\b/g;
console.log("New protections and the safety check");
{
  await page.goto(URL + "?view=settings", { waitUntil: "networkidle0" }); await wait(600);
  const pickMode = (name, value) => page.evaluate((n, v) => document.querySelector(`input[name="${n}"][value="${v}"]`).click(), name, value);
  const report = () => page.evaluate(() => document.querySelector(".report")?.textContent.replace(/\s+/g, " ") ?? "");
  const buttons = () => page.$$eval(".report button", (b) => b.map((x) => x.textContent.trim()));
  const stored = () => page.evaluate(async () => (await (await fetch("/api/v1/contrib/sentinel/settings")).json()).settings);
  const lines = (label, v) => page.evaluate((l, text) => { const t = [...document.querySelectorAll("textarea")].find((x) => x.getAttribute("aria-label") === l); t.value = text; t.dispatchEvent(new Event("input", { bubbles: true })); }, label, v);
  const saveIt = async () => { await clickButton("Save changes"); await wait(1500); };
  check("the new protections start off", (await page.$$eval('input[name="ks-probes"]:checked, input[name="ks-knownbad"]:checked', (i) => i.map((x) => x.value).join())) === "off,off" && !(await page.$eval(".alertswitch input", (i) => i.checked)));
  await clickButton("Run safety check"); await wait(1200);
  check("the safety check can be run at any time", /Nothing stands in the way|look at this first/.test(await report()) && /address(es)? your library uses/.test(await report()), await report());
  await pickMode("ks-probes", "block"); await pickMode("ks-knownbad", "block"); await wait(200);
  check("a change clears the old report", (await report()) === "");
  await saveIt();
  check("Block without watching first is asked about", /without watching first/.test(await report()) && (await buttons()).includes("Save anyway"), await report());
  check("the warning about the server script names the button that shows it", /You can save now/.test(await report()) && /“Show shell script”/.test(await report()) && !/\{\w+\}/.test(await report()), await report());
  check("and the report is brought into view", await page.$eval(".report", (e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight - 100; }));
  check("and nothing is saved yet", !((await stored()).policy.probes?.mode === "block"));
  await shot("safety-check-warning");
  await clickButton("Save anyway"); await wait(1500);
  check("Save anyway saves", (await stored()).policy.probes.mode === "block" && (await stored()).policy.known_bad.mode === "block" && (await text(".savebar .msg")).startsWith("Saved."), await text(".savebar .msg"));
  check("the list was fetched on the way", /networks on the list/.test(await page.$eval(".knownbad", (e) => e.textContent)) || /not been downloaded/.test(await page.$eval(".knownbad", (e) => e.textContent)));
  await wait(6200);
  const denied = (await stored()).policy.deny_cidrs;
  await lines("Always blocked networks", [...denied, "198.18.77.0/24"].join("\n")); await wait(200);
  await saveIt();
  check("blocking the staff's own address is refused, with the address and rule", /could lock people out/.test(await report()) && /198\.18\.77\.7/.test(await report()) && !(await buttons()).includes("Save anyway"), await report());
  check("nothing was saved", (await stored()).policy.deny_cidrs.length === denied.length);
  await shot("safety-check-stop");
  await clickButton("Discard changes"); await wait(300);
  await page.evaluate(() => document.querySelector(".alertswitch input").click()); await wait(200); await saveIt();
  check("alerts need an address", /no address to send them to/.test(await text(".savebar .msg")), await text(".savebar .msg"));
  await lines("Send to", "it@library.example.org\nnot an address"); await saveIt();
  check("a mistyped one is named", /"not an address"/.test(await text(".savebar .msg")), await text(".savebar .msg"));
  await lines("Send to", "it@library.example.org"); await wait(200); await clickButton("Send a test"); await wait(600);
  check("a test mail can be sent before saving", /Test sent/.test(await page.$eval(".alerts", (e) => e.textContent)));
  await saveIt(); if ((await buttons()).includes("Save anyway")) { await clickButton("Save anyway"); await wait(1500); }
  check("alerts save", (await stored()).alerts?.enabled === true, await text(".savebar .msg"));
  await shot("settings-new");
}

for (const [lang, live, settings] of [["es-ES", "En directo", "Ajustes"], ["fr-FR", "En direct", "Réglages"], ["cy-GB", "Byw", "Gosodiadau"], ["gd", "Beò", "Roghainnean"], ["ga", "Beo", "Socruithe"]]) {
  for (const view of ["live", "logs", "staff", "settings", "advanced", "setup"]) {
    await page.goto(URL + `?view=${view}&lang=${lang}`, { waitUntil: "networkidle0" });
    await wait(view === "live" ? 2500 : 900);
    if (view === "advanced") await page.evaluate(() => document.querySelector(".rule .name")?.click());
    const body = await page.$eval("#koha-sentinel", (e) => e.innerText);
    const leaks = (body.replace(/[\w.-]+\.p[lm]\b/g, "").match(KEYLIKE) || []).filter((w) => !/^(koha|opac|cgi|ks|search|rate|catalog|deep|ai|no|under|verified|facet|scripted|api|overall)/.test(w));
    if (view === "live") check(`${lang}: tabs translated`, ((t) => t.includes(live) && t.includes(settings))(await page.$$eval('[role="tab"]', (t) => t.map((x) => x.textContent.trim()))));
    check(`${lang} ${view}: no untranslated keys showing`, leaks.length === 0, leaks.slice(0, 5).join(", "));
  }
  if (lang === "es-ES") await shot("settings-es");
}

check("no JavaScript errors", errors.length === 0, errors.join(" | "));
await browser.close();
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
