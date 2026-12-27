import { validateWorkflow } from "@/src/domain/workflows/validate";
import type { WorkflowDefinition } from "@/src/domain/workflows/types";
export function validateWorkflowInput(input: unknown) {
  if (!input || typeof input !== "object") return { valid: false, issues: [{ code: "INVALID_BODY", message: "Request body must be a workflow object." }] };
  const candidate = input as WorkflowDefinition;
  if (!Array.isArray(candidate.nodes) || !Array.isArray(candidate.edges) || typeof candidate.id !== "string" || typeof candidate.name !== "string" || typeof candidate.version !== "number") {
    return { valid: false, issues: [{ code: "INVALID_SCHEMA", message: "Workflow must include id, name, version, nodes, and edges." }] };
  }
  return validateWorkflow(candidate);
}