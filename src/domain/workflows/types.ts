export type NodeKind = "trigger" | "http" | "condition" | "output";
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
export interface WorkflowNodeData { label: string; description?: string; config?: Record<string, JsonValue>; }
export interface WorkflowNode { id: string; type: NodeKind; position: { x: number; y: number }; data: WorkflowNodeData; }
export interface WorkflowEdge { id: string; source: string; target: string; sourceHandle?: string | null; targetHandle?: string | null; }
export interface WorkflowDefinition { id: string; name: string; version: number; nodes: WorkflowNode[]; edges: WorkflowEdge[]; }
export interface ValidationIssue { code: string; message: string; path?: string; }
export interface WorkflowValidation { valid: boolean; issues: ValidationIssue[]; }
export type ExecutionStatus = "success" | "failed" | "skipped";
export interface StepResult { nodeId: string; status: ExecutionStatus; output?: JsonValue; error?: string; durationMs: number; }
export interface ExecutionResult { workflowId: string; status: "success" | "failed"; startedAt: string; finishedAt: string; steps: StepResult[]; }