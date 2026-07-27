// ../../../../../packages/protocol/dist/version.js
var PROVIDER_GLOBAL = "claude";

// ../../../../../packages/protocol/dist/storage.js
var STORAGE_KEY_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
function isValidStorageKey(key) {
  return typeof key === "string" && STORAGE_KEY_RE.test(key);
}

// ../../../../../packages/protocol/dist/errors.js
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

// ../../../../../packages/sdk/dist/connect-chip.js
function rungFromError(e) {
  if (e?.code !== BYOPErrorCode.PROVIDER_UNAVAILABLE)
    return null;
  return e?.data?.reason === "unpaired" ? { kind: "unpaired" } : { kind: "unreachable" };
}
var CHROME_STORE_URL = "https://chromewebstore.google.com/detail/injmjolmnekmahlnackakiamjepegagb";
var RELAY_DMG_URL = "https://github.com/sameeeeeeep/switchboard/releases/latest/download/Switchboard.dmg";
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
/* Setup-ladder pills (sidekick asleep / unpaired): quiet and informative, never red \u2014 nothing is
   broken. Amber only while the daemon is unreachable; the glyph stays muted until it's reachable. */
.dot { width: 7px; height: 7px; border-radius: 50%; background: #E8B84B; flex: none;
  box-shadow: 0 0 8px rgba(232,184,75,.45); }
.menu .body { padding: 8px 10px 2px; font-size: 12px; font-weight: 500; color: #B4BECE; line-height: 1.45; }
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
  let lastProjectKey;
  let sessionDisconnected = false;
  const onDocClick = (e) => {
    if (menuOpen && !host.contains(e.target)) {
      menuOpen = false;
      render();
    }
  };
  document.addEventListener("click", onDocClick);
  const initEvent = `${PROVIDER_GLOBAL}#initialized`;
  let lateWatching = false;
  const onLateInit = () => {
    lateWatching = false;
    window.removeEventListener(initEvent, onLateInit);
    if (!destroyed)
      void refresh();
  };
  function watchForLateProvider() {
    if (lateWatching || destroyed)
      return;
    lateWatching = true;
    window.addEventListener(initEvent, onLateInit);
  }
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
      watchForLateProvider();
      state = { kind: "not-installed", installUrl };
      return render();
    }
    relay2 = r;
    subscribe(r);
    const h = await r.health();
    if (destroyed || my !== seq)
      return;
    if (h && !h.reachable) {
      state = { kind: "unreachable", appMissing: h.installedHere === false };
      emitTransition(false);
      return render();
    }
    if (h && !h.paired) {
      state = { kind: "unpaired" };
      emitTransition(false);
      return render();
    }
    let permErr = null;
    const grant = sessionDisconnected ? null : await r.permissions().catch((e) => {
      permErr = e;
      return null;
    });
    if (destroyed || my !== seq)
      return;
    if (!grant) {
      const rung = !h ? rungFromError(permErr) : null;
      if (rung) {
        state = rung;
        emitTransition(false);
        return render();
      }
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
    const wasAlreadyConnected = wasConnected;
    state = { kind: "connected", relay: r, user, project };
    emitTransition(true);
    const projKey = project ? project.id ?? project.name : null;
    if (wasAlreadyConnected && lastProjectKey !== void 0 && projKey !== lastProjectKey)
      opts.onProjectChange?.(project);
    lastProjectKey = projKey;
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
    r.on("health", () => {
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
    } catch (e) {
      const err = e;
      if (err?.code !== BYOPErrorCode.PROVIDER_UNAVAILABLE)
        return;
      await refresh();
      if (state.kind === "disconnected") {
        const rung = rungFromError(err);
        if (rung) {
          state = rung;
          emitTransition(false);
          render();
        }
      }
    }
  }
  async function doPick() {
    if (!relay2)
      return;
    menuOpen = false;
    render();
    await relay2.context.pick().catch(() => null);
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
      const url = state.installUrl;
      const wrap2 = el("div", "wrap");
      const b = el("button", "btn get");
      b.append(el("span", "glyph"), el("span", void 0, "Get Switchboard"), el("span", "arr", "\u2197"));
      b.onclick = (e) => {
        e.stopPropagation();
        menuOpen = !menuOpen;
        render();
      };
      wrap2.append(b);
      if (menuOpen) {
        const menu = el("div", "menu");
        menu.append(el("div", "body", "Two parts: the Chrome extension, then Switchboard for Mac."));
        const store = el("button", "item", "1 \xB7 Add to Chrome \u2197");
        store.onclick = () => {
          menuOpen = false;
          render();
          window.open(CHROME_STORE_URL, "_blank", "noopener");
        };
        const guide = el("button", "item", "2 \xB7 Get Switchboard for Mac \u2197");
        guide.onclick = () => {
          menuOpen = false;
          render();
          window.open(url, "_blank", "noopener");
        };
        menu.append(store, guide);
        wrap2.append(menu);
      }
      mount.append(wrap2);
      return;
    }
    if (state.kind === "unreachable") {
      const appMissing = state.appMissing === true;
      const wrap2 = el("div", "wrap");
      const b = el("button", "btn get");
      b.append(el("span", "glyph"), el("span", void 0, appMissing ? "Get Switchboard for Mac" : "Your sidekick is asleep"), el("span", appMissing ? "arr" : "dot", appMissing ? "\u2197" : void 0), ...appMissing ? [] : [el("span", "caret", "\u25BE")]);
      b.onclick = (e) => {
        e.stopPropagation();
        menuOpen = !menuOpen;
        render();
      };
      wrap2.append(b);
      if (menuOpen) {
        const menu = el("div", "menu");
        if (appMissing) {
          menu.append(el("div", "body", "Extension \u2713 \u2014 now the other half: Switchboard, the Mac app that holds your Claude."));
          const dl = el("button", "item", "Download Switchboard.dmg \u2197");
          dl.onclick = () => {
            menuOpen = false;
            render();
            window.open(RELAY_DMG_URL, "_blank", "noopener");
          };
          menu.append(dl, el("div", "sep"));
        } else {
          menu.append(el("div", "body", "Open the Switchboard menubar app to wake it."));
          const retry = el("button", "item", "Retry");
          retry.onclick = () => {
            menuOpen = false;
            render();
            void refresh();
          };
          menu.append(retry, el("div", "sep"));
        }
        const setup = el("button", "item", "New here? Full setup \u2197");
        setup.onclick = () => {
          menuOpen = false;
          render();
          window.open(installUrl, "_blank", "noopener");
        };
        menu.append(setup);
        wrap2.append(menu);
      }
      mount.append(wrap2);
      return;
    }
    if (state.kind === "unpaired") {
      const wrap2 = el("div", "wrap");
      const b = el("button", "btn connect");
      b.append(el("span", "glyph"), el("span", void 0, "Almost there \u2014 pair in the side panel"), el("span", "caret", "\u25BE"));
      b.onclick = (e) => {
        e.stopPropagation();
        menuOpen = !menuOpen;
        render();
      };
      wrap2.append(b);
      if (menuOpen) {
        const menu = el("div", "menu");
        menu.append(el("div", "body", "Click the Switchboard icon in your Chrome toolbar and paste your pairing token."));
        const retry = el("button", "item", "Retry");
        retry.onclick = () => {
          menuOpen = false;
          render();
          void refresh();
        };
        menu.append(retry);
        wrap2.append(menu);
      }
      mount.append(wrap2);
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
      window.removeEventListener(initEvent, onLateInit);
      host.remove();
    }
  };
}

