import { createExecutionPlan } from "../workflows/planner";
import { validateWorkflow } from "../workflows/validate";
import type { ExecutionResult, JsonValue, StepResult, WorkflowDefinition } from "../workflows/types";

export interface ExecutionOptions { input?: JsonValue; }
export async function executeWorkflow(workflow: WorkflowDefinition, options: ExecutionOptions = {}): Promise<ExecutionResult> {
  const validation = validateWorkflow(workflow);
  if (!validation.valid) throw new Error(validation.issues.map((issue) => issue.message).join(" "));
  const startedAt = new Date();
  const plan = createExecutionPlan(workflow);
  const outputs = new Map<string, JsonValue>();
  const steps: StepResult[] = [];
  for (const node of plan) {
    const start = Date.now();
    try {
      let output: JsonValue = options.input ?? null;
      if (node.type === "trigger") output = options.input ?? { event: "manual", accepted: true };
      if (node.type === "condition") {
        const expected = node.data.config?.expected;
        const actual = node.data.config?.value;
        output = { matched: expected === actual, value: actual ?? null };
      }
      if (node.type === "http") throw new Error("HTTP execution is not enabled in the local engine. Configure a trusted server-side connector first.");
      if (node.type === "output") output = outputs.get(node.id) ?? (steps.length ? steps[steps.length - 1].output ?? null : null);
      outputs.set(node.id, output);
      steps.push({ nodeId: node.id, status: "success", output, durationMs: Date.now() - start });
    } catch (error) {
      steps.push({ nodeId: node.id, status: "failed", error: error instanceof Error ? error.message : "Unknown execution error", durationMs: Date.now() - start });
      return { workflowId: workflow.id, status: "failed", startedAt: startedAt.toISOString(), finishedAt: new Date().toISOString(), steps };
    }
  }
  return { workflowId: workflow.id, status: "success", startedAt: startedAt.toISOString(), finishedAt: new Date().toISOString(), steps };
}