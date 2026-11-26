// Renders the observed graph into the page.
// Kept separate from site.js so the tables still render when the assistant fails to boot.
import { GRAPH_NODES, GRAPH_EDGES } from "./graph-data.js";

const status = document.querySelector("#graph-status");
const summary = document.querySelector("#graph-summary");
const nodeRows = document.querySelector("#graph-rows");
const edgeRows = document.querySelector("#edge-rows");

// Keep a node label readable inside a table cell.
function shortLabel(text) {
  return text.length > 52 ? text.slice(0, 49) + "…" : text;
}

function cell(text) {
  const td = document.createElement("td");
  td.textContent = text;
  return td;
}

export function renderGraph() {
  if (!nodeRows || !edgeRows) {
    return;
  }

  const nodeById = new Map(GRAPH_NODES.map((n) => [n.id, n]));

  nodeRows.replaceChildren(
    ...GRAPH_NODES.map((node) => {
      const tr = document.createElement("tr");
      tr.append(cell(shortLabel(node.label)), cell(node.kind), cell(String(node.degree)));
      return tr;
    })
  );

  edgeRows.replaceChildren(
    ...GRAPH_EDGES.map((edge) => {
      const tr = document.createElement("tr");
      const fromNode = nodeById.get(edge.from);
      const toNode = nodeById.get(edge.to);
      tr.append(
        cell(shortLabel(fromNode ? fromNode.label : edge.from)),
        cell(edge.kind),
        cell(shortLabel(toNode ? toNode.label : edge.to))
      );
      return tr;
    })
  );

  const kinds = {};
  for (const node of GRAPH_NODES) {
    kinds[node.kind] = (kinds[node.kind] || 0) + 1;
  }
  const kindText = Object.entries(kinds)
    .map(([kind, count]) => `${count} ${kind}`)
    .join(", ");

  if (status) {
    status.textContent = `Observed by physis-next: ${GRAPH_NODES.length} entities, ${GRAPH_EDGES.length} relations.`;
  }
  if (summary) {
    summary.textContent = `Entities: ${kindText}. Every entity and relation below comes from a physis-next observation log.`;
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderGraph);
} else {
  renderGraph();
}