// ../../../../../packages/sdk/dist/index.js
var warnedStorageKeys = /* @__PURE__ */ new Set();
function warnBadStorageKey(key) {
  if (isValidStorageKey(key) || warnedStorageKeys.has(key))
    return;
  warnedStorageKeys.add(key);
  const suggestion = String(key).replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[^A-Za-z0-9]+/, "") || "key";
  console.warn(`[relay.storage] invalid key ${JSON.stringify(key)} \u2014 this write/read WILL be rejected by the daemon and silently do nothing.
  Keys map 1:1 to files (<key>.json) in this origin's folder, so they must match ${STORAGE_KEY_RE}.
  ":" is not allowed (illegal on NTFS; "a:b" is Alternate Data Stream syntax on Windows). Try ${JSON.stringify(suggestion)}.`);
}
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
  /** The setup-ladder snapshot (reachable/paired/connected), answered by the EXTENSION from its
   *  own state — never the daemon — so it resolves fast (<1s) in every degraded state, including
   *  the ones where every other method would hang. Resolves null when the extension is too old to
   *  know `claude_health` (or its worker is unreachable): callers MUST treat null as "unknown"
   *  and fall back to probing permissions() exactly as before — that skew guard is load-bearing
   *  while store users run an older extension against newer app bundles. */
  health() {
    const answer = this.provider.request({ method: "claude_health" }).catch(() => null);
    const timer = new Promise((resolve) => setTimeout(() => resolve(null), 1500));
    return Promise.race([answer, timer]);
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
    const k = (key) => {
      warnBadStorageKey(key);
      return key;
    };
    return {
      get: (key) => req({ op: "get", key: k(key) }).then((r) => r.value ?? null),
      set: (key, value) => req({ op: "set", key: k(key), value }).then(() => void 0),
      delete: (key) => req({ op: "delete", key: k(key) }).then((r) => r.ok),
      list: () => req({ op: "list" }).then((r) => r.keys ?? []),
      info: () => req({ op: "info" }).then((r) => r.info),
      /** Point this app's store at a real folder (triggers a path-consent click). */
      bind: (path) => req({ op: "bind", path }).then((r) => r.info),
      /** Open a NATIVE folder chooser on the daemon's machine (macOS today). The user picking a
       *  folder in an OS dialog that names this origin IS the path consent, so a successful pick
       *  comes back already bound. Resolves undefined on cancel or when no native picker exists —
       *  keep a typed-path `bind` as the fallback UI. */
      pick: (reason) => req({ op: "pick", reason }).then((r) => r.info).catch(() => void 0)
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
      pick: () => req({ op: "pick" }).then((r) => r.context ?? null),
      /** Read ONE context listed via `list()` in full, and make it this app's selection. Needs the
       *  kind granted at connect (ScopeRequest.contextKinds) — powers in-app brand dropdowns. */
      use: (id) => req({ op: "use", id }).then((r) => r.context ?? null)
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

// src/kit/storekey.js
function migrateLocalKey(oldKey, newKey) {
  if (oldKey === newKey) return;
  try {
    if (localStorage.getItem(newKey) !== null) {
      localStorage.removeItem(oldKey);
      return;
    }
    const old = localStorage.getItem(oldKey);
    if (old === null) return;
    localStorage.setItem(newKey, old);
    localStorage.removeItem(oldKey);
  } catch {
  }
}

// src/cartridge.js
var $ = (id) => document.getElementById(id);
var INSTALL_URL = "https://thelastprompt.ai/switchboard/";
var CART_KEY = "cartridge-cart";
var SHELF_KEY = "cartridge-shelf";
var FORM_KEY = "cartridge-form";
var PITCH_KEY = "cartridge-pitches";
migrateLocalKey("cartridge:cart", CART_KEY);
migrateLocalKey("cartridge:shelf", SHELF_KEY);
migrateLocalKey("cartridge:form", FORM_KEY);
migrateLocalKey("cartridge:pitches", PITCH_KEY);
var PITCH_TTL = 24 * 60 * 60 * 1e3;
var relay = null;
var cart = null;
var generating = false;
var runId = 0;
var shelf = [];
var pitchState = null;
var pitching = false;
var hydrated = false;
var div = (cls, text) => {
  const e = document.createElement("div");
  e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
var span = (cls, text) => {
  const e = document.createElement("span");
  e.className = cls;
  e.textContent = text;
  return e;
};
var GENRES = ["platformer", "shooter", "puzzle", "arcade", "racer", "snake-like", "breakout", "dodge-em-up"];
var VIBES = ["neon", "retro pixel", "mono CRT", "pastel", "vaporwave"];
var DIFFS = ["chill", "normal", "brutal"];
var picked = { genre: "arcade", vibe: "neon", diff: "normal", twist: "" };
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
      persistForm();
    });
    mount.append(b);
  });
}
seg("f-genre", GENRES, "genre");
seg("f-vibe", VIBES, "vibe");
seg("f-diff", DIFFS, "diff");
function syncSeg(mountId, value) {
  $(mountId).querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.textContent === value));
}
var DICE = [
  { title: "LANTERN THIEF", idea: "a tiny ninja dodges shuriken storms and steals lanterns", genre: "dodge-em-up", vibe: "neon", twist: "each lantern makes the night darker" },
  { title: "RAIN CHECK", idea: "a grumpy cloud rains on parades to score points", genre: "arcade", vibe: "pastel", twist: "umbrellas fight back" },
  { title: "MOTH RUSH", idea: "a moth racing toward streetlights without burning up", genre: "racer", vibe: "mono CRT", twist: "light heals AND hurts" },
  { title: "SUSHI STACK", idea: "stack runaway sushi into the tallest tower", genre: "arcade", vibe: "retro pixel", twist: "wasabi blocks are bouncy" },
  { title: "GHOST VAC", idea: "a ghost vacuuming souls in a haunted office", genre: "snake-like", vibe: "vaporwave", twist: "grow too long and doors close" },
  { title: "DECAF DOOM", idea: "defend the last coffee machine from monday meetings", genre: "shooter", vibe: "neon", twist: "bosses send calendar invites" },
  { title: "FLOE RIDER", idea: "a penguin breaks icebergs to surf the fastest melt", genre: "breakout", vibe: "pastel", twist: "the paddle is a narwhal" },
  { title: "GRIDLOCK", idea: "escape a collapsing synthwave grid on a light-cycle", genre: "racer", vibe: "vaporwave", twist: "your own trail is lava" }
];
$("dice").addEventListener("click", () => {
  applyPreset(DICE[Math.floor(Math.random() * DICE.length)]);
});
var NO_TWIST = "no twist";
function sampleTwists() {
  const pool = [...new Set(DICE.map((d) => d.twist))].sort(() => Math.random() - 0.5).slice(0, 5);
  return [NO_TWIST, ...pool];
}
function addTwistChip(mount, label, front = false) {
  const b = document.createElement("button");
  b.type = "button";
  const val = label === NO_TWIST ? "" : label;
  b.textContent = label.length > 46 ? label.slice(0, 44) + "\u2026" : label;
  b.dataset.twist = val;
  b.addEventListener("click", () => {
    picked.twist = b.dataset.twist;
    syncTwist();
    persistForm();
  });
  if (front) mount.prepend(b);
  else mount.append(b);
}
function syncTwist() {
  $("f-twist").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.twist === picked.twist));
}
function renderTwistChips(list) {
  const mount = $("f-twist");
  mount.textContent = "";
  const items = [...list];
  if (picked.twist && !items.includes(picked.twist)) items.splice(1, 0, picked.twist);
  items.forEach((t) => addTwistChip(mount, t));
  syncTwist();
}
function selectTwist(twist) {
  picked.twist = String(twist || "").trim();
  const mount = $("f-twist");
  if (picked.twist && ![...mount.querySelectorAll("button")].some((b) => b.dataset.twist === picked.twist)) {
    addTwistChip(mount, picked.twist, true);
  }
  syncTwist();
}
renderTwistChips(sampleTwists());
function applyPreset(p, { keepIdea = false, persist: doPersist = true } = {}) {
  if (!keepIdea && p.idea != null) $("f-idea").value = p.idea;
  if (p.genre && GENRES.includes(p.genre)) {
    picked.genre = p.genre;
    syncSeg("f-genre", p.genre);
  }
  if (p.vibe && VIBES.includes(p.vibe)) {
    picked.vibe = p.vibe;
    syncSeg("f-vibe", p.vibe);
  }
  if (p.diff && DIFFS.includes(p.diff)) {
    picked.diff = p.diff;
    syncSeg("f-diff", p.diff);
  }
  if (p.twist !== void 0) selectTwist(p.twist);
  if (doPersist) persistForm();
}
var lsGet = (key) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : null;
  } catch {
    return null;
  }
};
var lsSet = (key, obj) => {
  try {
    localStorage.setItem(key, JSON.stringify(obj));
    return true;
  } catch {
    return false;
  }
};
function persist(key, obj) {
  lsSet(key, obj);
  if (relay) relay.storage.set(key, JSON.stringify(obj)).catch(() => {
  });
}
var formTimer = null;
function persistForm() {
  clearTimeout(formTimer);
  formTimer = setTimeout(() => {
    persist(FORM_KEY, { at: Date.now(), idea: $("f-idea").value, twist: picked.twist, genre: picked.genre, vibe: picked.vibe, diff: picked.diff });
  }, 400);
}
$("f-idea").addEventListener("input", persistForm);
function applyForm(f) {
  if (!f) return;
  if (typeof f.idea === "string") $("f-idea").value = f.idea;
  applyPreset({ genre: f.genre, vibe: f.vibe, diff: f.diff, twist: f.twist }, { keepIdea: true, persist: false });
}
function normEnvelope(key, v) {
  if (!v || typeof v !== "object") return null;
  if (key === SHELF_KEY && Array.isArray(v)) return { at: v[0]?.at || 1, items: v };
  return v;
}
async function adopt(key) {
  const local = normEnvelope(key, lsGet(key));
  let remote = null;
  if (relay) {
    try {
      const s = await relay.storage.get(key);
      if (s) remote = normEnvelope(key, JSON.parse(s));
    } catch {
    }
  }
  const win = (remote?.at || 0) > (local?.at || 0) ? remote : local || remote;
  if (win) {
    if (win !== local) lsSet(key, win);
    if (relay && win !== remote) relay.storage.set(key, JSON.stringify(win)).catch(() => {
    });
  }
  return win;
}
async function restoreFromStorage() {
  const [c, s, f, p] = await Promise.all([adopt(CART_KEY), adopt(SHELF_KEY), adopt(FORM_KEY), adopt(PITCH_KEY)]);
  if (s?.items) {
    shelf = s.items;
    renderShelf();
  }
  if (f) applyForm(f);
  if (p?.pitches) pitchState = p;
  if (c?.cart && (!cart || cart.id !== c.cart.id || cart.version !== c.cart.version)) {
    cart = c.cart;
    boot({ scroll: false, save: false });
  }
  updateSaveBtn();
}
mountConnect($("chip-dock"), {
  scope: {
    models: ["sonnet"],
    // additive + reuse-safe: an older exact-match grant simply won't carry this row, and every
    // context call below is swallowed — behavior degrades to exactly what it was before.
    contextKinds: ["personal", "brand", "project"],
    reason: "Cartridge \u2014 generate playable mini-games on your own Claude."
  },
  installUrl: INSTALL_URL,
  onConnect: (r) => {
    relay = r;
    reflectConn();
    void onRelayLive();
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
    if (grant) {
      relay = r;
      reflectConn();
      void onRelayLive();
      return;
    }
  }
  reflectConn();
})();
async function onRelayLive() {
  if (hydrated) return;
  hydrated = true;
  try {
    await restoreFromStorage();
  } catch {
  }
  void ensurePitches();
}
function reflectConn() {
  const on = !!relay;
  $("go").disabled = !on || generating;
  $("remix").disabled = !on || generating;
  $("pitch-roll").disabled = !on || pitching;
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
  const twist = picked.twist;
  return [
    `Make this game: ${idea}`,
    `Genre: ${picked.genre}. Difficulty: ${picked.diff}.`,
    `Art direction: ${picked.vibe} \u2014 commit to it fully in the palette, glow, and typography.`,
    twist ? `Signature twist (make it central to the design): ${twist}` : "",
    `Also choose a punchy 1-3 word arcade TITLE for it and put it in the <title> tag and on the title screen.`
  ].filter(Boolean).join("\n");
}
async function withModelFallback(run) {
  try {
    return await run("sonnet");
  } catch (err) {
    if (Number(err?.code) === BYOPErrorCode.SCOPE_EXCEEDED) return run(null);
    throw err;
  }
}
var GEN_LINES = ["WIRING THE PHYSICS\u2026", "PAINTING THE SPRITES\u2026", "TUNING THE DIFFICULTY\u2026", "SYNTHESIZING BLIPS\u2026", "ADDING THE JUICE\u2026", "PRESSING THE CARTRIDGE\u2026"];
var genLineTimer = null;
function setGenerating(on) {
  generating = on;
  $("genbox").hidden = !on;
  $("go").disabled = on || !relay;
  $("remix").disabled = on || !relay;
  clearInterval(genLineTimer);
  if (on) {
    $("gen-meta").textContent = "0 kb";
    let i = 0;
    $("gen-line").textContent = GEN_LINES[0];
    genLineTimer = setInterval(() => {
      i = (i + 1) % GEN_LINES.length;
      $("gen-line").textContent = GEN_LINES[i];
    }, 2600);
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
async function runStream(prompt, { fresh, onSuccess } = {}) {
  if (!relay || generating) return;
  const myRun = ++runId;
  setGenerating(true);
  $("errbox").hidden = true;
  const rain = $("code-rain");
  let text = "";
  try {
    await withModelFallback(async (model) => {
      if (myRun !== runId) return;
      text = "";
      rain.textContent = "";
      const params = { prompt, system: SYSTEM, maxTokens: 16e3, effort: "low" };
      if (model) params.model = model;
      for await (const d of relay.stream(params)) {
        if (myRun !== runId) return;
        if (d.type === "text") {
          text += d.text;
          rain.textContent = text.split("\n").slice(-14).join("\n");
          $("gen-meta").textContent = (text.length / 1024).toFixed(1) + " kb";
        } else if (d.type === "error") {
          throw Object.assign(new Error(d.error?.message || "stream error"), { code: d.error?.code });
        }
      }
    });
    if (myRun !== runId) return;
    const html = extractHtml(text);
    if (!html) throw new Error("the model didn't return a complete game \u2014 try GENERATE again (it usually lands on the second pull)");
    if (fresh) {
      cart = {
        id: "c_" + Date.now().toString(36),
        title: titleOf(html, ($("f-idea").value.trim() || "untitled").slice(0, 28)),
        html,
        version: 1,
        meta: { genre: picked.genre, vibe: picked.vibe, diff: picked.diff, idea: $("f-idea").value.trim(), twist: picked.twist }
      };
    } else {
      cart.html = html;
      cart.version += 1;
      cart.title = titleOf(html, cart.title);
      syncShelfEntry();
    }
    boot();
    onSuccess?.();
  } catch (err) {
    if (myRun === runId) showError(err);
  } finally {
    if (myRun === runId) setGenerating(false);
  }
}
function showError(err) {
  const box = $("errbox");
  box.hidden = false;
  const code = Number(err?.code);
  let head, body;
  if (code === BYOPErrorCode.USER_REJECTED) {
    head = "Not connected.";
    body = "Connect Switchboard (top right) when you're ready \u2014 nothing runs without your say-so.";
  } else if (code === BYOPErrorCode.BUDGET_EXCEEDED) {
    head = "Budget cap reached.";
    body = "This app hit the daily token budget you granted it. Raise it in the Switchboard panel, or come back tomorrow.";
  } else if (code === BYOPErrorCode.PROVIDER_UNAVAILABLE) {
    head = "Your sidekick is unreachable.";
    body = "Start the Switchboard daemon and try again.";
  } else if (code === BYOPErrorCode.UNAUTHORIZED) {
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
  runId++;
  setGenerating(false);
});
var PITCH_SYSTEM = "You are Cartridge's attract-mode writer: you pitch tiny HTML5 arcade games people instantly want to play. Punchy, playful, specific \u2014 never generic. Respond with ONLY valid JSON: no prose, no markdown fences.";
function pitchPrompt(ctx) {
  const lines = [
    "Invent 4 wildly different pitches for tiny single-screen arcade games.",
    'Return ONLY a JSON array of exactly 4 objects, each: {"title": "1-3 word arcade title", "idea": "one line \u2014 what you do in the game (max 140 chars)", "twist": "one signature mechanic twist", "genre": one of ' + JSON.stringify(GENRES) + ', "vibe": one of ' + JSON.stringify(VIBES) + ', "recommended": boolean}.',
    "Exactly ONE pitch has recommended:true \u2014 the one you'd fire up first."
  ];
  if (ctx) {
    const gist = typeof ctx.data === "string" ? ctx.data : JSON.stringify(ctx.data ?? "");
    lines.push(`2 of the 4 pitches should playfully star this (add "starring": true on those two): ${ctx.name} (${ctx.kind || "context"}) \u2014 ${gist.slice(0, 300)}`);
  }
  return lines.join("\n");
}
function parsePitches(raw) {
  let t = String(raw ?? "").replace(/```(?:json)?/gi, "").trim();
  const a = t.indexOf("["), b = t.lastIndexOf("]");
  if (a === -1 || b <= a) return null;
  let arr;
  try {
    arr = JSON.parse(t.slice(a, b + 1));
  } catch {
    return null;
  }
  if (!Array.isArray(arr)) return null;
  const clean = arr.filter((p) => p && typeof p === "object" && p.title && p.idea).slice(0, 4).map((p) => ({
    title: String(p.title).slice(0, 40),
    idea: String(p.idea).slice(0, 200),
    twist: String(p.twist || "").slice(0, 160),
    genre: GENRES.includes(p.genre) ? p.genre : "arcade",
    vibe: VIBES.includes(p.vibe) ? p.vibe : "neon",
    recommended: !!p.recommended,
    starring: !!p.starring
  }));
  if (clean.length < 2) return null;
  const ri = clean.findIndex((p) => p.recommended);
  clean.forEach((p, i) => {
    p.recommended = i === (ri === -1 ? 0 : ri);
  });
  return clean;
}
function dicePitches() {
  const pool = [...DICE].sort(() => Math.random() - 0.5).slice(0, 4);
  const star = Math.floor(Math.random() * pool.length);
  return pool.map((d, i) => ({ title: d.title, idea: d.idea, twist: d.twist, genre: d.genre, vibe: d.vibe, recommended: i === star, starring: false }));
}
function reflectPitchUI(loading) {
  $("pitch-roll").disabled = loading || !relay;
  $("pitch-line").hidden = !loading;
  if (loading) {
    $("pitches").hidden = false;
    $("pitch-err").hidden = true;
    const grid = $("pitch-grid");
    grid.textContent = "";
    for (let i = 0; i < 4; i++) grid.append(div("pitch skel"));
  }
}
function renderPitches(pitches) {
  $("pitches").hidden = false;
  $("pitch-err").hidden = true;
  const grid = $("pitch-grid");
  grid.textContent = "";
  const forged = pitchState && pitchState.forged;
  pitches.forEach((p) => {
    const mine = !!forged && forged === p.title;
    const drafted = !mine && p.recommended;
    const el = div("pitch" + (mine ? " chosen" : "") + (drafted ? " drafted" : ""));
    if (mine || drafted || p.starring) {
      const badges = div("pbadges");
      if (mine) badges.append(span("pb mine", "\u25B6 YOU PICKED THIS"));
      else if (drafted) badges.append(span("pb rec", "RECOMMENDED"));
      if (p.starring) badges.append(span("pb you", "STARRING YOU"));
      el.append(badges);
    }
    el.append(div("pt", p.title), div("pi", p.idea));
    if (p.twist) el.append(div("ptw", "twist: " + p.twist));
    const tags = div("ptags");
    tags.append(span("tag", p.genre), span("tag", p.vibe));
    el.append(tags);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "forge";
    btn.textContent = "\u25B6 FORGE THIS";
    btn.addEventListener("click", () => {
      if (pitchState) {
        pitchState.forged = p.title;
        persist(PITCH_KEY, pitchState);
      }
      applyPreset(p);
      renderPitches(pitches);
      runStream(buildPrompt(), { fresh: true });
    });
    el.append(btn);
    grid.append(el);
  });
  grid.append(escapePitch(pitches));
}
function escapePitch(pitches) {
  const el = div("pitch esc");
  el.append(div("pt", "NONE OF THESE"), div("pi", "Say what you'd play instead \u2014 it goes into the forge exactly as you write it."));
  const row = div("escrow");
  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "e.g. a one-button game about parallel parking a submarine\u2026";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "forge";
  btn.textContent = "\u25B6 FORGE MINE";
  const submit = () => {
    const text = input.value.trim();
    if (!text) return;
    if (pitchState) {
      pitchState.forged = null;
      persist(PITCH_KEY, pitchState);
    }
    $("f-idea").value = text;
    persistForm();
    renderPitches(pitches);
    runStream(buildPrompt(), { fresh: true });
  };
  btn.addEventListener("click", submit);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  });
  row.append(input, btn);
  el.append(row);
  return el;
}
function prefillFromStar(pitches) {
  if ($("f-idea").value.trim()) return;
  const star = pitches.find((p) => p.recommended) || pitches[0];
  if (star) applyPreset(star);
}
function showPitchError(err) {
  $("pitch-grid").textContent = "";
  const box = $("pitch-err");
  box.hidden = false;
  box.textContent = "";
  const b = document.createElement("b");
  b.textContent = "Couldn't pull pitches.";
  box.append(b, " " + String(err?.message || err).slice(0, 160) + " ");
  const retry = document.createElement("button");
  retry.type = "button";
  retry.className = "retry";
  retry.textContent = "\u21BB retry";
  retry.addEventListener("click", () => rollPitches());
  box.append(retry);
}
async function rollPitches() {
  if (!relay || pitching) return;
  pitching = true;
  reflectPitchUI(true);
  try {
    let ctx = null;
    try {
      ctx = await relay.context.active();
      if (!ctx) {
        const metas = await relay.context.list();
        const m = (metas || []).find((x) => /personal|brand|project/i.test(x.kind || ""));
        if (m) ctx = await relay.context.use(m.id);
      }
    } catch {
    }
    const res = await withModelFallback((model) => {
      const params = { prompt: pitchPrompt(ctx), system: PITCH_SYSTEM, maxTokens: 900, effort: "low" };
      if (model) params.model = model;
      return relay.complete(params);
    });
    const pitches = parsePitches(res?.text) || dicePitches();
    pitchState = { at: Date.now(), pitches };
    persist(PITCH_KEY, pitchState);
    renderTwistChips(sampleTwists());
    renderPitches(pitches);
    prefillFromStar(pitches);
  } catch (err) {
    showPitchError(err);
  } finally {
    pitching = false;
    reflectPitchUI(false);
  }
}
async function ensurePitches() {
  if (!relay) return;
  if (pitchState && Date.now() - (pitchState.at || 0) < PITCH_TTL && Array.isArray(pitchState.pitches) && pitchState.pitches.length) {
    renderPitches(pitchState.pitches);
    prefillFromStar(pitchState.pitches);
  } else {
    await rollPitches();
  }
}
$("pitch-roll").addEventListener("click", () => rollPitches());
function boot({ scroll = true, save = true } = {}) {
  $("cabinet").hidden = false;
  $("g-title").textContent = cart.title.toUpperCase();
  $("g-ver").textContent = "v" + cart.version + " \xB7 " + (cart.meta?.genre || "?") + " \xB7 " + (cart.meta?.vibe || "?");
  $("stage").srcdoc = cart.html;
  updateSaveBtn();
  if (save) persist(CART_KEY, { at: Date.now(), cart });
  if (scroll) $("cabinet").scrollIntoView({ behavior: "smooth", block: "start" });
}
$("restart").addEventListener("click", () => {
  if (cart) $("stage").srcdoc = cart.html;
});
$("remix").addEventListener("click", () => {
  const change = $("remix-in").value.trim();
  if (!change || !cart) return;
  const prompt = [
    "Here is the current complete game:",
    "```html",
    cart.html,
    "```",
    `Remix it: ${change}`,
    "Keep everything that works; apply the change cleanly. Same hard requirements as before.",
    "Respond with ONLY the full updated html document."
  ].join("\n");
  runStream(prompt, { fresh: false, onSuccess: () => {
    $("remix-in").value = "";
  } });
});
$("remix-in").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("remix").click();
});
$("download").addEventListener("click", () => {
  if (!cart) return;
  const blob = new Blob([cart.html], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  const slug = cart.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  a.download = (slug || "cartridge-" + cart.id) + ".html";
  a.click();
  URL.revokeObjectURL(a.href);
});
function persistShelf() {
  $("shelf-err").hidden = true;
  const env = () => ({ at: Date.now(), items: shelf });
  let ok = lsSet(SHELF_KEY, env());
  if (!ok && shelf.length > 1) {
    shelf = shelf.slice(0, -1);
    ok = lsSet(SHELF_KEY, env());
  }
  if (!ok) {
    const box = $("shelf-err");
    box.hidden = false;
    box.textContent = "";
    const b = document.createElement("b");
    b.textContent = "Shelf full.";
    box.append(b, " This browser's storage is at its limit \u2014 delete a cartridge (\u2715) and save again.");
  }
  if (relay) relay.storage.set(SHELF_KEY, JSON.stringify(env())).catch(() => {
  });
}
function updateSaveBtn() {
  const btn = $("save");
  const shelved = !!cart && shelf.some((c) => c.id === cart.id);
  btn.disabled = shelved;
  btn.textContent = shelved ? "saved \u2713" : "\uFF0B shelf";
}
function syncShelfEntry() {
  const i = shelf.findIndex((c) => c.id === cart.id);
  if (i === -1) return;
  shelf[i] = { ...cart, at: Date.now() };
  persistShelf();
  renderShelf();
}
$("save").addEventListener("click", () => {
  if (!cart) return;
  shelf = shelf.filter((c) => c.id !== cart.id);
  shelf.unshift({ ...cart, at: Date.now() });
  shelf = shelf.slice(0, 24);
  persistShelf();
  renderShelf();
  updateSaveBtn();
});
function renderShelf() {
  $("shelf-empty").hidden = shelf.length > 0;
  const mount = $("carts");
  mount.textContent = "";
  shelf.forEach((c) => {
    const el = div("cart");
    const t = div("ct", c.title);
    const m = div("cm", "v" + c.version + " \xB7 " + (c.meta?.genre || "?") + " \xB7 " + new Date(c.at).toLocaleDateString());
    const btns = div("cbtns");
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
      shelf = shelf.filter((x) => x.id !== c.id);
      persistShelf();
      renderShelf();
      updateSaveBtn();
    });
    btns.append(play, del);
    el.append(t, m, btns);
    mount.append(el);
  });
}
(function restoreLocal() {
  const s = normEnvelope(SHELF_KEY, lsGet(SHELF_KEY));
  if (s?.items) shelf = s.items;
  renderShelf();
  const f = lsGet(FORM_KEY);
  if (f) applyForm(f);
  const p = lsGet(PITCH_KEY);
  if (p?.pitches) pitchState = p;
  const c = lsGet(CART_KEY);
  if (c?.cart) {
    cart = c.cart;
    boot({ scroll: false, save: false });
  }
  updateSaveBtn();
})();
//# sourceMappingURL=cartridge.js.map
