import type { WorkflowDefinition, WorkflowValidation } from "./types";

export function validateWorkflow(workflow: WorkflowDefinition): WorkflowValidation {
  const issues: WorkflowValidation["issues"] = [];
  if (!workflow.id.trim()) issues.push({ code: "WORKFLOW_ID_REQUIRED", message: "Workflow id is required.", path: "id" });
  if (!workflow.name.trim()) issues.push({ code: "WORKFLOW_NAME_REQUIRED", message: "Workflow name is required.", path: "name" });
  if (!Number.isInteger(workflow.version) || workflow.version < 1) issues.push({ code: "INVALID_VERSION", message: "Workflow version must be a positive integer.", path: "version" });

  const ids = new Set<string>();
  for (const [index, node] of workflow.nodes.entries()) {
    if (!node.id.trim()) issues.push({ code: "NODE_ID_REQUIRED", message: "Node id is required.", path: `nodes[${index}].id` });
    if (ids.has(node.id)) issues.push({ code: "DUPLICATE_NODE_ID", message: `Duplicate node id: ${node.id}`, path: `nodes[${index}].id` });
    ids.add(node.id);
    if (!["trigger", "http", "condition", "output"].includes(node.type)) issues.push({ code: "UNKNOWN_NODE_TYPE", message: `Unsupported node type: ${node.type}`, path: `nodes[${index}].type` });
    if (!node.data?.label?.trim()) issues.push({ code: "NODE_LABEL_REQUIRED", message: "Node label is required.", path: `nodes[${index}].data.label` });
  }

  const edgeIds = new Set<string>();
  const incoming = new Map([...ids].map((id) => [id, 0]));
  const outgoing = new Map([...ids].map((id) => [id, [] as string[]]));

  for (const [index, edge] of workflow.edges.entries()) {
    if (!edge.id.trim()) {
      issues.push({
        code: "EDGE_ID_REQUIRED",
        message: "Edge id is required.",
        path: `edges[${index}].id`
      });
    }

    if (edgeIds.has(edge.id)) issues.push({ code: "DUPLICATE_EDGE_ID", message: `Duplicate edge id: ${edge.id}`, path: `edges[${index}].id` });
    edgeIds.add(edge.id);
    if (!ids.has(edge.source)) issues.push({ code: "MISSING_SOURCE", message: `Edge source does not exist: ${edge.source}`, path: `edges[${index}].source` });
    if (!ids.has(edge.target)) issues.push({ code: "MISSING_TARGET", message: `Edge target does not exist: ${edge.target}`, path: `edges[${index}].target` });
    if (edge.source === edge.target) issues.push({ code: "SELF_REFERENCE", message: "A node cannot connect to itself.", path: `edges[${index}]` });

    if (ids.has(edge.source) && ids.has(edge.target) && edge.source !== edge.target) {
      outgoing.get(edge.source)?.push(edge.target);
      incoming.set(edge.target, (incoming.get(edge.target) ?? 0) + 1);
    }
  }

  const queue = [...incoming.entries()].filter(([, count]) => count === 0).map(([id]) => id);
  let visited = 0;
  while (queue.length > 0) {
    const id = queue.shift();
    if (!id) continue;
    visited += 1;
    for (const target of outgoing.get(id) ?? []) {
      const remaining = (incoming.get(target) ?? 0) - 1;
      incoming.set(target, remaining);
      if (remaining === 0) queue.push(target);
    }
  }

  if (visited < ids.size) {
    issues.push({ code: "WORKFLOW_CYCLE", message: "Workflow contains a cycle. Remove circular connections before execution.", path: "edges" });
  }

  return { valid: issues.length === 0, issues };
}
