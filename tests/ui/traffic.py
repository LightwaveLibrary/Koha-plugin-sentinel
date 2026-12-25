#!/usr/bin/env python3
"""Sends a believable mix of reader and crawler traffic at a gatekeeper socket."""
import http.client, random, socket, sys, time
GATE = sys.argv[1]; SECS = float(sys.argv[2]) if len(sys.argv) > 2 else 60
BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36"
BOTS = ["Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)", "Mozilla/5.0 (compatible; Bytespider; spider-feedback@bytedance.com)",
        "python-requests/2.32.3", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "", "Scrapy/2.11", "Mozilla/5.0 (compatible; AhrefsBot/7.0)", BROWSER]
WORDS = ["dune", "garden", "history", "python", "poetry", "atlas", "cooking", "jazz"]
def hit(path, ip, ua, cc=None):
    s = socket.socket(socket.AF_UNIX); s.connect(GATE)
    c = http.client.HTTPConnection("x"); c.sock = s
    h = {"Host": "catalog.example.org", "X-Forwarded-For": ip, "Accept": "text/html"}
    if cc and random.random() < 0.6:   # most traffic through Cloudflare, which names the country
        h.update({"X-Forwarded-For": "173.245.48.10", "CF-Connecting-IP": ip, "CF-IPCountry": cc})
        if cc == "US": h["CF-Region"] = random.choice(["Texas", "Texas", "Ohio", "California"])
    if ua: h["User-Agent"] = ua
    if ua == BROWSER: h.update({"Sec-Fetch-Mode": "navigate", "Accept-Language": "en-US,en;q=0.9"})
    c.putrequest("GET", path, skip_host=True, skip_accept_encoding=True)
    for k, v in h.items(): c.putheader(k, v)
    c.endheaders(); r = c.getresponse(); r.read(); c.close()
random.seed(7); end = time.time() + SECS
while time.time() < end:
    r = random.random()
    if r < 0.06:   # scanners probing for files that are not there (each is blocked after 3)
        hit(random.choice(["/cgi-bin/koha/errors/404.pl", "/cgi-bin/koha/opac-detail.pl?biblionumber=999999"]), f"198.18.{random.randint(0, 255)}.{random.randint(1, 254)}", BROWSER)
        continue
    if r < 0.08:   # someone trying SQL injection or a script
        hit("/cgi-bin/koha/opac-main.pl?q=" + random.choice(["1%27+OR+%271%27=%271", "%3Cscript%3Ealert(1)%3C/script%3E"]), f"198.51.100.{random.randint(100, 120)}", BROWSER)
        continue
    if r < 0.45:   # readers browsing light pages
        hit(random.choice(["/cgi-bin/koha/opac-main.pl", "/cgi-bin/koha/opac-user.pl", "/api/v1/app.pl/api/v1/public/libraries"]), f"198.51.100.{random.randint(2, 60)}", BROWSER, random.choice(["US", "US", "US", "CA", "GB", "MX"]))
    elif r < 0.6:  # readers searching (first visit meets the check)
        hit(f"/cgi-bin/koha/opac-search.pl?q={random.choice(WORDS)}", f"198.51.100.{random.randint(2, 60)}", BROWSER, random.choice(["US", "US", "CA"]))
    else:          # crawlers
        ip = f"{random.choice([45, 47, 114, 185])}.{random.randint(1, 250)}.{random.randint(1, 250)}.{random.randint(1, 250)}" if random.random() < 0.5 else random.choice(["203.0.113.14", "203.0.113.15", "192.0.2.77", "192.0.2.201"])
        q = f"q={random.choice(WORDS)}" + "".join(f"&limit=su-to:{random.choice(WORDS)}" for _ in range(random.randint(0, 5))) + (f"&offset={random.randint(20, 9000)}" if random.random() < 0.4 else "")
        hit(random.choice([f"/cgi-bin/koha/opac-search.pl?{q}", f"/cgi-bin/koha/opac-detail.pl?biblionumber={random.randint(1, 90000)}"]), ip, random.choice(BOTS), random.choice(["CN", "SG", "RU", "BR", "US", "VN"]))
    time.sleep(random.uniform(0.01, 0.08))
