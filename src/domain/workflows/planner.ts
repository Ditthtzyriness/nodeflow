import type { WorkflowDefinition, WorkflowNode } from "./types";

export function createExecutionPlan(workflow: WorkflowDefinition): WorkflowNode[] {
  const incoming = new Map(workflow.nodes.map((node) => [node.id, 0]));
  const outgoing = new Map<string, string[]>();
  const nodesById = new Map(workflow.nodes.map((node) => [node.id, node]));

  for (const edge of workflow.edges) {
    incoming.set(edge.target, (incoming.get(edge.target) ?? 0) + 1);
    const targets = outgoing.get(edge.source);
    if (targets) targets.push(edge.target);
    else outgoing.set(edge.source, [edge.target]);
  }

  const queue = workflow.nodes.filter((node) => incoming.get(node.id) === 0);
  const ordered: WorkflowNode[] = [];
  let queueIndex = 0;

  while (queueIndex < queue.length) {
    const node = queue[queueIndex++];
    if (!node) continue;

    ordered.push(node);
    for (const target of outgoing.get(node.id) ?? []) {
      const remaining = (incoming.get(target) ?? 1) - 1;
      incoming.set(target, remaining);

      if (remaining === 0) {
        const next = nodesById.get(target);
        if (next) queue.push(next);
      }
    }
  }

  if (ordered.length !== workflow.nodes.length) {
    throw new Error("Workflow contains a cycle or unresolved dependency.");
  }

  return ordered;
}
