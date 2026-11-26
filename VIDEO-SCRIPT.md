# Open Agentic Web — Video Script (Physis World Interface)

**Target:** <2 minutes (Devpost requirement)
**Format:** Screen recording of browser + entrant voice explanation
**Site:** http://127.0.0.1:8083/ (local) or GitHub Pages URL (deployed)

---

## 0:00–0:15 — Intro & Problem

**Screen:** Homepage of Physis World Interface (index.html)

**Voice:** "AI agents working on codebases rebuild their structural understanding from scratch every session. They can't persist a graph of entities and relationships, discover invariants before changes, or validate that a modification preserves structure. Each agent re-derives the same relationships."

**Visual:** Mouse hovers over the three Physis site action descriptions in the About section.

---

## 0:15–0:40 — The Site

**Screen:** Homepage, then click #graph section

**Voice:** "This is the Physis World Interface — an open agentic website for the Open Agentic Web Challenge. It publishes a physis-next observation graph as an agent network and runs it in your browser. No server, no signup — just static files."

**Visual:** Show the graph table with 10 entities and their coherence scores.

---

## 0:40–1:10 — The Assistant

**Screen:** Click #assistant section, show the BYOK settings panel

**Voice:** "The assistant runs in your browser. You bring your own LLM key — the site doesn't pay for model calls. It has three tools: read the graph state, discover invariants, and validate modifications."

**Visual:** Show the assistant mount area and settings gear icon.

---

## 1:10–1:40 — Demo: Discover Invariants

**Screen:** Chat with assistant: "Discover invariants in this repository"

**Voice:** "Ask it to discover invariants. It finds orphan entities, bidirectional relations, low-coherence files, and unresolved references — all from the physis-next observation data."

**Visual:** Show the tool result in the chat.

---

## 1:40–2:00 — Demo: Validate Modification

**Screen:** Chat: "Validate renaming temporal.rs::is_valid_at to check_valid"

**Voice:** "Ask it to validate a modification. It shows which entities are directly connected, warns about impact, and recommends re-observation after the change."

**Visual:** Show the validation result with warnings and recommendation.

**Ending:** "Physis World Interface — structural discovery, invariant preservation, and verifiable change in an open agentic website."

---

## Screenshots needed (Devpost)

- screenshots/01-home.png — homepage
- screenshots/02-graph.png — graph section
- screenshots/03-assistant.png — assistant section  
- screenshots/04-about.png — about section

All four captured and committed to the repo.
