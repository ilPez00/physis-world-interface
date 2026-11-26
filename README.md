# Physis World Interface — Open Agentic Web Challenge 2026

An open agentic website that exposes physis-next structural discovery through the Open Agentic Web MVP specification (Profile 0.3).

## What it is

A public website that publishes its own agent network as JSON files and runs that network in the visitor's browser. Visitors chat with a Physis-powered assistant to:

- **Explore structure** — read the observed graph (entities and the relations between them)
- **Discover invariants** — find entities with no relations, pairs that reference each other in both directions, and the most-connected entities
- **Validate modifications** — check whether a proposed change preserves structural invariants before making it

## Data source

The graph data is a static export from a `physis-next observe` run over the `physis-relate` scan-target fixture: **107 entities** (11 files, 92 symbols, 4 doc sections) and **67 relations** (IMPORTS, CALLS, MAY_CALL, DEFINES) whose endpoints resolve to those entities. No physis-next source was modified — this is a thin competition-specific adapter on top of physis-next's observation data.

Regenerate it from any observation log:

```bash
python3 scripts/export-graph.py <path>/.physis-next/observations.jsonl graph-data.js
```

## Files (public agent artifacts per MVP spec)

| File | Purpose |
|---|---|
| `agent-manifest.json` | Public manifest: network name, front agent, hocon location, BYOK router, peer policy |
| `physis_world.network.json` | Resolved agent network (JSON): one agent, its instructions, tools |
| `links.json` | Peer-network link map (empty — no peer sites) |
| `.well-known/nsdeploy.json` | Discovery metadata |
| `.well-known/nsdeploy-agent.json` | Agent discovery metadata |
| `bridge/action-bridge.html` | Bridge page for cross-site calls (shares no actions) |
| `bridge/agent-manifest.json` | Bridge manifest |
| `runtime/` | Browser runtime (nsdeploy-based, copied unchanged from agentify-website skill) |
| `index.html` | Public page: graph tables + assistant mount markup |
| `render.js` | Renders the graph and relations tables from `graph-data.js` |
| `script.js` | Page object: graph state, invariant discovery, modification check |
| `site-actions.js` | Registers the three Physis site actions with the runtime |
| `site.js` | Boots the runtime, confirmation dialog, consent handling |
| `graph-data.js` | Static graph export (generated — do not hand-edit) |
| `scripts/export-graph.py` | Regenerates `graph-data.js` from an observation log |
| `data/observations.jsonl` | The physis-next observation log the export came from |
| `physis_world.hocon` | Source of truth for the network; `build_network.mjs` compiles it |
| `screenshots/` | Four captures of the running site |
| `demo.mp4` | 68.6 s screen recording of the site |
| `styles.css` | Site styling |

## Live site

**https://ilpez00.github.io/physis-world-interface/** — deployed on GitHub Pages.
See `DEPLOY.md` for the verified checks.

## Running locally

```bash
# Requires Node.js 22+
node skills/agentify-website/scripts/serve_site.mjs . --port 8080
# Then open http://127.0.0.1:8080/
```

Or with any static file server:

```bash
python3 -m http.server 8080
```

## Devpost submission requirements

| Requirement | State |
|---|---|
| Publicly accessible agent website | ✅ live on GitHub Pages, HTTPS |
| Public `.json` agent network description | ✅ `agent-manifest.json`, `physis_world.network.json` |
| Browser runtime runs the network | ✅ `runtime/`, verified booting in a browser |
| User interface to interact | ✅ `index.html` + assistant mount |
| LLM/key configuration (BYOK) | ✅ runtime settings panel |
| Screenshots | ✅ four, from the running site |
| Demonstration video, <2 min | ✅ `demo.mp4`, 68.6 s — **silent**, and not yet on YouTube |
| Entrant explains the project | ⬜ needs narration |
| Devpost entry | ⬜ not filed |

## Build

```bash
node skills/agentify-website/scripts/build_network.mjs physis_world.hocon --manifest agent-manifest.json --check
```

## License

Apache-2.0. Reuses physis-next observation data (static export only, no source modified).
