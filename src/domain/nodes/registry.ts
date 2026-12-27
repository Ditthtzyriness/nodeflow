import type { NodeKind } from "../workflows/types";
export interface NodeDefinition { type: NodeKind; title: string; description: string; category: "triggers" | "logic" | "integrations" | "outputs"; }
export const NODE_REGISTRY: Record<NodeKind, NodeDefinition> = {
  trigger: { type: "trigger", title: "Webhook trigger", description: "Start a workflow from an incoming event.", category: "triggers" },
  http: { type: "http", title: "HTTP request", description: "Call an approved external API.", category: "integrations" },
  condition: { type: "condition", title: "Condition", description: "Branch based on evaluated data.", category: "logic" },
  output: { type: "output", title: "Output", description: "Expose or transform a workflow result.", category: "outputs" }
};
export function getNodeDefinition(type: NodeKind): NodeDefinition { return NODE_REGISTRY[type]; }