// ../../packages/protocol/dist/version.js
var PROVIDER_GLOBAL = "claude";

// ../../packages/protocol/dist/errors.js
var BYOPErrorCode = {
  /** User rejected the connect/consent request. (≈ 4001) */
  USER_REJECTED: 4001,
  /** Origin is not connected / has no grant for this method. (≈ 4100) */
  UNAUTHORIZED: 4100,
  /** Method exists but the origin's scope doesn't cover it (model/tool not granted). */
  SCOPE_EXCEEDED: 4110,
  /** A per-action write consent was denied by the user. */
  CONSENT_DENIED: 4120,
  /** Budget or rate limit hit (tokens/day or calls/min). */
  BUDGET_EXCEEDED: 4290,
  /** Unknown method. (≈ 4200) */
  UNSUPPORTED_METHOD: 4200,
  /** Bad params. (≈ -32602) */
  INVALID_PARAMS: -32602,
  /** The sidekick daemon is not installed / not reachable. The SDK maps this to its
   *  "install the sidekick" fallback. */
  PROVIDER_UNAVAILABLE: 4900,
  /** Backend error (model/tool failed for a non-policy reason). */
  BACKEND_ERROR: 4500
};

// ../../packages/sdk/dist/connect-chip.js
var STYLE = `
:host { all: initial; }
* { box-sizing: border-box; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; }
.chip, .btn { display: inline-flex; align-items: center; gap: 9px; cursor: pointer; border: 0;
  font-size: 13px; font-weight: 600; line-height: 1; border-radius: 10px; }
/* The canonical connect lockup \u2014 the SAME mark + wordmark on every wrapp, so users recognize
   "Connect Switchboard" the way they knew the MetaMask button. Dark pill, lime glyph, locked in
   the shadow root so a host app can't restyle it away. */
.btn { padding: 9px 15px 9px 11px; background: #12151C; color: #E8EDF4; border: 1px solid #2C3444; }
.btn.connect:hover { background: #161B24; border-color: #3A4A18; }
.btn.get { color: #C3CAD6; border-color: #262C38; }
.btn.get:hover { color: #E8EDF4; border-color: #3A4353; }
.btn .arr { color: #6E7C90; font-weight: 500; margin-left: -2px; }
/* The Switchboard mark: lime rounded square with the top-right notch (matches the side-panel brand).
   Muted to slate when the sidekick isn't installed yet \u2014 the mark "lights up" once you can connect. */
.glyph { position: relative; width: 16px; height: 16px; border-radius: 5px; background: #C8F250;
  box-shadow: 0 0 12px rgba(200,242,80,.45); flex: none; }
.glyph::after { content: ""; position: absolute; top: 4px; right: 4px; width: 4px; height: 4px;
  border-radius: 50%; background: #0A0C10; }
.btn.get .glyph { background: #6E7C90; box-shadow: none; }
.wrap { position: relative; display: inline-block; }
.chip { background: #1A1F29; border: 1px solid #262C38; padding: 6px 10px 6px 7px; color: #E8EDF4; }
.chip:hover { border-color: #3A4353; }
.av { width: 26px; height: 26px; border-radius: 7px; background: #C8F250; color: #0A0C10; display: grid;
  place-items: center; font-weight: 700; font-size: 12px; overflow: hidden; flex: none; }
.av img { width: 100%; height: 100%; object-fit: cover; }
.who { display: flex; flex-direction: column; gap: 3px; min-width: 0; text-align: left; }
.who .hi { font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.who .proj { font-size: 10.5px; font-weight: 500; color: #99A3B7; white-space: nowrap; }
.caret { color: #6E7C90; font-size: 9px; margin-left: 2px; }
.menu { position: absolute; top: calc(100% + 6px); right: 0; z-index: 2147483000; width: 232px;
  background: #1A1F29; border: 1px solid #262C38; border-radius: 12px; padding: 7px;
  box-shadow: 0 18px 40px -20px rgba(0,0,0,.7); }
.menu .lbl { padding: 8px 10px 6px; font-size: 10px; font-weight: 600; letter-spacing: .06em;
  text-transform: uppercase; color: #6E7C90; }
.menu .proj-row { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: 8px;
  background: #20262F; cursor: pointer; border: 0; width: 100%; color: #E8EDF4; font-size: 13px; font-weight: 600; }
.menu .proj-row:hover { background: #262d38; }
.menu .proj-row .go { margin-left: auto; color: #C8F250; font-size: 11px; font-weight: 600; }
.menu .sep { height: 1px; background: #262C38; margin: 6px 4px; }
.menu .item { display: block; width: 100%; text-align: left; padding: 8px 10px; border: 0; border-radius: 8px;
  background: transparent; color: #B4BECE; font-size: 13px; font-weight: 500; cursor: pointer; }
.menu .item:hover { background: #20262F; color: #E8EDF4; }
.menu .foot { padding: 8px 10px 4px; font-size: 11px; font-weight: 500; color: #6E7C90; line-height: 1.4; }
`;
function mountConnect(target, opts = {}) {
  const installUrl = opts.installUrl ?? "https://thelastprompt.ai/switchboard/";
  const host = document.createElement("div");
  host.style.display = "inline-block";
  const root = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = STYLE;
  root.append(style);
  const mount = document.createElement("div");
  root.append(mount);
  target.append(host);
  let state = { kind: "booting" };
  let menuOpen = false;
  let destroyed = false;
  let relay2 = null;
  let seq = 0;
  let wasConnected = false;
  let sessionDisconnected = false;
  const onDocClick = (e) => {
    if (menuOpen && !host.contains(e.target)) {
      menuOpen = false;
      render();
    }
  };
  document.addEventListener("click", onDocClick);
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls)
      n.className = cls;
    if (text != null)
      n.textContent = text;
    return n;
  }
  async function refresh() {
    const my = ++seq;
    const r = await whenRelayReady(2500, { installUrl });
    if (destroyed || my !== seq)
      return;
    if (!(r instanceof Relay)) {
      state = { kind: "not-installed", installUrl };
      return render();
    }
    relay2 = r;
    subscribe(r);
    const grant = sessionDisconnected ? null : await r.permissions().catch(() => null);
    if (destroyed || my !== seq)
      return;
    if (!grant) {
      state = { kind: "disconnected", relay: r };
      emitTransition(false);
      return render();
    }
    const wantsContext = opts.context !== "none";
    const [user, project] = await Promise.all([
      r.identity(),
      wantsContext ? r.context.active().catch(() => null) : Promise.resolve(null)
    ]);
    if (destroyed || my !== seq)
      return;
    state = { kind: "connected", relay: r, user, project };
    emitTransition(true);
    render();
  }
  function emitTransition(connected) {
    if (connected === wasConnected)
      return;
    wasConnected = connected;
    if (connected && relay2)
      opts.onConnect?.(relay2);
    else if (!connected)
      opts.onDisconnect?.();
  }
  let subscribed = false;
  function subscribe(r) {
    if (subscribed)
      return;
    subscribed = true;
    r.on("permissionsChanged", () => {
      void refresh();
    });
    r.on("disconnect", () => {
      void refresh();
    });
  }
  async function doConnect() {
    if (!relay2)
      return;
    try {
      sessionDisconnected = false;
      await relay2.connect(opts.scope);
      await refresh();
    } catch {
    }
  }
  async function doPick() {
    if (!relay2)
      return;
    menuOpen = false;
    render();
    const project = await relay2.context.pick().catch(() => null);
    opts.onProjectChange?.(project);
    await refresh();
  }
  async function doDisconnect() {
    if (!relay2)
      return;
    menuOpen = false;
    sessionDisconnected = true;
    await relay2.disconnect().catch(() => {
    });
    await refresh();
  }
  function render() {
    if (destroyed)
      return;
    mount.textContent = "";
    if (state.kind === "booting")
      return;
    if (state.kind === "not-installed") {
      const b = el("button", "btn get");
      b.append(el("span", "glyph"), el("span", void 0, "Get Switchboard"), el("span", "arr", "\u2197"));
      b.onclick = () => window.open(state.kind === "not-installed" ? state.installUrl : installUrl, "_blank", "noopener");
      mount.append(b);
      return;
    }
    if (state.kind === "disconnected") {
      const b = el("button", "btn connect");
      b.append(el("span", "glyph"), el("span", void 0, "Connect Switchboard"));
      b.onclick = doConnect;
      mount.append(b);
      return;
    }
    const { user, project } = state;
    const rawName = user?.name?.trim();
    const collides = !!rawName && !!project?.name && rawName.toLowerCase() === project.name.toLowerCase();
    const name = !rawName || collides ? "there" : rawName;
    const wrap = el("div", "wrap");
    const chip = el("button", "chip");
    const av = el("div", "av");
    if (user?.avatar) {
      const img = el("img");
      img.src = user.avatar;
      img.alt = name;
      av.append(img);
    } else
      av.textContent = name.charAt(0).toUpperCase();
    const wantsContext = opts.context !== "none";
    const who = el("div", "who");
    who.append(el("div", "hi", `Hi ${name}`));
    who.append(el("div", "proj", wantsContext ? project ? project.name : "No context lent" : "Connected"));
    chip.append(av, who, el("span", "caret", "\u25BE"));
    chip.onclick = (e) => {
      e.stopPropagation();
      menuOpen = !menuOpen;
      render();
    };
    wrap.append(chip);
    if (menuOpen) {
      const menu = el("div", "menu");
      if (wantsContext) {
        menu.append(el("div", "lbl", "Working on"));
        const row = el("button", "proj-row");
        row.append(el("span", void 0, project ? project.name : "Choose a context"));
        row.append(el("span", "go", project ? "Switch \u25B8" : "Choose \u25B8"));
        row.onclick = doPick;
        menu.append(row, el("div", "sep"));
      }
      const dc = el("button", "item", "Disconnect this app");
      dc.onclick = doDisconnect;
      menu.append(dc);
      menu.append(el("div", "foot", "Connectors, budgets & activity live in the Switchboard toolbar panel."));
      wrap.append(menu);
    }
    mount.append(wrap);
  }
  render();
  void refresh();
  return {
    refresh: () => void refresh(),
    destroy: () => {
      destroyed = true;
      document.removeEventListener("click", onDocClick);
      host.remove();
    }
  };
}

