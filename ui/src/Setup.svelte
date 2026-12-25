<script>
  import { post } from "./lib/api.js";
  import Help from "./lib/Help.svelte";
  import { T } from "./lib/i18n.js";

  let { setup = $bindable(), version = "", guides = "", reload } = $props();
  let busy = $state("");
  let error = $state("");
  let note = $state("");
  let copied = $state("");
  let script = $state(false);   // the setup script, once connected
  let showRemoval = $state(false);

  const s = $derived(setup?.status);
  const needsUpdate = $derived(s && s.bundled_version && s.installed_version && s.bundled_version !== s.installed_version);
  const runningOld = $derived(s && s.running && s.running_version && s.installed_version && s.running_version !== s.installed_version);

  async function run(key, path, done) {
    busy = key; error = ""; note = "";
    try {
      const r = await post(path);
      note = done(r);
      await new Promise((ok) => setTimeout(ok, 1500));   // give a restart time to come back
      await reload();
    } catch (e) { error = e.message; } finally { busy = ""; }
  }
  const deploy = () => run("deploy", "/setup/deploy", (r) => T(r.restarted ? "deployed_running" : "deployed", { version: r.version }));
  const rollback = () => run("rollback", "/setup/rollback", (r) => T("rolled_back", { version: r.version }));
  const restart = () => run("restart", "/setup/restart", () => T("restarted"));
  async function recheck() { busy = "check"; error = ""; await reload(); busy = ""; }

  async function copy(which, text) {
    try { await navigator.clipboard.writeText(text); copied = which; setTimeout(() => (copied = ""), 2500); }
    catch { error = T("copy_failed"); }
  }
</script>

