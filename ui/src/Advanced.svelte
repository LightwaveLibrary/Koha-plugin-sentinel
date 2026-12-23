<script>
  import Field from "./lib/Field.svelte";
  import Help from "./lib/Help.svelte";
  import Lines from "./lib/Lines.svelte";
  import Transfer from "./lib/Transfer.svelte";
  import { T } from "./lib/i18n.js";

  let { draft = $bindable(), reset, saved, version = "", dirty = false } = $props();
  let open = $state(-1);

  const ACTIONS = [
    { id: "allow", label: T("a_allow"), help: T("a_allow_help") },
    { id: "deny", label: T("a_deny"), help: T("a_deny_help") },
    { id: "challenge", label: T("a_challenge"), help: T("a_challenge_help") },
    { id: "weigh", label: T("a_weigh"), help: T("a_weigh_help") },
    { id: "limit", label: T("a_limit"), help: T("a_limit_help") },
  ];
  const actionLabel = (id) => ACTIONS.find((a) => a.id === id)?.label ?? id;

  function move(i, by) {
    const j = i + by;
    if (j < 0 || j >= draft.rules.length) return;
    const [r] = draft.rules.splice(i, 1);
    draft.rules.splice(j, 0, r);
    open = open === i ? j : open === j ? i : open;
  }
  function addRule() {
    draft.rules.push({ name: "new-rule-" + (draft.rules.length + 1), description: "", enabled: false, action: "weigh", weight: 5 });
    open = draft.rules.length - 1;
  }
  function removeRule(i) { draft.rules.splice(i, 1); open = -1; }
  function addLimit() {
    draft.rate_limits.push({ name: "limit-" + (draft.rate_limits.length + 1), requests: 60, per_secs: 60, burst: 30, key: "ip", on_exceed: "challenge", verified_multiplier: 3 });
  }
  function removeLimit(i) { draft.rate_limits.splice(i, 1); }
  const limitInUse = (name) => draft.rules.some((r) => r.action === "limit" && r.limit === name);

  // Optional text matchers are stored as absent rather than empty.
  const text = (r, key) => r[key] ?? "";
  function setText(r, key, v) { if (v.trim() === "") delete r[key]; else r[key] = v; }
  function setList(r, key, v) { if (v.length === 0) delete r[key]; else r[key] = v; }
  function summary(r) {
    const parts = [];
    if (r.path_prefix?.length) parts.push(T("sum_path", { paths: r.path_prefix.join(", ") }));
    if (r.path_regex) parts.push(T("sum_path_regex"));
    if (r.query_regex) parts.push(T("sum_query"));
    if (r.query_param_min) parts.push(T("sum_param", { name: r.query_param_min.name, min: r.query_param_min.min }));
    if (r.user_agent_regex) parts.push(T("sum_ua"));
    if (r.login_attempt) parts.push(T("sum_login"));
    if (r.user_agent_missing) parts.push(T("sum_no_ua"));
    if (r.cidrs?.length) parts.push(T("sum_networks", { count: r.cidrs.length }));
    if (r.countries?.length) parts.push(T("sum_country", { list: r.countries.join(", ") }));
    if (r.verify_dns_suffixes?.length) parts.push(T("sum_dns"));
    if (r.only_under_attack) parts.push(T("sum_attack"));
    return parts.length ? parts.join("; ") : T("sum_every");
  }
</script>

<div class="ks-note" style="margin-bottom:16px">
  {T("adv_intro")}
</div>