// ../../packages/sdk/dist/index.js
var Relay = class {
  provider;
  constructor(provider) {
    this.provider = provider;
  }
  get version() {
    return this.provider.version;
  }
  capabilities() {
    return this.provider.request({ method: "claude_capabilities" });
  }
  connect(scope) {
    return this.provider.request({ method: "claude_connect", params: scope });
  }
  /** Drop this app's connection for the current page session. The grant persists (a later connect()
   *  won't reprompt) — this is "disconnect from this tab", not "revoke". Full revoke lives in the panel. */
  disconnect() {
    return this.provider.request({ method: "claude_disconnect" });
  }
  permissions() {
    return this.provider.request({ method: "claude_permissions" });
  }
  /** The paired user's public identity (name/avatar), or null if unavailable. Convenience over
   *  capabilities().user — what the connect chip greets with ("Hi Sameep"). */
  identity() {
    return this.capabilities().then((c) => c.user ?? null).catch(() => null);
  }
  /** Synthesize speech ON-DEVICE via a local model/engine (no cloud, no connector, no credits).
   *  Returns audio as a playable data: URL, or null if no local TTS is available.
   *
   *    const clip = await relay.speak("hey, it's Maya");
   *    if (clip) new Audio(clip.audio).play();
   */
  speak(text, opts) {
    return this.provider.request({ method: "claude_speak", params: { text, voice: opts?.voice } }).catch(() => null);
  }
  listTools() {
    return this.provider.request({ method: "claude_listTools" }).then((r) => r.tools);
  }
  callTool(name, args) {
    const call = { name, arguments: args };
    return this.provider.request({ method: "claude_callTool", params: call });
  }
  complete(params) {
    return this.provider.request({ method: "claude_complete", params });
  }
  /** Streamed completion as an async iterator of deltas. Ends after a `done`/`error` delta. */
  async *stream(params) {
    const { streamId } = await this.provider.request({ method: "claude_stream", params });
    const queue = [];
    let notify = null;
    let ended = false;
    const handler = (payload) => {
      const p = payload;
      if (p.streamId !== streamId)
        return;
      queue.push(p);
      if (p.type === "done" || p.type === "error")
        ended = true;
      notify?.();
    };
    this.provider.on("delta", handler);
    try {
      while (true) {
        if (queue.length === 0) {
          if (ended)
            break;
          await new Promise((r) => notify = r);
          notify = null;
          continue;
        }
        yield queue.shift();
      }
    } finally {
      this.provider.removeListener("delta", handler);
    }
  }
  on(event, handler) {
    this.provider.on(event, handler);
  }
  /**
   * Per-origin local storage — a private on-disk key/value store for this app, plus `bind` to point
   * it at a real folder the user picks. Values are opaque strings (store JSON). Isolated per origin;
   * reads are free, writes need the site not to be read-only, and `bind` prompts for the exact path.
   *
   *   await relay.storage.set("workspace", JSON.stringify(data));
   *   const raw = await relay.storage.get("workspace");
   *   await relay.storage.bind("~/Documents/Projects/brandbrain/.data"); // existing files appear as records
   */
  get storage() {
    const req = (params) => this.provider.request({ method: "claude_storage", params });
    return {
      get: (key) => req({ op: "get", key }).then((r) => r.value ?? null),
      set: (key, value) => req({ op: "set", key, value }).then(() => void 0),
      delete: (key) => req({ op: "delete", key }).then((r) => r.ok),
      list: () => req({ op: "list" }).then((r) => r.keys ?? []),
      info: () => req({ op: "info" }).then((r) => r.info),
      /** Point this app's store at a real folder (triggers a path-consent click). */
      bind: (path) => req({ op: "bind", path }).then((r) => r.info)
    };
  }
  /**
   * Shared, cross-app context — your portable brand knowledge. Publish a whole context; read the one
   * the user selected for this app; or open the picker. Selection happens in the side panel, so an
   * app only ever receives the context the user chose to lend it — never the whole library.
   *
   *   await relay.context.publish({ name: "Aamras", kind: "brand", data: brand });
   *   const active = await relay.context.active();   // the brand the user loaded for this app, or null
   */
  get context() {
    const req = (params) => this.provider.request({ method: "claude_context", params });
    return {
      publish: (context) => req({ op: "publish", context }).then((r) => r.id),
      list: () => req({ op: "list" }).then((r) => r.contexts ?? []),
      active: () => req({ op: "active" }).then((r) => r.context ?? null),
      pick: () => req({ op: "pick" }).then((r) => r.context ?? null)
    };
  }
};
var DEFAULT_INSTALL_URL = "https://thelastprompt.ai/switchboard/";
function getRelay(opts) {
  const provider = globalThis[PROVIDER_GLOBAL];
  if (provider?.isRelay)
    return new Relay(provider);
  return { installed: false, installUrl: opts?.installUrl ?? DEFAULT_INSTALL_URL };
}
function whenRelayReady(timeoutMs = 3e3, opts) {
  const now = getRelay(opts);
  if (now instanceof Relay)
    return Promise.resolve(now);
  return new Promise((resolve) => {
    const onInit = () => {
      cleanup();
      resolve(getRelay(opts));
    };
    const timer = setTimeout(() => {
      cleanup();
      resolve({ installed: false, installUrl: opts?.installUrl ?? DEFAULT_INSTALL_URL });
    }, timeoutMs);
    function cleanup() {
      clearTimeout(timer);
      window.removeEventListener(`${PROVIDER_GLOBAL}#initialized`, onInit);
    }
    window.addEventListener(`${PROVIDER_GLOBAL}#initialized`, onInit);
  });
}

