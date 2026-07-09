# Cartridge — form → playable game

A [Switchboard](https://github.com/sameeeeeeep/switchboard) wrapp: describe a game, your **own
Claude** generates a complete single-file HTML5 game, it boots in a sandboxed iframe, you remix it
and keep the `.html` artifact. No API key, no server, no operator bill.

**Live:** https://sameeeeeeep.github.io/cartridge/

Generated code runs in a sandboxed iframe (`allow-scripts` only, opaque origin) — it can never
reach `window.claude`.

This is a build artifact — source lives in the Switchboard repo at `examples/apps/cartridge.html`
+ `examples/apps/src/cartridge.js`. Rebuild there (`node build.mjs`), then copy
`cartridge.html` (script src rewritten to `./cartridge.js`) + `dist/cartridge.js` here.
