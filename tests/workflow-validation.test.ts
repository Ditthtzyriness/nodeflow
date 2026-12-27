import test from "node:test";
import assert from "node:assert/strict";
import { validateWorkflow } from "../src/domain/workflows/validate";
import { createExecutionPlan } from "../src/domain/workflows/planner";
import type { WorkflowDefinition } from "../src/domain/workflows/types";

const sample: WorkflowDefinition = {
  id: "wf_1",
  name: "Example",
  version: 1,
  nodes: [
    { id: "a", type: "trigger", position: { x: 0, y: 0 }, data: { label: "Start" } },
    { id: "b", type: "output", position: { x: 1, y: 1 }, data: { label: "Finish" } }
  ],
  edges: [{ id: "e1", source: "a", target: "b" }]
};

test("accepts a valid workflow graph", () => assert.equal(validateWorkflow(sample).valid, true));

test("rejects missing edge references", () => {
  const result = validateWorkflow({ ...sample, edges: [{ id: "e1", source: "missing", target: "b" }] });
  assert.equal(result.valid, false);
  assert.equal(result.issues[0].code, "MISSING_SOURCE");
});

test("creates a topological execution plan", () => {
  assert.deepEqual(createExecutionPlan(sample).map((node) => node.id), ["a", "b"]);
});

test("rejects cyclic dependencies during validation", () => {
  const cyclic = {
    ...sample,
    edges: [
      { id: "e1", source: "a", target: "b" },
      { id: "e2", source: "b", target: "a" }
    ]
  };
  const result = validateWorkflow(cyclic);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === "WORKFLOW_CYCLE"));
  assert.throws(() => createExecutionPlan(cyclic), /cycle/);
});

test("allows disconnected acyclic nodes", () => {
  const disconnected = {
    ...sample,
    nodes: [...sample.nodes, { id: "c", type: "output" as const, position: { x: 2, y: 2 }, data: { label: "Independent" } }]
  };
  assert.equal(validateWorkflow(disconnected).valid, true);
});
