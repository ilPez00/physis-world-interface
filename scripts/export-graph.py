#!/usr/bin/env python3
"""Export a physis-next observation log into graph-data.js for the website.

Honest export: every entity and relation comes from observations.jsonl.
No coherence scores are invented — physis-next's `observe` does not emit them.
The page shows real relation counts instead.

Usage:
  python3 scripts/export-graph.py <observations.jsonl> <out graph-data.js>
"""
import json
import re
import sys
from collections import Counter


def short_label(entity_id):
    """Turn `file:foo.rs` into `foo.rs`; keep symbols readable."""
    if entity_id.startswith(("file:", "doc:")):
        return entity_id.split(":", 1)[1]
    return entity_id


def symbol_keys(entity_id):
    """Build the lookup keys a relation endpoint might use for this entity.

    Entities are `path.rs#42:fn name`; relation endpoints are `path.rs::name`.
    Also `file:path.rs` for the file itself, matched by a bare `path.rs`.
    """
    keys = []
    if entity_id.startswith("file:"):
        rel_path = entity_id.split(":", 1)[1]
        keys.append((rel_path, None))
        return keys
    if entity_id.startswith("doc:"):
        return keys
    if "#" not in entity_id:
        return keys
    rel_path, rest = entity_id.split("#", 1)
    if ":" not in rest:
        return keys
    _line, name = rest.split(":", 1)
    # `fn is_current` and `struct Foo` -> the bare name after the kind word.
    parts = name.split(" ", 1)
    bare = parts[1] if len(parts) == 2 else name
    keys.append((rel_path, bare))
    return keys


def main(source, out):
    entities = {}
    relations = []

    with open(source, encoding="utf-8") as handle:
        for line in handle:
            line = line.strip()
            if not line:
                continue
            try:
                obs = json.loads(line)
            except json.JSONDecodeError:
                continue

            subject = obs.get("subject", "")
            origin = obs.get("source", "")

            # Entities: files, docs, and rust definitions.
            if subject.startswith("file:"):
                entities[subject] = {"id": subject, "kind": "file"}
            elif subject.startswith("doc:"):
                entities[subject] = {"id": subject, "kind": "doc"}
            elif origin == "rust" and "#" in subject and "|" not in subject:
                entities[subject] = {"id": subject, "kind": "symbol"}

            # Relations: rel|TYPE|from|to
            if subject.startswith("rel|"):
                parts = subject.split("|")
                if len(parts) >= 4:
                    relations.append(
                        {"from": parts[2], "to": parts[3], "kind": parts[1]}
                    )

    # Deduplicate relations, preserving first-seen order.
    seen = set()
    unique_relations = []
    for rel in relations:
        key = (rel["from"], rel["to"], rel["kind"])
        if key in seen:
            continue
        seen.add(key)
        unique_relations.append(rel)

    # Resolve relation endpoints onto entity ids. Endpoints use `path.rs::name`
    # and `path.rs`; entities use `file:path.rs` and `path.rs#42:fn name`.
    file_index = {}
    symbol_index = {}
    bare_index = {}
    for entity_id in entities:
        for rel_path, bare in symbol_keys(entity_id):
            if bare is None:
                file_index.setdefault(rel_path, []).append(entity_id)
            else:
                symbol_index.setdefault((rel_path, bare), []).append(entity_id)
                bare_index.setdefault(bare, []).append(entity_id)

    def path_of(entity_id):
        """The file path an entity id belongs to, for same-file preference."""
        if entity_id.startswith("file:"):
            return entity_id.split(":", 1)[1]
        if "#" in entity_id:
            return entity_id.split("#", 1)[0]
        return None

    def resolve(endpoint, prefer_path):
        """Map a relation endpoint to a single entity id, or None."""
        if endpoint in entities:
            return endpoint
        if endpoint.startswith(("file:", "doc:")):
            return endpoint if endpoint in entities else None
        if "::" in endpoint:
            rel_path, bare = endpoint.split("::", 1)
            hit = symbol_index.get((rel_path, bare))
            if hit:
                return hit[0]
            files = file_index.get(rel_path)
            if files:
                return files[0]
            return None
        # A bare path like `temporal.rs`.
        files = file_index.get(endpoint)
        if files:
            return files[0]
        # A bare symbol name like `is_valid_at`: prefer the calling file.
        same_file = symbol_index.get((prefer_path, endpoint))
        if same_file:
            return same_file[0]
        anywhere = bare_index.get(endpoint)
        if anywhere:
            return anywhere[0]
        return None

    resolved_relations = []
    for rel in unique_relations:
        prefer = path_of(rel["from"]) or ""
        src = resolve(rel["from"], prefer)
        dst = resolve(rel["to"], prefer)
        if src and dst and src != dst:
            resolved_relations.append({"from": src, "to": dst, "kind": rel["kind"]})

    # Deduplicate again after resolution (two endpoints can collapse onto one).
    seen.clear()
    unique_relations = []
    for rel in resolved_relations:
        key = (rel["from"], rel["to"], rel["kind"])
        if key in seen:
            continue
        seen.add(key)
        unique_relations.append(rel)

    # Count relations per entity so the page can show a real degree, not a fake score.
    degree = Counter()
    for rel in unique_relations:
        degree[rel["from"]] += 1
        degree[rel["to"]] += 1

    nodes = []
    for entity_id, entity in entities.items():
        nodes.append(
            {
                "id": entity_id,
                "label": short_label(entity_id),
                "kind": entity["kind"],
                "degree": degree[entity_id],
            }
        )
    nodes.sort(key=lambda n: (-n["degree"], n["label"]))

    # Drop relations whose endpoints are not entities we publish, so the page
    # never renders an edge to a node it does not show.
    known = {n["id"] for n in nodes}
    edges = [r for r in unique_relations if r["from"] in known and r["to"] in known]

    lines = [
        "// Physis World Interface -- graph data exported from a physis-next observation log.",
        f"// Source: {source}",
        "// Regenerate with: python3 scripts/export-graph.py <observations.jsonl> graph-data.js",
        "// Every entity and relation below comes from observations.jsonl. No values are invented;",
        "// `degree` is the real number of relations that touch the entity.",
        "",
        "export const GRAPH_NODES = [",
    ]
    for node in nodes:
        label = node["label"].replace("\\", "\\\\").replace('"', '\\"')
        lines.append(
            f'  {{ id: "{node["id"]}", label: "{label}", kind: "{node["kind"]}", degree: {node["degree"]} }},'
        )
    lines.append("];")
    lines.append("")
    lines.append("export const GRAPH_EDGES = [")
    for edge in edges:
        lines.append(
            f'  {{ from: "{edge["from"]}", to: "{edge["to"]}", kind: "{edge["kind"]}" }},'
        )
    lines.append("];")
    lines.append("")
    lines.append("export function catalogIds() {")
    lines.append("  return GRAPH_NODES.map((n) => n.label);")
    lines.append("}")
    lines.append("")

    with open(out, "w", encoding="utf-8") as handle:
        handle.write("\n".join(lines))

    print(f"nodes: {len(nodes)}")
    print(f"edges: {len(edges)} (of {len(unique_relations)} relations observed)")
    kinds = Counter(n["kind"] for n in nodes)
    print("kinds: " + ", ".join(f"{v} {k}" for k, v in sorted(kinds.items())))


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: export-graph.py <observations.jsonl> <out graph-data.js>")
    main(sys.argv[1], sys.argv[2])
