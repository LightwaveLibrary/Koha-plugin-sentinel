// Koha Sentinel challenge page. Solves the proof of work in WebAssembly on
// every available core, falling back to Web Crypto when wasm is unavailable.
(() => {
  "use strict";
  const root = document.getElementById("ks");
  const $ = (id) => document.getElementById(id);
  const challenge = root.dataset.challenge;
  const bits = Number(root.dataset.bits);
  const redirect = root.dataset.redirect || "/";
  const version = root.dataset.version;
  const expected = Math.pow(2, bits);
  const t0 = performance.now();
  let tried = 0;
  let strings = {};
  try { strings = JSON.parse($("ks-i18n").textContent); } catch { /* English is in the page already */ }
  const T = (key, vars) => (strings[key] || key).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));
  const lang = document.documentElement.lang || "en";
  const rateFormat = new Intl.NumberFormat(lang, { notation: "compact", maximumFractionDigits: 1 });
  let finished = false;

  function show(title, text) {
    $("ks-title").textContent = title;
    $("ks-text").textContent = text;
  }

  function fail(text, retry) {
    finished = true;
    show(T("fail_title"), text);
    $("ks-bar").hidden = true;
    $("ks-meta").textContent = "";
    if (retry) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = T("try_again");
      b.addEventListener("click", () => location.reload());
      $("ks-meta").replaceWith(b);
    }
  }

  function progress() {
    if (finished) return;
    // Chance of having found an answer after `tried` hashes.
    const p = 1 - Math.exp(-tried / expected);
    const pct = Math.min(99, Math.round(p * 100));
    $("ks-fill").style.width = pct + "%";
    $("ks-bar").setAttribute("aria-valuenow", String(pct));
    const secs = (performance.now() - t0) / 1000;
    const rate = secs > 0.2 ? tried / secs : 0;
    $("ks-meta").textContent = rate ? T("working_rate", { rate: rateFormat.format(rate) }) : T("working");
  }

  // What this page can see of the browser, as bit flags (the gatekeeper's
  // signals module has the same list). The first four refuse the answer;
  // the rest are only noted, since real people can show them too.
  function signals() {
    let s = 0;
    const nav = navigator;
    const ua = nav.userAgent || "";
    const sent = root.dataset.ua || "";
    try {
      if (nav.webdriver === true) s |= 1;
      if (/HeadlessChrome/.test(ua) || (nav.userAgentData && (nav.userAgentData.brands || []).some((b) => /headless/i.test(b.brand)))) s |= 2;
      if (sent && ua.trim() !== sent.trim()) s |= 4;
      const p = nav.platform || "";
      if (p) {
        const os = /Windows/.test(ua) ? /^Win/ : /iPhone|iPad|iPod/.test(ua) ? /^(iPhone|iPad|iPod|MacIntel)/ : /Macintosh/.test(ua) ? /^(Mac|iPad)/ : /Android|CrOS|X11|Linux/.test(ua) ? /^(Linux|Android|null|$)/ : null;
        if (os && !os.test(p)) s |= 8;
      }
      if (!nav.languages || nav.languages.length === 0) s |= 16;
      if (/Chrome\//.test(ua) && !/Edg\/|OPR\//.test(ua) && typeof window.chrome !== "object") s |= 32;
      if (!screen.width || !screen.height) s |= 64;
      const gl = document.createElement("canvas").getContext("webgl");
      const info = gl && gl.getExtension("WEBGL_debug_renderer_info");
      if (info && /SwiftShader|llvmpipe|softpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) || "")) s |= 128;
    } catch (_) { /* a blocked API is not a signal */ }
    return s;
  }

  // A form was being sent when the check came up. Get the pass first, then
  // send the form on, or ask for it again when it could not be carried over.
  async function finishForm(form, verify) {
    try { await fetch(verify, { redirect: "manual", credentials: "same-origin", cache: "no-store" }); }
    catch (_) { finished = false; fail(T("fail_error"), true); return; }
    if (/(?:^|;\s*)koha_sentinel_auto=1/.test(document.cookie)) { fail(T("fail_automation"), false); return; }
    // Not form.submit(): a field called "submit" would hide it.
    if (form) { HTMLFormElement.prototype.submit.call(form); return; }
    show(T("form_title"), T("form_text"));
    $("ks-bar").hidden = true;
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = T("form_back");
    b.addEventListener("click", () => history.back());
    $("ks-meta").replaceWith(b);
  }

  function done(nonce) {
    if (finished) return;
    finished = true;
    $("ks-fill").style.width = "100%";
    $("ks-bar").setAttribute("aria-valuenow", "100");
    $("ks-meta").textContent = T("done");
    // The part after # never reaches the server, so add it back here.
    const q = new URLSearchParams({ c: challenge, n: nonce, r: redirect + location.hash, s: String(signals()) });
    const verify = "/koha-sentinel/verify?" + q.toString();
    const form = $("ks-form");
    if (form || $("ks-form-again")) finishForm(form, verify);
    else location.replace(verify);
  }

  // The last answer was turned away as automated: say so rather than loop.
  if (/(?:^|;\s*)koha_sentinel_auto=1/.test(document.cookie)) {
    fail(T("fail_automation"), false);
    return;
  }

  // Loop guard: a browser that refuses cookies would solve forever.
  try {
    const now = Date.now();
    const key = "koha-sentinel-attempts";
    const recent = JSON.parse(sessionStorage.getItem(key) || "[]").filter((t) => now - t < 120000);
    recent.push(now);
    sessionStorage.setItem(key, JSON.stringify(recent));
    if (recent.length > 4 || navigator.cookieEnabled === false) {
      fail(T("fail_cookies"), true);
      return;
    }
  } catch (_) { /* storage blocked: carry on */ }

  async function solveWasm() {
    const module = await WebAssembly.compileStreaming(fetch("/koha-sentinel/pow.wasm?v=" + version));
    const count = Math.max(1, Math.min(navigator.hardwareConcurrency || 2, 16));
    const workers = [];
    await new Promise((resolve, reject) => {
      for (let index = 0; index < count; index++) {
        const w = new Worker("/koha-sentinel/worker.js?v=" + version);
        workers.push(w);
        w.onmessage = (e) => {
          if (e.data.tried) { tried += e.data.tried; progress(); }
          else if (e.data.nonce) { resolve(); done(e.data.nonce); }
          else if (e.data.error) reject(new Error(e.data.error));
        };
        w.onerror = (e) => reject(new Error(e.message || "worker failed"));
        w.postMessage({ module, prefix: challenge + ":", bits, index, count });
      }
    }).finally(() => workers.forEach((w) => w.terminate()));
  }

  async function solveSlow() {
    const enc = new TextEncoder();
    for (let n = 0; !finished; n++) {
      const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(challenge + ":" + n)));
      let zeros = 0;
      for (const b of hash) {
        if (b === 0) { zeros += 8; continue; }
        zeros += Math.clz32(b) - 24;
        break;
      }
      if (zeros >= bits) return done(String(n));
      tried++;
      if (n % 500 === 0) { progress(); await new Promise((r) => setTimeout(r)); }
    }
  }

  (async () => {
    try {
      if (typeof WebAssembly === "object" && typeof Worker === "function") {
        try { await solveWasm(); return; } catch (err) { if (finished) return; console.warn("Koha Sentinel: wasm solver failed, using fallback", err); }
      }
      if (window.crypto && crypto.subtle) await solveSlow();
      else fail(T("fail_old"), false);
    } catch (err) {
      console.error("Koha Sentinel:", err);
      fail(T("fail_error"), true);
    }
  })();
})();