{#if guides}
  <nav class="ks-card guides" aria-label={T("guides")}>
    <p>{T("guides_text")}</p>
    <div class="ks-inline">
      <a class="ks-btn primary" href={guides + "quick-start"} target="_blank" rel="noopener">{T("guide_quick")}</a>
      <a class="ks-btn" href={guides + "owners-manual"} target="_blank" rel="noopener">{T("guide_manual")}</a>
    </div>
  </nav>
{/if}

{#if !setup}
  <div class="ks-empty">{T("checking_server")}</div>
{:else}
  {#if error}<div class="ks-note error" style="margin-bottom:14px">{error}</div>{/if}
  {#if note}<div class="ks-note good" style="margin-bottom:14px">{note}</div>{/if}

  <div class="ks-card">
    <div class="ks-card-head">
      <h2>{T("setup_title", { instance: s.instance })}</h2>
      <button type="button" class="ks-btn" disabled={busy !== ""} onclick={recheck}>{busy === "check" ? T("checking") : T("check_again")}</button>
    </div>
    <p class="ks-sub" style="margin-bottom:6px">{T("only_this")}</p>

    <ol class="steps">
      <li class:done={s.installed_version}>
        <div class="mark" aria-hidden="true">{s.installed_version ? "✓" : "1"}</div>
        <div class="body">
          <h3>{T("step_install")} <Help text={T("step_install_help")} /></h3>
          {#if !s.arch}
            <p class="bad">{T("unsupported_arch")}</p>
          {:else if !s.bundled_version}
            <p class="bad">{T("no_binary", { arch: s.arch })}</p>
          {:else if s.installed_version}
            <p>{T("installed_in", { version: s.installed_version })} <code class="ks-code">{s.state_dir}</code></p>
          {:else}
            <p>{T("not_installed_yet")}</p>
            <button type="button" class="ks-btn primary" disabled={busy !== ""} onclick={deploy}>{busy === "deploy" ? T("installing") : T("install_now")}</button>
          {/if}
        </div>
      </li>

      <li class:done={s.running && s.apache_enabled !== 0}>
        <div class="mark" aria-hidden="true">{s.running && s.apache_enabled !== 0 ? "✓" : "2"}</div>
        <div class="body">
          <h3>{T("step_connect")} <Help text={T("step_connect_help")} /></h3>
          <ul class="checks">
            <li class:ok={s.plack_socket}>{s.plack_socket ? T("plack_ok") : T("plack_bad")}</li>
            <li class:ok={s.running}>{s.running ? T("svc_ok") : T("svc_bad")}</li>
            <li class:ok={s.apache_enabled === 1} class:unknown={s.apache_enabled == null}>
              {s.apache_enabled === 1 ? T("apache_ok") : s.apache_enabled === 0 ? T("apache_bad") : T("apache_unknown")}
            </li>
          </ul>
          {#if !(s.running && s.apache_enabled === 1)}
            <p class="target">{T("commands_for", { instance: s.instance })}
              {#if s.instance_listed === 1}<span class="ks-badge ok">{T("in_koha_list")}</span>{:else if s.instance_listed === 0}<span class="ks-badge stop">{T("not_in_koha_list")}</span>{/if}
            </p>
            <p>{T("ask_admin")}</p>
            <div class="cmd">
              <button type="button" class="ks-btn small" onclick={() => copy("setup", setup.setup_commands)}>{copied === "setup" ? T("copied") : T("copy")}</button>
              <pre tabindex="0">{setup.setup_commands}</pre>
            </div>
            <p class="ks-sub">{T("then_check")}</p>
          {:else}
            <p class="ks-inline script">
              <button type="button" class="ks-btn small" aria-expanded={script} onclick={() => (script = !script)}>{script ? T("script_hide") : T("script_show")}</button>
              {#if s.live?.needs_apache_lines}<span class="ks-sub">{T("script_again")}</span>{/if}
            </p>
            {#if script}
              <p>{T("ask_admin")}</p>
              <div class="cmd">
                <button type="button" class="ks-btn small" onclick={() => copy("setup", setup.setup_commands)}>{copied === "setup" ? T("copied") : T("copy")}</button>
                <pre tabindex="0">{setup.setup_commands}</pre>
              </div>
            {/if}
          {/if}
        </div>
      </li>

      <li class:done={s.live?.mode === "enforce"}>
        <div class="mark" aria-hidden="true">{s.live?.mode === "enforce" ? "✓" : "3"}</div>
        <div class="body">
          <h3>{T("step_watch")}</h3>
          <p>{T("step_watch_text")}</p>
        </div>
      </li>
    </ol>
  </div>

  <div class="ks-card">
    <div class="ks-card-head"><h2>{T("versions")}</h2></div>
    <table class="ks-table">
      <tbody>
        <tr><td>{T("v_plugin")}</td><td>{setup.plugin_version || version}</td></tr>
        <tr><td>{T("v_bundled")}</td><td>{s.bundled_version ?? T("none_for_server")}</td></tr>
        <tr><td>{T("v_installed")}</td><td>{s.installed_version ?? T("not_installed")}</td></tr>
        <tr><td>{T("v_running")}</td><td>{s.running ? (s.running_version ?? T("unknown")) : T("not_running")}</td></tr>
      </tbody>
    </table>
    <div class="ks-inline" style="margin-top:14px">
      {#if needsUpdate && !setup.updating}
        <button type="button" class="ks-btn primary" disabled={busy !== ""} onclick={deploy}>{busy === "deploy" ? T("updating") : T("update_to", { version: s.bundled_version })}</button>
      {/if}
      {#if s.running && !setup.updating}
        <button type="button" class="ks-btn" disabled={busy !== ""} onclick={restart}>{busy === "restart" ? T("restarting") : T("restart")}</button>
      {/if}
      {#if s.previous_version}
        <button type="button" class="ks-btn" disabled={busy !== ""} onclick={rollback}>{busy === "rollback" ? T("going_back") : T("go_back_to", { version: s.previous_version })}</button>
      {/if}
    </div>
    {#if setup.updating}
      <p class="ks-note good" role="status" style="margin-top:12px">{T("gk_updating", { version: s.installed_version })}</p>
    {:else if runningOld}
      <p class="ks-note warn" style="margin-top:12px">{T("running_old", { installed: s.installed_version, running: s.running_version })} {T("choose_restart")}</p>
    {/if}
    <p class="ks-sub" style="margin-top:12px">{T("updates_note")}</p>
  </div>

  <div class="ks-card emergency">
    <div class="ks-card-head">
      <h2>{T("locked_out")} <Help text={T("locked_out_help")} /></h2>
      <button type="button" class="ks-btn small" onclick={() => copy("emergency", setup.emergency_commands)}>{copied === "emergency" ? T("copied") : T("copy")}</button>
    </div>
    <p>{T("locked_out_text")}</p>
    <div class="cmd"><pre tabindex="0">{setup.emergency_commands}</pre></div>
  </div>

  <div class="ks-card">
    <div class="ks-card-head">
      <h2>{T("removing")}</h2>
      <button type="button" class="ks-btn" onclick={() => (showRemoval = !showRemoval)} aria-expanded={showRemoval}>{showRemoval ? T("hide") : T("show_removal")}</button>
    </div>
    {#if showRemoval}
      <p>{T("removal_text")}</p>
      <div class="cmd">
        <button type="button" class="ks-btn small" onclick={() => copy("remove", setup.removal_commands)}>{copied === "remove" ? T("copied") : T("copy")}</button>
        <pre tabindex="0">{setup.removal_commands}</pre>
      </div>
    {:else}
      <p class="ks-sub">{T("removal_note")}</p>
    {/if}
  </div>
{/if}

<style>
  .script { margin-top: 10px !important; }
  .guides { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }
  .emergency { border-color: #f0c4b9; }
  .target { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-weight: 600; }
  .steps { list-style: none; margin: 0; padding: 0; }
  .steps > li { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 14px; padding: 16px 0; border-top: 1px solid var(--ks-line); }
  .steps > li:first-child { border-top: 0; }
  .mark { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 14px; background: var(--ks-bg); border: 1px solid var(--ks-line-strong); color: var(--ks-muted); }
  .done .mark { background: var(--ks-accent); border-color: var(--ks-accent); color: #fff; }
  .body { display: grid; gap: 8px; justify-items: start; min-width: 0; }
  .body h3 { font-size: 15px; display: flex; align-items: center; }
  .bad { color: var(--ks-stop); font-weight: 600; }
  .checks { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .checks li { padding-left: 22px; position: relative; color: var(--ks-stop); }
  .checks li::before { content: "\2715"; position: absolute; left: 2px; font-weight: 700; }
  .checks li.ok { color: var(--ks-ink); }
  .checks li.ok::before { content: "\2713"; color: var(--ks-accent); }
  .checks li.unknown { color: var(--ks-muted); }
  .checks li.unknown::before { content: "?"; }
  /* Long command lines wrap instead of widening the page, and the Copy
     button stays pinned to the box's top right corner, never off-screen. */
  .cmd { position: relative; width: 100%; max-width: 100%; min-width: 0; box-sizing: border-box; }
  .cmd .ks-btn { position: absolute; top: 8px; right: 8px; z-index: 1; }
  .cmd pre {
    margin: 0; padding: 14px 96px 14px 16px; max-height: 300px; overflow: auto; background: #17211f; color: #e6efec; border: 0;
    border-radius: 8px; font: 12.5px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; tab-size: 2;
    white-space: pre-wrap; overflow-wrap: anywhere; word-break: normal; max-width: 100%; box-sizing: border-box;
  }
  .cmd pre:focus-visible { outline: 2px solid var(--ks-accent); outline-offset: 2px; }
</style>
