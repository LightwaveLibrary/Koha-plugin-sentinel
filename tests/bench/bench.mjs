// Measures the latency the gatekeeper adds in front of an upstream.
// usage: node bench.mjs <gate host:port> <upstream port>
import http from "node:http";
const [gate, upPort] = process.argv.slice(2);
const [gh, gp] = gate.split(":");
http.createServer((req, res) => { res.setHeader("Content-Type", "text/html"); res.end("<html>ok</html>"); }).listen(Number(upPort), "127.0.0.1");
const agent = new http.Agent({ keepAlive: true, maxSockets: 32 });
function one(host, port, path, headers) {
  return new Promise((resolve) => {
    const t = process.hrtime.bigint();
    http.get({ host, port, path, headers, agent }, (res) => { res.resume(); res.on("end", () => resolve([Number(process.hrtime.bigint() - t) / 1e3, res.statusCode])); });
  });
}
async function run(name, host, port, path, headers, n = 20000, conc = 32) {
  const lat = []; const codes = {}; let i = 0; const t0 = Date.now();
  await Promise.all(Array.from({ length: conc }, async () => { while (i++ < n) { const [us, c] = await one(host, port, path, headers); lat.push(us); codes[c] = (codes[c] || 0) + 1; } }));
  lat.sort((a, b) => a - b);
  const q = (p) => Math.round(lat[Math.floor(lat.length * p)]);
  console.log(`${name.padEnd(34)} ${Math.round(n / ((Date.now() - t0) / 1000)).toString().padStart(6)} req/s  p50 ${q(0.5)}µs  p99 ${q(0.99)}µs  ${JSON.stringify(codes)}`);
}
const ua = "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0";
await run("warm-up", "127.0.0.1", upPort, "/", {}, 3000);
await run("upstream directly (baseline)", "127.0.0.1", upPort, "/opac/opac-main.pl", { "User-Agent": ua });
await run("through gatekeeper (allowed)", gh, gp, "/cgi-bin/koha/opac-main.pl", { "User-Agent": ua, "X-Forwarded-For": "192.0.2.9" });
await run("challenge page served", gh, gp, "/cgi-bin/koha/opac-search.pl?q=a", { "User-Agent": ua, Accept: "text/html", "X-Forwarded-For": "192.0.2.9" });
await run("AI crawler denied", gh, gp, "/cgi-bin/koha/opac-search.pl?q=a", { "User-Agent": "GPTBot/1.2", "X-Forwarded-For": "192.0.2.9" });
process.exit(0);
