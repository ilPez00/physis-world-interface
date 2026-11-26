# Physis World Interface — Project Description (Devpost)

## Summary

Physis World Interface is an open agentic website built for the Open Agentic Web Challenge (Cognizant / Mozilla Otari / NANDA / AWS). It exposes physis-next structural discovery — observing a repository's structure, discovering invariants, and validating modifications — through a browser-based agent network that conforms to the Open Agentic Web MVP specification (Profile 0.3).

## The problem

AI agents working on codebases rebuild their structural understanding from scratch in every session. They cannot persist a graph of entities and relationships, discover invariants before making changes, or validate that a proposed modification preserves the structure. Each agent re-derives the same relationships, potentially contradicting previous work, with no shared evidence of what was verified.

## The solution

A public agentic website that publishes a physis-next observation graph as an agent network and runs it in the visitor's browser:

1. **Observe structure** — the assistant reads the observed graph: 107 entities (11 files, 92 symbols, 4 doc sections) and 67 relations (IMPORTS, CALLS, MAY_CALL, DEFINES) that resolve between them.
2. **Discover invariants** — the assistant finds entities with no relations, pairs that reference each other in both directions, and the most-connected entities.
3. **Validate modifications** — before any change, the assistant checks which entities are directly connected, warns about impact, and recommends re-observation after modification.

## How it works

The site publishes three public artifacts per the MVP spec:
- `agent-manifest.json` — identifies the network, its front agent, BYOK router, and peer policy
- `physis_world.network.json` — the resolved agent network (JSON): one agent with instructions and tools
- `links.json` — peer-network link map

A browser runtime (`runtime/`, copied unchanged from the agentify-website skill) loads the manifest and network, runs the front agent in the visitor's browser, and exposes three Physis site actions:
- `website_get_graph_state` — read the current graph
- `website_discover_invariants` — analyze structural invariants
- `website_validate_modification` — check a proposed change preserves invariants

The visitor supplies their own LLM key (BYOK); the site does not pay for model calls. No physis-next source was modified — the graph data is a static export from `physis-next observe`.

## Conformance

What this site does and does not demonstrate against MVP Profile 0.3:

| Check | State |
|---|---|
| Network and manifest published from a static HTTPS host | ✅ one agent (`physis_assistant`) |
| Browser runtime loads and runs the network | ✅ verified rendering in a browser |
| Internal agent calls grounded capabilities | ✅ three Physis site actions |
| Data source is physis-next observation data | ✅ static export, no source modified |
| Public agent files served with CORS | ✅ `Access-Control-Allow-Origin: *` on Pages |
| Visitor-selected router and key (BYOK) | ✅ runtime settings panel; a key is required to chat |
| Second origin loads this network | ⚠️ not demonstrated — no peer site configured |
| Private-context (sly_data) filtering shown | ⚠️ not demonstrated — no private fields defined |

The last two are the profile's optional/beyond-MVP checks; they are listed so
the entry does not overclaim.

## Demo

- Live site: **https://ilpez00.github.io/physis-world-interface/**
- Repository: **https://github.com/ilPez00/physis-world-interface**
- Video: (YouTube URL to be added)
- Screenshots: `screenshots/01-page.png`–`04-lower.png`