// src/cartridge.js
var $ = (id) => document.getElementById(id);
var SHELF_KEY = "cartridge:shelf";
var INSTALL_URL = "https://thelastprompt.ai/switchboard/";
var relay = null;
var cart = null;
var generating = false;
var cancelled = false;
var GENRES = ["platformer", "shooter", "puzzle", "arcade", "racer", "snake-like", "breakout", "dodge-em-up"];
var VIBES = ["neon", "retro pixel", "mono CRT", "pastel", "vaporwave"];
var DIFFS = ["chill", "normal", "brutal"];
var picked = { genre: "arcade", vibe: "neon", diff: "normal" };
function seg(mountId, options, key) {
  const mount = $(mountId);
  options.forEach((opt) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = opt;
    if (opt === picked[key]) b.classList.add("on");
    b.addEventListener("click", () => {
      picked[key] = opt;
      mount.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    });
    mount.append(b);
  });
}
seg("f-genre", GENRES, "genre");
seg("f-vibe", VIBES, "vibe");
seg("f-diff", DIFFS, "diff");
var DICE = [
  { idea: "a tiny ninja dodges shuriken storms and steals lanterns", genre: "dodge-em-up", vibe: "neon", twist: "each lantern makes the night darker" },
  { idea: "a grumpy cloud rains on parades to score points", genre: "arcade", vibe: "pastel", twist: "umbrellas fight back" },
  { idea: "a moth racing toward streetlights without burning up", genre: "racer", vibe: "mono CRT", twist: "light heals AND hurts" },
  { idea: "stack runaway sushi into the tallest tower", genre: "arcade", vibe: "retro pixel", twist: "wasabi blocks are bouncy" },
  { idea: "a ghost vacuuming souls in a haunted office", genre: "snake-like", vibe: "vaporwave", twist: "grow too long and doors close" },
  { idea: "defend the last coffee machine from monday meetings", genre: "shooter", vibe: "neon", twist: "bosses send calendar invites" },
  { idea: "a penguin breaks icebergs to surf the fastest melt", genre: "breakout", vibe: "pastel", twist: "the paddle is a narwhal" },
  { idea: "escape a collapsing synthwave grid on a light-cycle", genre: "racer", vibe: "vaporwave", twist: "your own trail is lava" }
];
$("dice").addEventListener("click", () => {
  const d = DICE[Math.floor(Math.random() * DICE.length)];
  $("f-idea").value = d.idea;
  $("f-twist").value = d.twist;
  picked.genre = d.genre;
  picked.vibe = d.vibe;
  $("f-genre").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.textContent === d.genre));
  $("f-vibe").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.textContent === d.vibe));
});
mountConnect($("chip-dock"), {
  context: "none",
  // no brand need — identity-only chip, no "working on" project
  scope: { models: ["sonnet"], reason: "Cartridge \u2014 generate playable mini-games on your own Claude." },
  installUrl: INSTALL_URL,
  onConnect: (r) => {
    relay = r;
    reflectConn();
  },
  onDisconnect: () => {
    relay = null;
    reflectConn();
  }
});
(async () => {
  const r = await whenRelayReady(2e3, { installUrl: INSTALL_URL });
  if (r && "connect" in r) {
    const grant = await r.permissions().catch(() => null);
    if (grant) relay = r;
  }
  reflectConn();
})();
function reflectConn() {
  const on = !!relay;
  $("go").disabled = !on || generating;
  $("remix").disabled = !on || generating;
  $("conn-hint").innerHTML = on ? "runs on <b>your</b> Claude \u2014 the operator pays nothing" : "connect Switchboard (top right) to power the forge with your own Claude";
}
reflectConn();
var SYSTEM = `You are Cartridge, an expert arcade game developer. You produce COMPLETE, self-contained HTML5 games in a SINGLE file.

Hard requirements \u2014 every one matters:
- ONE complete html document: inline <style> and <script>, canvas-based (2D context), no external URLs of any kind (no CDNs, fonts, images, audio files \u2014 draw everything with canvas, synthesize any sound with WebAudio).
- Playable immediately: game starts on first key/tap after a brief title screen showing the controls.
- Controls: keyboard (arrows/WASD + space) AND touch (tap/drag) \u2014 both must work.
- Core loop: requestAnimationFrame, delta-time based movement, score displayed, lose/win state with a "play again" that fully resets.
- Juice: particles, hit flashes, subtle screen shake, a little WebAudio blip on events. Small file, big feel.
- The page must never scroll; the canvas scales to fit the window (letterboxed) and stays crisp.
- No console errors. No TODOs. No placeholder art comments \u2014 finished code only.
- Keep it TIGHT: one perfect mechanic beats three rough ones. Target under ~350 lines / ~12kb \u2014 ship the smallest game that feels great.

Respond with ONLY the html document. No prose, no markdown fences.`;
function buildPrompt() {
  const idea = $("f-idea").value.trim() || "an original tiny arcade game";
  const twist = $("f-twist").value.trim();
  return [
    `Make this game: ${idea}`,
    `Genre: ${picked.genre}. Difficulty: ${picked.diff}.`,
    `Art direction: ${picked.vibe} \u2014 commit to it fully in the palette, glow, and typography.`,
    twist ? `Signature twist (make it central to the design): ${twist}` : "",
    `Also choose a punchy 1-3 word arcade TITLE for it and put it in the <title> tag and on the title screen.`
  ].filter(Boolean).join("\n");
}
var GEN_LINES = ["WIRING THE PHYSICS\u2026", "PAINTING THE SPRITES\u2026", "TUNING THE DIFFICULTY\u2026", "SYNTHESIZING BLIPS\u2026", "ADDING THE JUICE\u2026", "PRESSING THE CARTRIDGE\u2026"];
var genLineTimer = null;
function setGenerating(on) {
  generating = on;
  $("genbox").hidden = !on;
  $("go").disabled = on || !relay;
  $("remix").disabled = on || !relay;
  if (on) {
    let i = 0;
    $("gen-line").textContent = GEN_LINES[0];
    genLineTimer = setInterval(() => {
      i = (i + 1) % GEN_LINES.length;
      $("gen-line").textContent = GEN_LINES[i];
    }, 2600);
  } else {
    clearInterval(genLineTimer);
  }
}
function extractHtml(text) {
  let t = String(text).replace(/```(?:html)?/gi, "").trim();
  const start = t.search(/<!doctype html|<html[\s>]/i);
  const end = t.lastIndexOf("</html>");
  if (start === -1 || end === -1 || end <= start) return null;
  return t.slice(start, end + "</html>".length);
}
function titleOf(html, fallback) {
  const m = /<title>([^<]{1,60})<\/title>/i.exec(html);
  return m && m[1].trim() || fallback;
}
async function runStream(prompt, { fresh }) {
  if (!relay || generating) return;
  cancelled = false;
  setGenerating(true);
  $("errbox").hidden = true;
  const rain = $("code-rain");
  rain.textContent = "";
  let text = "";
  let usedModel = "sonnet";
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const params = { prompt, system: SYSTEM, maxTokens: 16e3, effort: "low" };
        if (usedModel) params.model = usedModel;
        for await (const d of relay.stream(params)) {
          if (cancelled) break;
          if (d.type === "text") {
            text += d.text;
            const tail = text.split("\n").slice(-14).join("\n");
            rain.textContent = tail;
            $("gen-meta").textContent = (text.length / 1024).toFixed(1) + " kb";
          } else if (d.type === "error") {
            throw Object.assign(new Error(d.error?.message || "stream error"), { code: d.error?.code });
          }
        }
        break;
      } catch (err) {
        if (err?.code === BYOPErrorCode.SCOPE_EXCEEDED && usedModel) {
          usedModel = null;
          text = "";
          continue;
        }
        throw err;
      }
    }
    if (cancelled) return;
    const html = extractHtml(text);
    if (!html) throw new Error("the model didn't return a complete game \u2014 try GENERATE again (it usually lands on the second pull)");
    if (fresh) {
      cart = {
        id: "c_" + Date.now().toString(36),
        title: titleOf(html, ($("f-idea").value.trim() || "untitled").slice(0, 28)),
        html,
        version: 1,
        meta: { ...picked, idea: $("f-idea").value.trim(), twist: $("f-twist").value.trim() }
      };
    } else {
      cart.html = html;
      cart.version += 1;
      cart.title = titleOf(html, cart.title);
    }
    boot();
  } catch (err) {
    showError(err);
  } finally {
    setGenerating(false);
  }
}
function showError(err) {
  const box = $("errbox");
  box.hidden = false;
  const code = err?.code;
  let head, body;
  if (code === BYOPErrorCode.USER_REJECTED || code === 4001) {
    head = "Not connected.";
    body = "Connect Switchboard (top right) when you're ready \u2014 nothing runs without your say-so.";
  } else if (code === BYOPErrorCode.BUDGET_EXCEEDED || code === 4290) {
    head = "Budget cap reached.";
    body = "This app hit the daily token budget you granted it. Raise it in the Switchboard panel, or come back tomorrow.";
  } else if (code === BYOPErrorCode.PROVIDER_UNAVAILABLE || code === 4900) {
    head = "Your sidekick is unreachable.";
    body = "Start the Switchboard daemon and try again.";
  } else if (code === BYOPErrorCode.UNAUTHORIZED || code === 4100) {
    head = "Not connected yet.";
    body = "Click the chip (top right) and approve the connect.";
  } else {
    head = "Generation failed.";
    body = String(err?.message || err).slice(0, 240);
  }
  box.textContent = "";
  const b = document.createElement("b");
  b.textContent = head;
  box.append(b, " " + body);
}
$("go").addEventListener("click", () => runStream(buildPrompt(), { fresh: true }));
$("cancel").addEventListener("click", () => {
  cancelled = true;
  setGenerating(false);
});
function boot() {
  $("cabinet").hidden = false;
  $("g-title").textContent = cart.title.toUpperCase();
  $("g-ver").textContent = "v" + cart.version + " \xB7 " + cart.meta.genre + " \xB7 " + cart.meta.vibe;
  $("stage").srcdoc = cart.html;
  $("cabinet").scrollIntoView({ behavior: "smooth", block: "start" });
}
$("restart").addEventListener("click", () => {
  if (cart) $("stage").srcdoc = cart.html;
});
$("remix").addEventListener("click", () => {
  const change = $("remix-in").value.trim();
  if (!change || !cart) return;
  $("remix-in").value = "";
  const prompt = [
    "Here is the current complete game:",
    "```html",
    cart.html,
    "```",
    `Remix it: ${change}`,
    "Keep everything that works; apply the change cleanly. Same hard requirements as before.",
    "Respond with ONLY the full updated html document."
  ].join("\n");
  runStream(prompt, { fresh: false });
});
$("remix-in").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("remix").click();
});
$("download").addEventListener("click", () => {
  if (!cart) return;
  const blob = new Blob([cart.html], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = cart.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".html";
  a.click();
  URL.revokeObjectURL(a.href);
});
var loadShelf = () => {
  try {
    return JSON.parse(localStorage.getItem(SHELF_KEY)) || [];
  } catch {
    return [];
  }
};
var saveShelf = (s) => localStorage.setItem(SHELF_KEY, JSON.stringify(s));
$("save").addEventListener("click", () => {
  if (!cart) return;
  const shelf = loadShelf().filter((c) => c.id !== cart.id);
  shelf.unshift({ ...cart, at: Date.now() });
  saveShelf(shelf.slice(0, 24));
  renderShelf();
});
function renderShelf() {
  const shelf = loadShelf();
  $("shelf-empty").hidden = shelf.length > 0;
  const mount = $("carts");
  mount.textContent = "";
  shelf.forEach((c) => {
    const el = document.createElement("div");
    el.className = "cart";
    const t = document.createElement("div");
    t.className = "ct";
    t.textContent = c.title;
    const m = document.createElement("div");
    m.className = "cm";
    m.textContent = "v" + c.version + " \xB7 " + (c.meta?.genre || "?") + " \xB7 " + new Date(c.at).toLocaleDateString();
    const btns = document.createElement("div");
    btns.className = "cbtns";
    const play = document.createElement("button");
    play.textContent = "\u25B6 play";
    play.addEventListener("click", () => {
      cart = { ...c };
      boot();
    });
    const del = document.createElement("button");
    del.textContent = "\u2715";
    del.className = "del";
    del.addEventListener("click", () => {
      saveShelf(loadShelf().filter((x) => x.id !== c.id));
      renderShelf();
    });
    btns.append(play, del);
    el.append(t, m, btns);
    mount.append(el);
  });
}
renderShelf();
//# sourceMappingURL=cartridge.js.map
