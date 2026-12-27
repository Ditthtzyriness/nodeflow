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
  for (const [index, edge] of workflow.edges.entries()) {
    if (edgeIds.has(edge.id)) issues.push({ code: "DUPLICATE_EDGE_ID", message: `Duplicate edge id: ${edge.id}`, path: `edges[${index}].id` });
    edgeIds.add(edge.id);
    if (!ids.has(edge.source)) issues.push({ code: "MISSING_SOURCE", message: `Edge source does not exist: ${edge.source}`, path: `edges[${index}].source` });
    if (!ids.has(edge.target)) issues.push({ code: "MISSING_TARGET", message: `Edge target does not exist: ${edge.target}`, path: `edges[${index}].target` });
    if (edge.source === edge.target) issues.push({ code: "SELF_REFERENCE", message: "A node cannot connect to itself.", path: `edges[${index}]` });
  }
  return { valid: issues.length === 0, issues };
}