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

test("keeps every node once in a converging graph", () => {
  const graph: WorkflowDefinition = {
    ...sample,
    nodes: [
      ...sample.nodes,
      { id: "c", type: "http", position: { x: 2, y: 0 }, data: { label: "Parallel" } },
      { id: "d", type: "output", position: { x: 3, y: 0 }, data: { label: "Join" } }
    ],
    edges: [
      { id: "e1", source: "a", target: "b" },
      { id: "e2", source: "a", target: "c" },
      { id: "e3", source: "b", target: "d" },
      { id: "e4", source: "c", target: "d" }
    ]
  };

  const plan = createExecutionPlan(graph);
  assert.equal(plan.length, graph.nodes.length);
  assert.equal(new Set(plan.map((node) => node.id)).size, graph.nodes.length);
  assert.ok(plan.findIndex((node) => node.id === "d") > plan.findIndex((node) => node.id === "b"));
  assert.ok(plan.findIndex((node) => node.id === "d") > plan.findIndex((node) => node.id === "c"));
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


test("rejects duplicate node IDs", () => {
  const duplicated: WorkflowDefinition = {
    ...sample,
    nodes: [
      ...sample.nodes,
      { id: "a", type: "output", position: { x: 2, y: 2 }, data: { label: "Duplicate" } }
    ]
  };

  const result = validateWorkflow(duplicated);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === "DUPLICATE_NODE_ID"));
});

test("rejects duplicate edge IDs", () => {
  const duplicated: WorkflowDefinition = {
    ...sample,
    edges: [
      ...sample.edges,
      { id: "e1", source: "a", target: "b" }
    ]
  };

  const result = validateWorkflow(duplicated);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === "DUPLICATE_EDGE_ID"));
});

test("rejects missing target references", () => {
  const invalid: WorkflowDefinition = {
    ...sample,
    edges: [{ id: "e2", source: "a", target: "missing" }]
  };

  const result = validateWorkflow(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === "MISSING_TARGET"));
});

test("accepts an empty workflow graph", () => {
  const empty: WorkflowDefinition = {
    ...sample,
    nodes: [],
    edges: []
  };

  assert.equal(validateWorkflow(empty).valid, true);
  assert.deepEqual(createExecutionPlan(empty), []);
});

test("respects dependencies in a complex branching graph", () => {
  const graph: WorkflowDefinition = {
    ...sample,
    nodes: [
      { id: "a", type: "trigger", position: { x: 0, y: 0 }, data: { label: "Start" } },
      { id: "b", type: "http", position: { x: 1, y: 0 }, data: { label: "Branch A" } },
      { id: "c", type: "http", position: { x: 1, y: 1 }, data: { label: "Branch B" } },
      { id: "d", type: "condition", position: { x: 2, y: 0 }, data: { label: "Condition" } },
      { id: "e", type: "output", position: { x: 3, y: 0 }, data: { label: "Finish" } }
    ],
    edges: [
      { id: "e1", source: "a", target: "b" },
      { id: "e2", source: "a", target: "c" },
      { id: "e3", source: "b", target: "d" },
      { id: "e4", source: "c", target: "d" },
      { id: "e5", source: "d", target: "e" }
    ]
  };

  const plan = createExecutionPlan(graph);
  const positions = new Map(plan.map((node, index) => [node.id, index]));

  assert.equal(plan.length, graph.nodes.length);
  assert.ok(positions.get("a")! < positions.get("b")!);
  assert.ok(positions.get("a")! < positions.get("c")!);
  assert.ok(positions.get("b")! < positions.get("d")!);
  assert.ok(positions.get("c")! < positions.get("d")!);
  assert.ok(positions.get("d")! < positions.get("e")!);
});

test("rejects empty workflow ID", () => {
  const invalid = { ...sample, id: "" };
  const result = validateWorkflow(invalid);

  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === "WORKFLOW_ID_REQUIRED"));
});

test("rejects invalid workflow version", () => {
  const invalid = { ...sample, version: 0 };
  const result = validateWorkflow(invalid);

  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === "INVALID_VERSION"));
});

test("rejects empty node IDs", () => {
  const invalid: WorkflowDefinition = {
    ...sample,
    nodes: [
      { ...sample.nodes[0], id: "" },
      sample.nodes[1]
    ]
  };

  const result = validateWorkflow(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === "NODE_ID_REQUIRED"));
});

test("rejects self-referencing edges", () => {
  const invalid: WorkflowDefinition = {
    ...sample,
    edges: [{ id: "e1", source: "a", target: "a" }]
  };

  const result = validateWorkflow(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === "SELF_REFERENCE"));
});

test("rejects empty edge IDs", () => {
  const invalid: WorkflowDefinition = {
    ...sample,
    edges: [{ id: "", source: "a", target: "b" }]
  };

  const result = validateWorkflow(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === "EDGE_ID_REQUIRED"));
});
