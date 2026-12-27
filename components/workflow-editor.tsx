"use client";

import { useCallback, useMemo, useState } from "react";
import {
  addEdge, Background, Controls, MiniMap, ReactFlow, ReactFlowProvider,
  Handle, Position, type Connection, type Edge, type Node, type NodeProps
} from "@xyflow/react";
import {
  Activity, ArrowDownToLine, Bell, Bot, Check, ChevronDown, CircleHelp,
  Code2, Copy, Database, GitBranch, Globe2, Layers3, MoreHorizontal,
  Play, Plus, Search, Settings2, Share2, Sparkles, Webhook, Workflow, Zap
} from "lucide-react";

type Kind = "trigger" | "http" | "condition" | "output";
type Data = { label: string; description: string; detail: string; kind: Kind };
type FlowNode = Node<Data>;

const styles: Record<Kind, { icon: typeof Webhook; color: string; tint: string; tag: string }> = {
  trigger: { icon: Webhook, color: "#4dd6a4", tint: "rgba(77,214,164,.13)", tag: "TRIGGER" },
  http: { icon: Globe2, color: "#7ca8ff", tint: "rgba(124,168,255,.13)", tag: "HTTP REQUEST" },
  condition: { icon: GitBranch, color: "#f2bd68", tint: "rgba(242,189,104,.13)", tag: "CONDITION" },
  output: { icon: Activity, color: "#c09cff", tint: "rgba(192,156,255,.13)", tag: "OUTPUT" }
};

function NodeCard({ data }: NodeProps<FlowNode>) {
  const style = styles[data.kind];
  const Icon = style.icon;
  return (
    <div className="node-card">
      {data.kind !== "trigger" && <Handle type="target" position={Position.Left} />}
      <div className="node-head">
        <span className="node-icon" style={{ color: style.color, background: style.tint }}><Icon size={14} /></span>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold text-slate-100">{data.label}</div>
          <div className="mt-0.5 text-[9px] tracking-widest text-slate-500">{style.tag}</div>
        </div>
      </div>
      <div className="node-body">{data.description}<div className="mt-2 font-mono text-[10px] text-slate-400">{data.detail}</div></div>
      {data.kind !== "output" && <Handle type="source" position={Position.Right} />}
      {data.kind === "condition" && <>
        <Handle id="yes" type="source" position={Position.Bottom} style={{ left: "35%", background: "#4dd6a4" }} />
        <Handle id="no" type="source" position={Position.Bottom} style={{ left: "70%", background: "#ef8f8f" }} />
      </>}
    </div>
  );
}

const nodeTypes = { trigger: NodeCard, http: NodeCard, condition: NodeCard, output: NodeCard };

const initialNodes: FlowNode[] = [
  { id: "trigger", type: "trigger", position: { x: 70, y: 170 }, data: { kind: "trigger", label: "Webhook trigger", description: "Starts when an incoming webhook is received.", detail: "POST /hooks/new-order" } },
  { id: "http", type: "http", position: { x: 370, y: 170 }, data: { kind: "http", label: "Fetch customer", description: "Retrieve customer details from your store API.", detail: "GET api.store.dev/customers" } },
  { id: "condition", type: "condition", position: { x: 670, y: 170 }, data: { kind: "condition", label: "Is VIP customer?", description: "Route the workflow based on customer tier.", detail: "customer.tier === 'vip'" } },
  { id: "vip", type: "output", position: { x: 1000, y: 60 }, data: { kind: "output", label: "Send priority alert", description: "Notify the sales team about this order.", detail: "POST /notifications/priority" } },
  { id: "standard", type: "output", position: { x: 1000, y: 300 }, data: { kind: "output", label: "Standard follow-up", description: "Add customer to the follow-up list.", detail: "POST /customers/follow-up" } }
];
const initialEdges: Edge[] = [
  { id: "a", source: "trigger", target: "http", animated: true },
  { id: "b", source: "http", target: "condition", animated: true },
  { id: "c", source: "condition", sourceHandle: "yes", target: "vip", label: "VIP", animated: true, style: { stroke: "#4dd6a4" } },
  { id: "d", source: "condition", sourceHandle: "no", target: "standard", label: "Standard", animated: true, style: { stroke: "#ef8f8f" } }
];

