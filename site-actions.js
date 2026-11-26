// Registers this website's Physis operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module".
// Only the names in "actions.agentTools" become model tools, called website_<name>.
// Graph data comes from physis-next `observe` (observations.jsonl); no physis-next source was modified.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getGraphStateAction());
    actions.register(SiteActions.discoverInvariantsAction());
    actions.register(SiteActions.validateModificationAction());
  }

  static getGraphStateAction() {
    return {
      name: "get_graph_state",
      description:
        "Read the physis-next observed repository graph: all entities (files, structs, functions, modules) with coherence scores, and all relations (IMPORTS, CALLS, MAY_CALL, DEFINES) between them. Call this before answering any structural question about the repository.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.getGraphState,
    };
  }

  static getGraphState() {
    return App.page.getState();
  }

  static discoverInvariantsAction() {
    return {
      name: "discover_invariants",
      description:
        "Analyze the physis-next graph for structural invariants: orphan entities with no relationships, bidirectional relations (potential cycles), low-coherence files (potential structural weakness), and unresolved references to symbols outside the scanned graph. Returns findings with severity levels.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.discoverInvariants,
    };
  }

  static discoverInvariants() {
    return App.page.discoverInvariants();
  }

  static validateModificationAction() {
    return {
      name: "validate_modification",
      description:
        "Check whether a proposed modification to a file preserves structural invariants. Takes the target file path, modification type, and a description. Returns which entities are directly connected, warnings about impact, and a recommendation. Use this before making any change to the repository.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["target_file"],
        properties: {
          target_file: {
            type: "string",
            enum: App.page.catalogIds(),
            description: "File path to modify, from website_get_graph_state.",
          },
          modification_type: {
            type: "string",
            enum: ["rename", "delete", "refactor", "add_dependency", "remove_dependency"],
            description: "Type of modification being proposed.",
          },
          description: {
            type: "string",
            minLength: 1,
            maxLength: 500,
            description: "Plain-language description of the proposed change.",
          },
        },
      },
      execute: SiteActions.validateModification,
    };
  }

  static validateModification(args) {
    return App.page.validateModification(args);
  }
}

export const registerActions = SiteActions.registerActions;
