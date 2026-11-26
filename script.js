// Physis World Interface — page object and actions.
// Graph data from physis-next `observe` (observations.jsonl).
// No physis-next source was modified; this is a static export of observation data.

import { GRAPH_NODES, GRAPH_EDGES, catalogIds } from "./graph-data.js";

export class App {
  static page = new PhysisPage();
  static catalogIds() {
    return catalogIds();
  }
}

class PhysisPage {
  constructor() {
    this.nodes = [...GRAPH_NODES];
    this.edges = [...GRAPH_EDGES];
    this.version = 1;
  }

  getState() {
    return {
      ok: true,
      version: this.version,
      nodes: this.nodes,
      edges: this.edges,
      nodeCount: this.nodes.length,
      edgeCount: this.edges.length,
      source: "physis-next observe (observations.jsonl)",
    };
  }

  discoverInvariants() {
    const findings = [];

    // Orphan nodes: no incoming or outgoing relations
    const connectedIds = new Set();
    for (const e of this.edges) {
      connectedIds.add(e.from);
      connectedIds.add(e.to);
    }
    const orphans = this.nodes.filter((n) => !connectedIds.has(n.id));
    if (orphans.length > 0) {
      findings.push({
        type: "orphan_entities",
        severity: "info",
        description: `${orphans.length} entity(s) have no structural relationships:`,
        nodes: orphans.map((n) => n.label),
      });
    }

    // Potential cycles: A->B and B->A
    const edgeSet = new Set();
    for (const e of this.edges) {
      edgeSet.add(`${e.from}:${e.to}`);
    }
    const cycles = [];
    for (const e of this.edges) {
      if (edgeSet.has(`${e.to}:${e.from}`) && e.from < e.to) {
        const a = this.nodes.find((n) => n.id === e.from);
        const b = this.nodes.find((n) => n.id === e.to);
        cycles.push({ from: a?.label || e.from, to: b?.label || e.to, kind: e.kind });
      }
    }
    if (cycles.length > 0) {
      findings.push({
        type: "bidirectional_relations",
        severity: "info",
        description: `${cycles.length} bidirectional relation(s) detected:`,
        cycles,
      });
    }

    // Low coherence nodes (potential structural weakness)
    const weakNodes = this.nodes.filter((n) => n.coherence < 0.95 && n.kind === "file");
    if (weakNodes.length > 0) {
      findings.push({
        type: "low_coherence",
        severity: "warning",
        description: `${weakNodes.length} file(s) below 0.95 coherence:`,
        nodes: weakNodes.map((n) => `${n.label} (${n.coherence.toFixed(2)})`),
      });
    }

    // Unresolved symbols: relations to symbols not defined in this graph
    const definedIds = new Set(this.nodes.map((n) => n.id));
    const unresolved = [];
    for (const e of this.edges) {
      if (!definedIds.has(e.to) && e.kind !== "IMPORTS") {
        unresolved.push({ from: e.from, to: e.to, kind: e.kind });
      }
    }
    if (unresolved.length > 0) {
      findings.push({
        type: "unresolved_references",
        severity: "info",
        description: `${unresolved.length} relation(s) point to symbols outside the scanned graph:`,
        refs: unresolved.map((r) => `${r.from} --${r.kind}--> ${r.to}`),
      });
    }

    return {
      ok: true,
      findings,
      findingCount: findings.length,
      scannedNodes: this.nodes.length,
      scannedEdges: this.edges.length,
    };
  }

  validateModification(args) {
    const targetId = this.nodes.find((n) => n.label === args.target_file)?.id;
    if (!targetId) {
      return { ok: false, reason: `File not found in graph: ${args.target_file}` };
    }

    const target = this.nodes.find((n) => n.id === targetId);
    const affected = this.edges.filter((e) => e.from === targetId || e.to === targetId);

    const directlyConnected = affected.map((e) => {
      const otherId = e.from === targetId ? e.to : e.from;
      const node = this.nodes.find((n) => n.id === otherId);
      return { file: node?.label || otherId, kind: e.kind };
    });

    const warnings = [];
    if (directlyConnected.length === 0) {
      warnings.push("No structural relationships found — modification is isolated.");
    } else {
      warnings.push(`${directlyConnected.length} directly connected entity(s) may be affected.`);
    }

    if (target && target.coherence >= 0.95) {
      warnings.push("Target entity has high coherence — changes may have broad impact.");
    }

    // Check if modification type is delete on a node with dependents
    if (args.modification_type === "delete" && directlyConnected.length > 0) {
      warnings.push("Deleting this entity will break its relationships. Consider refactor instead.");
    }

    return {
      ok: true,
      target: target?.label || args.target_file,
      coherence_score: target?.coherence || 0,
      kind: target?.kind || "unknown",
      directlyConnected,
      warnings,
      recommendation:
        directlyConnected.length > 0
          ? "Re-observe and re-verify after modification to confirm invariants still hold."
          : "Modification appears structurally isolated.",
    };
  }
}