const palette: { kind: Kind; label: string; description: string; icon: typeof Webhook; color: string }[] = [
  { kind: "trigger", label: "Webhook", description: "Start from an event", icon: Webhook, color: "#4dd6a4" },
  { kind: "http", label: "HTTP request", description: "Call an external API", icon: Globe2, color: "#7ca8ff" },
  { kind: "condition", label: "Condition", description: "Branch your workflow", icon: GitBranch, color: "#f2bd68" },
  { kind: "output", label: "Output", description: "Send or transform data", icon: Activity, color: "#c09cff" }
];

function CanvasEditor() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const [selected, setSelected] = useState<string | null>(null);
  const [name, setName] = useState("New order automation");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All changes saved");
  const [running, setRunning] = useState(false);
  const selectedNode = nodes.find((node) => node.id === selected) ?? null;
  const visiblePalette = useMemo(() => palette.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())), [query]);
  const onConnect = useCallback((connection: Connection) => {
    setEdges((current) => addEdge({ ...connection, animated: true }, current));
    setStatus("Workflow updated");
  }, []);

  const addNode = (kind: Kind) => {
    const item = palette.find((entry) => entry.kind === kind);
    if (!item) return;
    const id = crypto.randomUUID();
    const data: Data = { kind, label: item.label, description: item.description, detail: kind === "http" ? "GET https://api.example.com" : "Configure this node" };
    setNodes((current) => [...current, { id, type: kind, position: { x: 220 + Math.random() * 360, y: 110 + Math.random() * 300 }, data }]);
    setSelected(id);
    setStatus("Node added");
  };

  const exportGraph = () => {
    const blob = new Blob([JSON.stringify({ schemaVersion: 1, name, nodes, edges }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "nodeflow-workflow.json"; anchor.click();
    URL.revokeObjectURL(url);
    setStatus("Workflow exported");
  };

  const runPreview = () => {
    if (running) return;
    setRunning(true); setStatus("Running preview…");
    window.setTimeout(() => { setRunning(false); setStatus("Preview completed · no external actions executed"); }, 1000);
  };

  const updateLabel = (label: string) => {
    if (!selected) return;
    setNodes((current) => current.map((node) => node.id === selected ? { ...node, data: { ...node.data, label } } : node));
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="flex min-w-0 items-center gap-3">
          <div className="brand-mark"><Workflow size={19} /></div>
          <div className="hidden sm:block"><div className="text-[13px] font-bold text-white">NodeFlow</div><div className="text-[10px] text-slate-500">WORKSPACE / AUTOMATIONS</div></div>
          <div className="mx-2 hidden h-7 w-px bg-white/10 md:block" />
          <button className="hidden items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 md:flex">Workspace <ChevronDown size={13} /></button>
          <span className="hidden text-slate-600 md:block">/</span>
          <input aria-label="Workflow name" value={name} onChange={(event) => setName(event.target.value)} className="w-36 bg-transparent text-xs font-semibold text-slate-200 outline-none sm:w-52" />
          <span className="hidden text-[10px] text-slate-500 lg:block">{status}</span>
        </div>
        <div className="flex items-center gap-2">
          <button title="Help" className="desktop-only rounded-lg p-2 text-slate-400"><CircleHelp size={16} /></button>
          <button title="Notifications" className="desktop-only rounded-lg p-2 text-slate-400"><Bell size={16} /></button>
          <button className="desktop-only flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"><Share2 size={13} /> Share</button>
          <button onClick={runPreview} disabled={running} className="flex items-center gap-2 rounded-lg bg-violet-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-400 disabled:opacity-60">
            {running ? <Zap size={13} /> : <Play size={13} fill="currentColor" />}{running ? "Running…" : "Test workflow"}
          </button>
          <button title="More options" className="rounded-lg p-2 text-slate-400"><MoreHorizontal size={17} /></button>
        </div>
      </header>

      <section className="workspace">
        <aside className="sidebar flex flex-col gap-6 p-4">
          <div>
            <div className="mb-3 flex items-center justify-between"><span className="muted-label">Builder</span><Settings2 size={14} className="text-slate-500" /></div>
            <div className="space-y-1">
              <div className="flex items-center gap-3 rounded-lg bg-violet-500/10 px-3 py-2.5 text-xs text-violet-200"><Workflow size={15} /> Workflow canvas <span className="ml-auto text-[10px]">⌘ 1</span></div>
              <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-slate-400"><Clock3Icon /> Execution history</div>
              <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-slate-400"><Database size={15} /> Data & variables</div>
              <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-slate-400"><Code2 size={15} /> Code snippets</div>
            </div>
          </div>
          <div>
            <div className="mb-3 flex items-center justify-between"><span className="muted-label">Node library</span><span className="rounded bg-white/5 px-1.5 py-0.5 text-[9px] text-slate-500">04 NODES</span></div>
            <div className="relative mb-3"><Search size={13} className="absolute left-3 top-2.5 text-slate-500" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search nodes..." className="w-full rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-8 pr-3 text-[11px] outline-none placeholder:text-slate-600" /></div>
            <div className="space-y-1">{visiblePalette.map((item) => { const Icon = item.icon; return <button key={item.kind} onClick={() => addNode(item.kind)} className="palette-item"><span className="grid h-8 w-8 place-items-center rounded-lg" style={{ color: item.color, background: item.color + "18" }}><Icon size={15} /></span><span className="min-w-0 flex-1"><span className="block text-xs font-medium">{item.label}</span><span className="mt-0.5 block text-[10px] text-slate-500">{item.description}</span></span><Plus size={14} className="text-slate-600" /></button>; })}</div>
          </div>
          <div className="mt-auto rounded-xl border border-violet-400/15 bg-violet-400/[0.06] p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-violet-200"><Sparkles size={14} /> AI workflow assistant</div>
            <p className="mb-3 text-[10px] leading-relaxed text-slate-400">Describe an automation and let AI help design the flow.</p>
            <button disabled className="flex w-full items-center justify-center gap-2 rounded-lg border border-violet-300/20 bg-violet-400/10 py-2 text-[10px] text-violet-200 opacity-70"><Bot size={13} /> Coming soon</button>
          </div>
        </aside>

        <div className="canvas-wrap">
          <div className="absolute left-5 top-5 z-10 flex items-center gap-2 rounded-lg border border-white/10 bg-[#10141c]/90 px-3 py-2 text-[10px] text-slate-400 shadow-xl"><Layers3 size={13} className="text-violet-300" /> Main flow <span className="text-slate-600">·</span> {nodes.length} nodes <span className="text-slate-600">·</span> {edges.length} connections</div>
          <div className="absolute right-5 top-5 z-10 flex gap-1 rounded-lg border border-white/10 bg-[#10141c]/90 p-1 shadow-xl">
            <button title="Export workflow JSON" onClick={exportGraph} className="rounded-md p-2 text-slate-400 hover:bg-white/5"><ArrowDownToLine size={14} /></button>
            <button title="Copy workflow JSON" onClick={() => { void navigator.clipboard.writeText(JSON.stringify({ schemaVersion: 1, name, nodes, edges }, null, 2)); setStatus("Workflow JSON copied"); }} className="rounded-md p-2 text-slate-400 hover:bg-white/5"><Copy size={14} /></button>
            <button title="Add HTTP node" onClick={() => addNode("http")} className="rounded-md bg-violet-500/15 p-2 text-violet-200"><Plus size={14} /></button>
          </div>
          <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={(changes) => {
            setNodes((current) => current.map((node) => {
              const change = changes.find((entry) => entry.id === node.id);
              if (!change) return node;
              if (change.type === "position" && change.position) return { ...node, position: change.position };
              if (change.type === "select") return { ...node, selected: change.selected };
              return node;
            }).filter((node) => !changes.some((entry) => entry.id === node.id && entry.type === "remove")));
          }} onEdgesChange={(changes) => setEdges((current) => current.filter((edge) => !changes.some((entry) => entry.id === edge.id && entry.type === "remove")))} onConnect={onConnect} onNodeClick={(_, node) => setSelected(node.id)} onPaneClick={() => setSelected(null)} fitView fitViewOptions={{ padding: .22 }} minZoom={.25} maxZoom={1.6} deleteKeyCode={["Backspace", "Delete"]} proOptions={{ hideAttribution: true }}>
            <Background color="#65718a" gap={22} size={1} /><Controls position="bottom-left" /><MiniMap position="bottom-right" nodeColor={(node) => styles[(node.data as Data).kind]?.color ?? "#8b83a8"} maskColor="rgba(7,10,15,.72)" />
          </ReactFlow>
          <div className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-4 rounded-lg border border-white/10 bg-[#10141c]/90 px-4 py-2 text-[10px] text-slate-500 shadow-xl md:flex"><span>Space to pan</span><span>Scroll to zoom</span><span>Drag nodes to arrange</span></div>
        </div>

        <aside className="inspector p-4">
          <div className="mb-5 flex items-center justify-between"><span className="muted-label">Inspector</span><MoreHorizontal size={16} className="text-slate-500" /></div>
          {selectedNode ? <div className="space-y-4">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-white"><Settings2 size={14} className="text-violet-300" /> Node settings</div>
              <label className="mb-1.5 block text-[10px] text-slate-500">Node name</label>
              <input value={selectedNode.data.label} onChange={(event) => updateLabel(event.target.value)} className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-xs text-slate-200 outline-none focus:border-violet-400/50" />
              <div className="mb-1.5 mt-4 text-[10px] text-slate-500">Node type</div><div className="rounded-lg bg-white/[0.04] px-3 py-2 text-xs capitalize text-slate-300">{selectedNode.data.kind}</div>
              <div className="mb-1.5 mt-4 text-[10px] text-slate-500">Description</div><p className="text-[11px] leading-relaxed text-slate-400">{selectedNode.data.description}</p>
            </div>
            <button onClick={() => { setNodes((current) => current.filter((node) => node.id !== selected)); setEdges((current) => current.filter((edge) => edge.source !== selected && edge.target !== selected)); setSelected(null); }} className="w-full rounded-lg border border-rose-400/20 px-3 py-2 text-xs text-rose-300 hover:bg-rose-400/10">Delete node</button>
          </div> : <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 px-5 text-center"><div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-white/[0.04] text-slate-500"><Settings2 size={17} /></div><div className="text-xs font-medium text-slate-300">Nothing selected</div><p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">Select a node on the canvas to inspect and edit its settings.</p></div>}
          <div className="mt-6"><div className="mb-3 flex items-center justify-between"><span className="muted-label">Workflow details</span><Zap size={13} className="text-amber-300" /></div><div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-3"><div className="flex justify-between text-[10px]"><span className="text-slate-500">Status</span><span className="text-emerald-300">{running ? "Preview running" : "Draft"}</span></div><div className="flex justify-between text-[10px]"><span className="text-slate-500">Nodes</span><span className="text-slate-300">{nodes.length}</span></div><div className="flex justify-between text-[10px]"><span className="text-slate-500">Connections</span><span className="text-slate-300">{edges.length}</span></div><div className="flex justify-between text-[10px]"><span className="text-slate-500">Execution</span><span className="text-slate-300">Preview only</span></div></div></div>
          <div className="mt-6 rounded-xl border border-white/10 p-3"><div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-200"><Database size={14} className="text-sky-300" /> Workflow data</div><p className="text-[10px] leading-relaxed text-slate-500">Export the current graph as JSON to save it or reuse it elsewhere.</p></div>
        </aside>
      </section>
    </main>
  );
}

function Clock3Icon() { return <Activity size={15} />; }

export function WorkflowEditor() {
  return <ReactFlowProvider><CanvasEditor /></ReactFlowProvider>;
}