// Physis World Interface — graph data from physis-next `observe`.
// Source: /home/gio/dev/physis-relate/fixtures/scan-target/.physis-next/observations.jsonl
// This is a static export of physis-next's observation log. No physis-next source was modified.

export const GRAPH_NODES = [
  { id: "file:README.md", label: "README.md", kind: "file", coherence: 1.0 },
  { id: "file:temporal.rs", label: "temporal.rs", kind: "file", coherence: 0.94 },
  { id: "file:store.rs", label: "store.rs", kind: "file", coherence: 0.95 },
  { id: "file:provenance.rs", label: "provenance.rs", kind: "file", coherence: 0.98 },
  { id: "file:config_run.rs", label: "config_run.rs", kind: "file", coherence: 0.94 },
  { id: "file:experiments.rs", label: "experiments.rs", kind: "file", coherence: 0.94 },
  { id: "file:grid.rs", label: "grid.rs", kind: "file", coherence: 0.92 },
  { id: "file:coherence_dimensions.rs", label: "coherence_dimensions.rs", kind: "file", coherence: 0.97 },
  { id: "file:contradiction.rs", label: "contradiction.rs", kind: "file", coherence: 0.95 },
  { id: "file:coherence_query.rs", label: "coherence_query.rs", kind: "file", coherence: 0.95 },
  { id: "symbol:temporal.rs#15:struct TemporalValidity", label: "struct TemporalValidity", kind: "symbol", coherence: 0.96 },
  { id: "symbol:temporal.rs#35:fn permanent", label: "fn permanent", kind: "symbol", coherence: 0.95 },
  { id: "symbol:temporal.rs#45:fn from", label: "fn from", kind: "symbol", coherence: 0.95 },
  { id: "symbol:temporal.rs#55:fn during", label: "fn during", kind: "symbol", coherence: 0.94 },
  { id: "symbol:temporal.rs#74:fn is_valid_at", label: "fn is_valid_at", kind: "symbol", coherence: 0.95 },
  { id: "symbol:temporal.rs#94:fn is_current", label: "fn is_current", kind: "symbol", coherence: 0.95 },
  { id: "symbol:temporal.rs#99:fn overlaps", label: "fn overlaps", kind: "symbol", coherence: 0.93 },
  { id: "symbol:relation.rs::TypedEdge", label: "struct TypedEdge", kind: "symbol", coherence: 0.97 },
  { id: "symbol:relation.rs::Relation", label: "enum Relation", kind: "symbol", coherence: 0.96 },
  { id: "symbol:store.rs::data_dir", label: "fn data_dir", kind: "symbol", coherence: 0.98 },
];

export const GRAPH_EDGES = [
  { from: "file:temporal.rs", to: "symbol:serde::Deserialize", kind: "IMPORTS" },
  { from: "file:temporal.rs", to: "symbol:serde::Serialize", kind: "IMPORTS" },
  { from: "file:temporal.rs", to: "symbol:super::*", kind: "IMPORTS" },
  { from: "symbol:temporal.rs::from", to: "symbol:Some", kind: "MAY_CALL" },
  { from: "symbol:temporal.rs::during", to: "symbol:Some", kind: "MAY_CALL" },
  { from: "symbol:temporal.rs::is_current", to: "symbol:is_valid_at", kind: "CALLS" },
  { from: "symbol:temporal.rs::is_current", to: "symbol:Utc::now", kind: "CALLS" },
  { from: "symbol:temporal.rs::overlaps", to: "symbol:DateTime::from_timestamp", kind: "CALLS" },
  { from: "symbol:temporal.rs::permanent_is_always_valid", to: "symbol:TemporalValidity::permanent", kind: "CALLS" },
  { from: "symbol:temporal.rs::is_valid_at", to: "symbol:is_current", kind: "CALLS" },
  { from: "symbol:temporal.rs#15:struct TemporalValidity", to: "symbol:temporal.rs#35:fn permanent", kind: "DEFINES" },
  { from: "symbol:temporal.rs#15:struct TemporalValidity", to: "symbol:temporal.rs#74:fn is_valid_at", kind: "DEFINES" },
  { from: "symbol:temporal.rs#15:struct TemporalValidity", to: "symbol:temporal.rs#94:fn is_current", kind: "DEFINES" },
  { from: "symbol:temporal.rs#15:struct TemporalValidity", to: "symbol:temporal.rs#99:fn overlaps", kind: "DEFINES" },
  { from: "symbol:temporal.rs#15:struct TemporalValidity", to: "symbol:temporal.rs#55:fn during", kind: "DEFINES" },
  { from: "symbol:temporal.rs#15:struct TemporalValidity", to: "symbol:temporal.rs#45:fn from", kind: "DEFINES" },
];

export function catalogIds() {
  return GRAPH_NODES.map((n) => n.label);
}
