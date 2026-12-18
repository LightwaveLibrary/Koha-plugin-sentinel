<script>
  import { post } from "./lib/api.js";
  import Help from "./lib/Help.svelte";

  let { setup = $bindable(), version = "", reload } = $props();
  let busy = $state("");
  let error = $state("");
  let note = $state("");
  let copied = $state("");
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
  const deploy = () => run("deploy", "/setup/deploy", (r) => `Gatekeeper ${r.version} is installed${r.restarted ? " and running" : ""}.`);
  const rollback = () => run("rollback", "/setup/rollback", (r) => `Went back to gatekeeper ${r.version}.`);
  const restart = () => run("restart", "/setup/restart", () => "The gatekeeper was restarted.");
  async function recheck() { busy = "check"; error = ""; await reload(); busy = ""; }

  async function copy(which, text) {
    try { await navigator.clipboard.writeText(text); copied = which; setTimeout(() => (copied = ""), 2500); }
    catch { error = "Could not copy automatically. Select the text and copy it by hand."; }
  }
</script>

{#if !setup}
  <div class="ks-empty">Checking this server…</div>
{:else}
  {#if error}<div class="ks-note error" style="margin-bottom:14px">{error}</div>{/if}
  {#if note}<div class="ks-note good" style="margin-bottom:14px">{note}</div>{/if}

  <div class="ks-card">
    <div class="ks-card-head">
      <h2>Setup for the "{s.instance}" catalog</h2>
      <button type="button" class="ks-btn" disabled={busy !== ""} onclick={recheck}>{busy === "check" ? "Checking…" : "Check again"}</button>
    </div>
    <p class="ks-sub" style="margin-bottom:6px">Sentinel only ever touches this Koha instance. Other instances on the same server are not affected.</p>

    <ol class="steps">
      <li class:done={s.installed_version}>
        <div class="mark" aria-hidden="true">{s.installed_version ? "✓" : "1"}</div>
        <div class="body">
          <h3>Install the gatekeeper <Help text="The gatekeeper is the small service that does the actual checking. It ships inside this plugin and is copied into this instance's own folder. No administrator access is needed for this step." /></h3>
          {#if !s.arch}
            <p class="bad">This server's processor type is not supported by the bundled gatekeeper.</p>
          {:else if !s.bundled_version}
            <p class="bad">This plugin package does not contain a gatekeeper for this server ({s.arch}).</p>
          {:else if s.installed_version}
            <p>Version {s.installed_version} is installed in <code class="ks-code">{s.state_dir}</code>.</p>
          {:else}
            <p>Not installed yet.</p>
            <button type="button" class="ks-btn primary" disabled={busy !== ""} onclick={deploy}>{busy === "deploy" ? "Installing…" : "Install now"}</button>
          {/if}
        </div>
      </li>

      <li class:done={s.running && s.apache_enabled !== 0}>
        <div class="mark" aria-hidden="true">{s.running && s.apache_enabled !== 0 ? "✓" : "2"}</div>
        <div class="body">
          <h3>Connect it to the web server <Help text="This is the only step that needs a server administrator. It starts the gatekeeper as a service for this instance and tells Apache to send this instance's OPAC visitors through it. It checks Apache's configuration before reloading and undoes itself if the check fails." /></h3>
          <ul class="checks">
            <li class:ok={s.plack_socket}>{s.plack_socket ? "Plack is running for this instance" : "Plack is not running for this instance. Sentinel needs it: koha-plack --enable, then --start."}</li>
            <li class:ok={s.running}>{s.running ? "The gatekeeper service is running" : "The gatekeeper service is not running"}</li>
            <li class:ok={s.apache_enabled === 1} class:unknown={s.apache_enabled == null}>
              {s.apache_enabled === 1 ? "Apache sends OPAC visitors through the gatekeeper" : s.apache_enabled === 0 ? "Apache is not sending OPAC visitors through the gatekeeper yet" : "Koha is not allowed to read Apache's configuration, so this cannot be confirmed from here"}
            </li>
          </ul>
          {#if !(s.running && s.apache_enabled === 1)}
            <p>Ask a server administrator to paste this into a terminal on the Koha server, once:</p>
            <div class="cmd">
              <button type="button" class="ks-btn small" onclick={() => copy("setup", setup.setup_commands)}>{copied === "setup" ? "Copied" : "Copy"}</button>
              <pre tabindex="0">{setup.setup_commands}</pre>
            </div>
            <p class="ks-sub">Then choose "Check again" above.</p>
          {/if}
        </div>
      </li>

      <li class:done={s.live?.mode === "enforce"}>
        <div class="mark" aria-hidden="true">{s.live?.mode === "enforce" ? "✓" : "3"}</div>
        <div class="body">
          <h3>Watch, then protect</h3>
          <p>Sentinel starts in "Watch only". Look at the Live tab for a day or so, add staff networks under Settings if needed, then switch Protection to "Protect".</p>
        </div>
      </li>
    </ol>
  </div>

  <div class="ks-card">
    <div class="ks-card-head"><h2>Versions and updates</h2></div>
    <table class="ks-table">
      <tbody>
        <tr><td>Plugin</td><td>{setup.plugin_version || version}</td></tr>
        <tr><td>Gatekeeper shipped with this plugin</td><td>{s.bundled_version ?? "None for this server"}</td></tr>
        <tr><td>Gatekeeper installed</td><td>{s.installed_version ?? "Not installed"}</td></tr>
        <tr><td>Gatekeeper running</td><td>{s.running ? (s.running_version ?? "Unknown") : "Not running"}</td></tr>
      </tbody>
    </table>
    <div class="ks-inline" style="margin-top:14px">
      {#if needsUpdate}
        <button type="button" class="ks-btn primary" disabled={busy !== ""} onclick={deploy}>{busy === "deploy" ? "Updating…" : `Update gatekeeper to ${s.bundled_version}`}</button>
      {/if}
      {#if s.running}
        <button type="button" class="ks-btn" disabled={busy !== ""} onclick={restart}>{busy === "restart" ? "Restarting…" : "Restart gatekeeper"}</button>
      {/if}
      {#if s.previous_version}
        <button type="button" class="ks-btn" disabled={busy !== ""} onclick={rollback}>{busy === "rollback" ? "Going back…" : `Go back to ${s.previous_version}`}</button>
      {/if}
    </div>
    {#if runningOld}
      <p class="ks-note warn" style="margin-top:12px">Version {s.installed_version} is installed but {s.running_version} is still running. Choose "Restart gatekeeper".</p>
    {/if}
    <p class="ks-sub" style="margin-top:12px">Updating the plugin in Koha updates the gatekeeper too, and restarts it by itself. No administrator access is needed for updates.</p>
  </div>

  <div class="ks-card emergency">
    <div class="ks-card-head">
      <h2>Locked out? <Help text="Settings that would lock readers out are refused when you save, so this should never be needed. It is here as a last resort, for example if the OPAC stops answering after a change. The staff interface never goes through Sentinel, so this page always stays reachable." /></h2>
      <button type="button" class="ks-btn small" onclick={() => copy("emergency", setup.emergency_commands)}>{copied === "emergency" ? "Copied" : "Copy"}</button>
    </div>
    <p>If the OPAC becomes unreachable because of Sentinel, a server administrator can paste the first command to switch protection off at once. The second line takes Sentinel out of the web server completely, if that is ever needed. Switch it back on from Settings when the problem is fixed.</p>
    <div class="cmd"><pre tabindex="0">{setup.emergency_commands}</pre></div>
  </div>

  <div class="ks-card">
    <div class="ks-card-head">
      <h2>Removing Sentinel</h2>
      <button type="button" class="ks-btn" onclick={() => (showRemoval = !showRemoval)} aria-expanded={showRemoval}>{showRemoval ? "Hide" : "Show removal steps"}</button>
    </div>
    {#if showRemoval}
      <p>A server administrator pastes this to take the gatekeeper out of the path and stop its service. The OPAC goes back to exactly how it was served before.</p>
      <div class="cmd">
        <button type="button" class="ks-btn small" onclick={() => copy("remove", setup.removal_commands)}>{copied === "remove" ? "Copied" : "Copy"}</button>
        <pre tabindex="0">{setup.removal_commands}</pre>
      </div>
    {:else}
      <p class="ks-sub">Uninstalling the plugin alone does not change the web server. Use these steps first.</p>
    {/if}
  </div>
{/if}

<style>
  .emergency { border-color: #f0c4b9; }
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
  .checks li::before { content: "✕"; position: absolute; left: 2px; font-weight: 700; }
  .checks li.ok { color: var(--ks-ink); }
  .checks li.ok::before { content: "✓"; color: var(--ks-accent); }
  .checks li.unknown { color: var(--ks-muted); }
  .checks li.unknown::before { content: "?"; }
  .cmd { position: relative; width: 100%; }
  .cmd .ks-btn { position: absolute; top: 8px; right: 8px; }
  .cmd pre {
    margin: 0; padding: 14px 16px; max-height: 300px; overflow: auto; background: #17211f; color: #e6efec; border: 0;
    border-radius: 8px; font: 12.5px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; white-space: pre; tab-size: 2;
  }
  .cmd pre:focus-visible { outline: 2px solid var(--ks-accent); outline-offset: 2px; }
</style>