<div class="ks-card">
  <div class="ks-card-head">
    <h2>{T("rules")} <Help text={T("rules_help")} /></h2>
    <button type="button" class="ks-btn" onclick={addRule}>{T("add_rule")}</button>
  </div>
  <div class="rules">
    {#each draft.rules as r, i (r)}
      <div class="rule" class:off={!r.enabled} class:open={open === i}>
        <div class="row">
          <label class="ks-switch" title={r.enabled ? T("on") : T("off")}>
            <input type="checkbox" bind:checked={r.enabled} aria-label={T("rule_enabled", { name: r.name })} />
            <span class="track"></span>
          </label>
          <button type="button" class="name" onclick={() => (open = open === i ? -1 : i)} aria-expanded={open === i}>
            <span class="n">{r.name}</span>
            <span class="sum">{summary(r)}</span>
          </button>
          <span class="ks-badge {r.action === 'allow' ? 'ok' : r.action === 'deny' ? 'stop' : r.action === 'challenge' ? 'check' : 'idle'}">
            {actionLabel(r.action)}{r.action === "weigh" ? ` ${r.weight > 0 ? "+" : ""}${r.weight ?? 0}` : ""}{r.action === "limit" ? `: ${r.limit ?? "?"}` : ""}
          </span>
          <span class="order">
            <button type="button" class="ks-btn small" disabled={i === 0} onclick={() => move(i, -1)} aria-label={T("move_up")}>↑</button>
            <button type="button" class="ks-btn small" disabled={i === draft.rules.length - 1} onclick={() => move(i, 1)} aria-label={T("move_down")}>↓</button>
          </span>
        </div>
        {#if open === i}
          <div class="edit">
            <Field label={T("f_name")} help={T("f_name_help")}>
              <input class="ks-input mono" type="text" bind:value={r.name} />
            </Field>
            <Field label={T("f_expl")} help={T("f_expl_help")}>
              <input class="ks-input" style="max-width:100%" type="text" bind:value={r.description} />
            </Field>
            <Field label={T("f_action")} help={ACTIONS.map((a) => `${a.label}: ${a.help}`).join(" ")}>
              <div class="ks-inline">
                <select class="ks-select" style="max-width:200px" bind:value={r.action}>
                  {#each ACTIONS as a (a.id)}<option value={a.id}>{a.label}</option>{/each}
                </select>
                {#if r.action === "weigh"}
                  <input class="ks-input num" type="number" bind:value={r.weight} aria-label={T("suspicion_aria")} /><span>{T("unit_points")}</span>
                {:else if r.action === "limit"}
                  <select class="ks-select" style="max-width:200px" bind:value={r.limit} aria-label={T("limit_aria")}>
                    {#each draft.rate_limits as l (l)}<option value={l.name}>{l.name}</option>{/each}
                  </select>
                {/if}
              </div>
            </Field>
            <Field label={T("f_prefix")} help={T("f_prefix_help")}>
              <Lines value={r.path_prefix ?? []} onchange={(v) => setList(r, "path_prefix", v)} rows={2} label={T("prefix_label")} placeholder={T("any_page")} />
            </Field>
            <Field label={T("f_path_re")} help={T("f_path_re_help")}>
              <input class="ks-input mono" style="max-width:100%" type="text" placeholder={T("any")} value={text(r, "path_regex")} oninput={(e) => setText(r, "path_regex", e.currentTarget.value)} />
            </Field>
            <Field label={T("f_query_re")} help={T("f_query_re_help")}>
              <input class="ks-input mono" style="max-width:100%" type="text" placeholder={T("any")} value={text(r, "query_regex")} oninput={(e) => setText(r, "query_regex", e.currentTarget.value)} />
            </Field>
            <Field label={T("f_ua_re")} help={T("f_ua_re_help")}>
              <input class="ks-input mono" style="max-width:100%" type="text" placeholder={T("any")} value={text(r, "user_agent_regex")} oninput={(e) => setText(r, "user_agent_regex", e.currentTarget.value)} />
            </Field>
            <Field label={T("f_networks")} help={T("f_networks_help")}>
              <Lines value={r.cidrs ?? []} onchange={(v) => setList(r, "cidrs", v)} rows={2} label={T("f_networks")} placeholder={T("everyone")} />
            </Field>
            <Field label={T("f_dns")} help={T("f_dns_help")}>
              <Lines value={r.verify_dns_suffixes ?? []} onchange={(v) => setList(r, "verify_dns_suffixes", v)} rows={2} label={T("dns_label")} placeholder={T("not_required")} />
            </Field>
            <Field label={T("f_options")}>
              <div class="opts">
                <label class="ks-switch"><input type="checkbox" checked={!!r.user_agent_missing} onchange={(e) => (r.user_agent_missing = e.currentTarget.checked)} /><span class="track"></span><span>{T("opt_no_ua")}</span></label>
                <label class="ks-switch"><input type="checkbox" checked={!!r.only_under_attack} onchange={(e) => (r.only_under_attack = e.currentTarget.checked)} /><span class="track"></span><span>{T("opt_attack")}</span></label>
                <label class="ks-switch"><input type="checkbox" checked={!!r.hot} onchange={(e) => (r.hot = e.currentTarget.checked)} /><span class="track"></span><span>{T("opt_hot")}</span></label>
                <label class="ks-switch"><input type="checkbox" checked={!!r.negate} onchange={(e) => (r.negate = e.currentTarget.checked)} /><span class="track"></span><span>{T("opt_negate")}</span></label>
              </div>
            </Field>
            <button type="button" class="ks-btn danger" onclick={() => removeRule(i)}>{T("delete_rule")}</button>
          </div>
        {/if}
      </div>
    {/each}
  </div>
</div>

<div class="ks-card">
  <div class="ks-card-head">
    <h2>{T("limits_title")} <Help text={T("limits_help")} /></h2>
    <button type="button" class="ks-btn" onclick={addLimit}>{T("add_limit")}</button>
  </div>
  <div style="overflow-x:auto">
    <table class="ks-table limits">
      <thead>
        <tr>
          <th>{T("col_name")}</th>
          <th>{T("col_requests")} <Help text={T("col_requests_help")} /></th>
          <th>{T("col_every")}</th>
          <th>{T("col_burst")} <Help text={T("col_burst_help")} /></th>
          <th>{T("col_key")} <Help text={T("col_key_help")} /></th>
          <th>{T("col_exceed")} <Help text={T("col_exceed_help")} /></th>
          <th>{T("col_mult")} <Help text={T("col_mult_help")} /></th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {#each draft.rate_limits as l, i (l)}
          <tr>
            <td><input class="ks-input mono" style="min-width:130px" type="text" bind:value={l.name} aria-label={T("limit_name")} /></td>
            <td><input class="ks-input num" type="number" min="1" bind:value={l.requests} aria-label={T("requests_aria")} /></td>
            <td><input class="ks-input num" type="number" min="1" bind:value={l.per_secs} aria-label={T("period_aria")} /></td>
            <td><input class="ks-input num" type="number" min="0" bind:value={l.burst} aria-label={T("burst_aria")} /></td>
            <td><select class="ks-select" style="min-width:110px" bind:value={l.key} aria-label={T("key_aria")}><option value="ip">{T("per_address")}</option><option value="subnet">{T("per_network")}</option></select></td>
            <td><select class="ks-select" style="min-width:140px" bind:value={l.on_exceed} aria-label={T("exceed_aria")}><option value="challenge">{T("exceed_check")}</option><option value="block">{T("exceed_slow")}</option></select></td>
            <td><input class="ks-input num" style="max-width:70px" type="number" min="1" bind:value={l.verified_multiplier} aria-label={T("mult_aria")} /></td>
            <td><button type="button" class="ks-btn small danger" disabled={limitInUse(l.name)} title={limitInUse(l.name) ? T("limit_in_use") : T("delete")} onclick={() => removeLimit(i)}>{T("delete_btn")}</button></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("points_title")}</h2></div>
  <Field label={T("f_check_at")} help={T("f_check_at_help")}>
    <div class="ks-inline"><input class="ks-input num" type="number" min="1" bind:value={draft.policy.challenge_threshold} /><span>{T("unit_points")}</span></div>
  </Field>
  <Field label={T("f_block_at")} help={T("f_block_at_help")}>
    <div class="ks-inline"><input class="ks-input num" type="number" min="1" bind:value={draft.policy.deny_threshold} /><span>{T("unit_points")}</span></div>
  </Field>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("real_ip")}</h2></div>
  <div class="switchline">
    <label class="ks-switch"><input type="checkbox" bind:checked={draft.client_ip.cloudflare} /><span class="track"></span><span>{T("cf")}</span></label>
    <Help text={T("cf_help")} />
  </div>
  <Field label={T("f_proxies")} help={T("f_proxies_help")}>
    <Lines bind:value={draft.client_ip.trusted_proxies} rows={2} label={T("f_proxies")} />
  </Field>
  <Field label={T("f_v4")} help={T("f_v4_help")}>
    <div class="ks-inline"><span>/</span><input class="ks-input num" type="number" min="8" max="32" bind:value={draft.client_ip.ipv4_subnet} /></div>
  </Field>
  <Field label={T("f_v6")} help={T("f_v6_help")}>
    <div class="ks-inline"><span>/</span><input class="ks-input num" type="number" min="16" max="128" bind:value={draft.client_ip.ipv6_subnet} /></div>
  </Field>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("check_details")}</h2></div>
  <Field label={T("f_diff")} help={T("f_diff_help")}>
    <input class="ks-input num" type="number" min="1" max="32" bind:value={draft.challenge.difficulty} />
  </Field>
  <Field label={T("f_attack_diff")} help={T("f_attack_diff_help")}>
    <input class="ks-input num" type="number" min="1" max="32" bind:value={draft.challenge.attack_difficulty} />
  </Field>
  <Field label={T("f_bind")} help={T("f_bind_help")}>
    <select class="ks-select" style="max-width:220px" bind:value={draft.challenge.bind}>
      <option value="subnet">{T("bind_subnet")}</option>
      <option value="ip">{T("bind_ip")}</option>
      <option value="none">{T("bind_none")}</option>
    </select>
  </Field>
  <Field label={T("f_solve_ttl")} help={T("f_solve_ttl_help")}>
    <div class="ks-inline"><input class="ks-input num" type="number" min="30" bind:value={draft.challenge.challenge_ttl_secs} /><span>{T("unit_seconds")}</span></div>
  </Field>
  <Field label={T("f_cookie")} help={T("f_cookie_help")}>
    <input class="ks-input mono" style="max-width:220px" type="text" bind:value={draft.challenge.cookie_name} />
  </Field>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("other")}</h2></div>
  <Field label={T("f_hold")} help={T("f_hold_help")}>
    <div class="ks-inline"><input class="ks-input num" type="number" min="10" bind:value={draft.adaptive.hold_secs} /><span>{T("unit_seconds")}</span></div>
  </Field>
  <Field label={T("f_feed")} help={T("f_feed_help")}>
    <div class="ks-inline"><input class="ks-input num" type="number" min="100" max="50000" bind:value={draft.events.capacity} /><span>{T("unit_events")}</span></div>
  </Field>
  <Field label={T("f_sample")} help={T("f_sample_help")}>
    <div class="ks-inline"><span>{T("one_in")}</span><input class="ks-input num" type="number" min="1" bind:value={draft.events.allow_sample} /></div>
  </Field>
  <Field label={T("f_timeout")} help={T("f_timeout_help")}>
    <div class="ks-inline"><input class="ks-input num" type="number" min="5" bind:value={draft.server.upstream_timeout_secs} /><span>{T("unit_seconds")}</span></div>
  </Field>
</div>

<Transfer bind:draft {saved} {version} {dirty} />

<div class="ks-card">
  <div class="ks-card-head">
    <h2>{T("start_over")}</h2>
    <button type="button" class="ks-btn danger" onclick={reset}>{T("load_recommended")}</button>
  </div>
  <p class="ks-sub">{T("start_over_text")}</p>
</div>

<style>
  .rules { border: 1px solid var(--ks-line); border-radius: 8px; overflow: hidden; }
  .rule { border-top: 1px solid var(--ks-line); }
  .rule:first-child { border-top: 0; }
  .rule.open { background: #fbfcfb; }
  .row { display: flex; align-items: center; gap: 12px; padding: 9px 12px; }
  .name { flex: 1; min-width: 0; display: grid; gap: 1px; text-align: left; border: 0; background: none; padding: 2px 4px; cursor: pointer; font: inherit; color: inherit; border-radius: 5px; }
  .name:hover .n { color: var(--ks-accent-ink); text-decoration: underline; }
  .name:focus-visible { outline: 2px solid var(--ks-accent); }
  .n { font-weight: 650; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 13px; }
  .sum { color: var(--ks-muted); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rule.off .n, .rule.off .sum { opacity: 0.55; }
  .order { display: inline-flex; gap: 4px; }
  .edit { padding: 4px 16px 16px 62px; }
  .opts { display: grid; gap: 8px; }
  .switchline { display: flex; align-items: center; padding: 4px 0 12px; }
  .limits :global(th) { white-space: nowrap; }
  @media (max-width: 760px) { .edit { padding-left: 16px; } }
</style>
