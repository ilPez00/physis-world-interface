// Physis World Interface — page object and Physis operations.
// All data comes from a physis-next observation log exported to graph-data.js.

import { GRAPH_NODES, GRAPH_EDGES, catalogIds } from "./graph-data.js";

export class App {
  static page;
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

  catalogIds() {
    return catalogIds();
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

    // Entities with no relations at all.
    const connected = new Set();
    for (const edge of this.edges) {
      connected.add(edge.from);
      connected.add(edge.to);
    }
    const orphans = this.nodes.filter((n) => !connected.has(n.id));
    if (orphans.length) {
      findings.push({
        type: "orphan_entities",
        severity: "info",
        description: `${orphans.length} entity(s) have no relations in the observed graph:`,
        nodes: orphans.slice(0, 20).map((n) => n.label),
        omitted: Math.max(0, orphans.length - 20),
      });
    }

    // A pair that points at each other.
    const pairs = new Set(this.edges.map((e) => `${e.from}\u0000${e.to}`));
    const mutual = [];
    for (const edge of this.edges) {
      if (edge.from < edge.to && pairs.has(`${edge.to}\u0000${edge.from}`)) {
        const a = this.nodes.find((n) => n.id === edge.from);
        const b = this.nodes.find((n) => n.id === edge.to);
        mutual.push({ from: a ? a.label : edge.from, to: b ? b.label : edge.to });
      }
    }
    if (mutual.length) {
      findings.push({
        type: "mutual_relations",
        severity: "info",
        description: `${mutual.length} pair(s) reference each other in both directions:`,
        pairs: mutual,
      });
    }

    // Most connected entities — a structural hub, not a ranking.
    const top = [...this.nodes].sort((a, b) => b.degree - a.degree).slice(0, 5);
    findings.push({
      type: "structural_hubs",
      severity: "info",
      description: "The five entities with the most relations:",
      nodes: top.map((n) => `${n.label} (${n.degree} relations)`),
    });

    return {
      ok: true,
      findings,
      findingCount: findings.length,
      scannedNodes: this.nodes.length,
      scannedEdges: this.edges.length,
    };
  }

  validateModification(args) {
    const target = this.nodes.find((n) => n.label === args.target_file);
    if (!target) {
      return {
        ok: false,
        reason: `Not in the observed graph: ${args.target_file}. Read the graph first with website_get_graph_state and use an entity label from it.`,
      };
    }

    const touching = this.edges.filter((e) => e.from === target.id || e.to === target.id);
    const neighbours = touching.map((edge) => {
      const otherId = edge.from === target.id ? edge.to : edge.from;
      const other = this.nodes.find((n) => n.id === otherId);
      return { entity: other ? other.label : otherId, relation: edge.kind };
    });

    const warnings = [];
    if (neighbours.length === 0) {
      warnings.push("No relations touch this entity, so the change is structurally isolated.");
    } else {
      warnings.push(`${neighbours.length} relation(s) touch this entity and may be affected.`);
    }
    if (args.modification_type === "delete" && neighbours.length > 0) {
      warnings.push("Deleting this entity removes the relations listed above. Consider refactoring instead.");
    }

    return {
      ok: true,
      target: target.label,
      kind: target.kind,
      relations: target.degree,
      directlyConnected: neighbours,
      warnings,
      recommendation:
        neighbours.length > 0
          ? "Re-run physis-next observe after the change and compare the graph to confirm the relations still hold."
          : "Nothing structural depends on this entity in the observed graph.",
    };
  }
}

// Construct after both classes are declared, so the page object exists at import time.
App.page = new PhysisPage();
