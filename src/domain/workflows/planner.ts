import type { WorkflowDefinition, WorkflowNode } from "./types";

export function createExecutionPlan(workflow: WorkflowDefinition): WorkflowNode[] {
  const incoming = new Map(workflow.nodes.map((node) => [node.id, 0]));
  const outgoing = new Map<string, string[]>();
  for (const edge of workflow.edges) {
    incoming.set(edge.target, (incoming.get(edge.target) ?? 0) + 1);
    outgoing.set(edge.source, [...(outgoing.get(edge.source) ?? []), edge.target]);
  }
  const queue = workflow.nodes.filter((node) => incoming.get(node.id) === 0);
  const ordered: WorkflowNode[] = [];
  while (queue.length) {
    const node = queue.shift();
    if (!node) continue;
    ordered.push(node);
    for (const target of outgoing.get(node.id) ?? []) {
      const remaining = (incoming.get(target) ?? 1) - 1;
      incoming.set(target, remaining);
      if (remaining === 0) {
        const next = workflow.nodes.find((item) => item.id === target);
        if (next) queue.push(next);
      }
    }
  }
  if (ordered.length !== workflow.nodes.length) throw new Error("Workflow contains a cycle or unreachable dependency.");
  return ordered;
}