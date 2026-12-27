"use client";
import { create } from "zustand";
import type { WorkflowDefinition, WorkflowEdge, WorkflowNode } from "@/src/domain/workflows/types";
interface WorkflowState { workflow: WorkflowDefinition; selectedNodeId: string | null; setName(name: string): void; addNode(node: WorkflowNode): void; removeNode(id: string): void; connect(edge: WorkflowEdge): void; selectNode(id: string | null): void; }
const initialWorkflow: WorkflowDefinition = { id: "workflow_local", name: "Untitled workflow", version: 1, nodes: [], edges: [] };
export const useWorkflowStore = create<WorkflowState>((set) => ({
  workflow: initialWorkflow, selectedNodeId: null,
  setName: (name) => set((state) => ({ workflow: { ...state.workflow, name } })),
  addNode: (node) => set((state) => ({ workflow: { ...state.workflow, nodes: [...state.workflow.nodes, node] } })),
  removeNode: (id) => set((state) => ({ workflow: { ...state.workflow, nodes: state.workflow.nodes.filter((node) => node.id !== id), edges: state.workflow.edges.filter((edge) => edge.source !== id && edge.target !== id) }, selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId })),
  connect: (edge) => set((state) => ({ workflow: { ...state.workflow, edges: [...state.workflow.edges, edge] } })),
  selectNode: (id) => set({ selectedNodeId: id })
}));