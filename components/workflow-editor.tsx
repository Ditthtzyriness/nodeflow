"use client";

import { useCallback, useMemo, useState } from "react";
import {
  addEdge, applyEdgeChanges, applyNodeChanges, Background, Controls, MiniMap,
  ReactFlow, ReactFlowProvider, Handle, Position,
  type Connection, type Edge, type Node, type NodeProps
} from "@xyflow/react";
import {
  Activity, ArrowDownToLine, Bell, BookOpen, Bot, Check, ChevronDown,
  CircleHelp, Clock3, Code2, Copy, Database, Ellipsis, FileJson2, GitBranch,
  Globe2, Layers3, LayoutDashboard, Plus, Search, Settings2, Share2,
  Sparkles, Webhook, Workflow, X, Play, Save, RotateCcw, Trash2
} from "lucide-react";

type Kind = "trigger" | "http" | "condition" | "output";
type NodeData = { label: string; description: string; detail: string; kind: Kind };
type FlowNode = Node<NodeData>;

const palette: { kind: Kind; label: string; description: string; icon: typeof Webhook; color: string; soft: string }[] = [
  { kind: "trigger", label: "Webhook", description: "Start from an incoming event", icon: Webhook, color: "#16866b", soft: "#e4f5ee" },
  { kind: "http", label: "HTTP request", description: "Connect to any API endpoint", icon: Globe2, color: "#4267d5", soft: "#e9efff" },
  { kind: "condition", label: "Condition", description: "Branch with logical rules", icon: GitBranch, color: "#bd762b", soft: "#fff1df" },
  { kind: "output", label: "Output", description: "Send or transform data", icon: Activity, color: "#8055c7", soft: "#f1eaff" }
];

const initialNodes: FlowNode[] = [
  { id: "trigger", type: "trigger", position: { x: 80, y: 180 }, data: { kind: "trigger", label: "New order received", description: "Starts when a customer places an order.", detail: "POST /hooks/new-order" } },
  { id: "http", type: "http", position: { x: 390, y: 180 }, data: { kind: "http", label: "Fetch customer", description: "Retrieve customer details from your store API.", detail: "GET /customers/:id" } },
  { id: "condition", type: "condition", position: { x: 700, y: 180 }, data: { kind: "condition", label: "Is VIP customer?", description: "Route the workflow based on customer tier.", detail: "customer.tier === 'vip'" } },
  { id: "vip", type: "output", position: { x: 1030, y: 65 }, data: { kind: "output", label: "Priority alert", description: "Notify the sales team about this order.", detail: "POST /notifications/priority" } },
  { id: "standard", type: "output", position: { x: 1030, y: 315 }, data: { kind: "output", label: "Standard follow-up", description: "Add customer to the follow-up list.", detail: "POST /customers/follow-up" } }
];
const initialEdges: Edge[] = [
  { id: "e1", source: "trigger", target: "http", animated: true },
  { id: "e2", source: "http", target: "condition", animated: true },
  { id: "e3", source: "condition", sourceHandle: "yes", target: "vip", label: "YES", animated: true, style: { stroke: "#16866b", strokeWidth: 2 } },
  { id: "e4", source: "condition", sourceHandle: "no", target: "standard", label: "NO", animated: true, style: { stroke: "#bd762b", strokeWidth: 2 } }
];

function NodeCard({ data, selected }: NodeProps<FlowNode>) {
  const item = palette.find((entry) => entry.kind === data.kind)!;
  const Icon = item.icon;
  return (
    <div className={`node-card ${selected ? "node-card-selected" : ""}`}>
      {data.kind !== "trigger" && <Handle type="target" position={Position.Left} />}
      <div className="node-card-top">
        <span className="node-icon" style={{ color: item.color, background: item.soft }}><Icon size={16} /></span>
        <span className="node-kind">{item.label}</span>
        <span className="node-menu-dot">•••</span>
      </div>
      <div className="node-card-title">{data.label}</div>
      <div className="node-card-description">{data.description}</div>
      <div className="node-card-detail"><Code2 size={11} /> {data.detail}</div>
      {data.kind !== "output" && <Handle type="source" position={Position.Right} />}
      {data.kind === "condition" && <>
        <Handle id="yes" type="source" position={Position.Bottom} style={{ left: "34%", background: "#16866b" }} />
        <Handle id="no" type="source" position={Position.Bottom} style={{ left: "70%", background: "#bd762b" }} />
      </>}
    </div>
  );
}
const nodeTypes = { trigger: NodeCard, http: NodeCard, condition: NodeCard, output: NodeCard };

type Panel = "builder" | "history" | "variables" | "snippets";
type RunRecord = { id: number; time: string; status: string; duration: string };

function CanvasEditor() {
  const [nodes, setNodes] = useState<FlowNode[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  const [selected, setSelected] = useState<string | null>(null);
  const [name, setName] = useState("New order automation");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All changes saved");
  const [running, setRunning] = useState(false);
  const [activePanel, setActivePanel] = useState<Panel>("builder");
  const [mobileDrawer, setMobileDrawer] = useState<"library" | "inspector" | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [savedAt, setSavedAt] = useState("Not saved yet");
  const selectedNode = nodes.find((node) => node.id === selected) ?? null;
  const visiblePalette = useMemo(() => palette.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()) || item.description.toLowerCase().includes(query.toLowerCase())), [query]);
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2600); };
  const onConnect = useCallback((connection: Connection) => {
    setEdges((current) => addEdge({ ...connection, animated: true }, current));
    setStatus("Unsaved changes");
  }, []);

  const addNode = (kind: Kind) => {
    const item = palette.find((entry) => entry.kind === kind);
    if (!item) return;
    const id = crypto.randomUUID();
    const data: NodeData = { kind, label: item.label, description: item.description, detail: kind === "http" ? "GET https://api.example.com" : "Configure this node" };
    setNodes((current) => [...current, { id, type: kind, position: { x: 260 + Math.random() * 280, y: 100 + Math.random() * 260 }, data }]);
    setSelected(id); setStatus("Unsaved changes"); notify(`${item.label} node added`);
  };
  const exportGraph = () => {
    const blob = new Blob([JSON.stringify({ schemaVersion: 1, name, nodes, edges }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "nodeflow-workflow.json"; anchor.click(); URL.revokeObjectURL(url);
    notify("Workflow JSON exported");
  };
  const copyGraph = async () => {
    try { await navigator.clipboard.writeText(JSON.stringify({ schemaVersion: 1, name, nodes, edges }, null, 2)); notify("Workflow JSON copied to clipboard"); }
    catch { notify("Clipboard access is unavailable in this browser"); }
  };
  const saveGraph = () => {
    try {
      localStorage.setItem("nodeflow:draft", JSON.stringify({ schemaVersion: 1, name, nodes, edges }));
      setSavedAt(new Date().toLocaleTimeString()); setStatus("All changes saved"); notify("Draft saved on this device");
    } catch { notify("Could not save draft in this browser"); }
  };
  const loadGraph = () => {
    try {
      const raw = localStorage.getItem("nodeflow:draft");
      if (!raw) { notify("No saved draft found on this device"); return; }
      const draft = JSON.parse(raw);
      if (!Array.isArray(draft.nodes) || !Array.isArray(draft.edges)) throw new Error("Invalid draft");
      setName(typeof draft.name === "string" ? draft.name : "Untitled workflow");
      setNodes(draft.nodes); setEdges(draft.edges); setSelected(null); setStatus("Draft restored"); notify("Saved draft restored");
    } catch { notify("Saved draft could not be read"); }
  };
  const resetGraph = () => {
    setNodes(initialNodes); setEdges(initialEdges); setName("New order automation"); setSelected(null); setStatus("Unsaved changes"); setMenuOpen(false); notify("Starter workflow restored");
  };
  const runPreview = () => {
    if (running) return;
    setRunning(true); setStatus("Preview running…");
    window.setTimeout(() => {
      setRunning(false); setStatus("Preview completed");
      setRuns((current) => [{ id: Date.now(), time: new Date().toLocaleTimeString(), status: "Success", duration: "1.0s" }, ...current]);
      notify("Preview completed — no external actions were executed");
    }, 1100);
  };
  const updateLabel = (label: string) => {
    if (!selected) return;
    setNodes((current) => current.map((node) => node.id === selected ? { ...node, data: { ...node.data, label } } : node));
    setStatus("Unsaved changes");
  };
  const deleteSelected = () => {
    if (!selected) return;
    setNodes((current) => current.filter((node) => node.id !== selected));
    setEdges((current) => current.filter((edge) => edge.source !== selected && edge.target !== selected));
    setSelected(null); setStatus("Unsaved changes"); notify("Node deleted");
  };
  const shareWorkflow = async () => {
    try { await navigator.clipboard.writeText(window.location.href); notify("Workspace URL copied — this is not a public workflow share link"); }
    catch { notify("Clipboard access is unavailable in this browser"); }
  };

  return (
    <main className="nf-app">
      <header className="nf-topbar">
        <div className="nf-brand">
          <div className="nf-brand-mark"><Workflow size={20} strokeWidth={2.4} /></div>
          <div><div className="nf-brand-name">nodeflow<span>.</span></div><div className="nf-brand-caption">AUTOMATION STUDIO</div></div>
          <div className="nf-top-divider" />
          <div className="nf-breadcrumb"><span>Workspace</span><span className="nf-slash">/</span><strong>My workflows</strong></div>
        </div>
        <div className="nf-top-actions">
          <span className="nf-save-state"><span className="nf-status-dot" />{status}</span>
          <button className="nf-icon-button" aria-label="Help" title="Help and shortcuts" onClick={() => setHelpOpen(true)}><CircleHelp size={18} /></button>
          <button className="nf-icon-button" aria-label="Notifications" title="Notifications" onClick={() => notify(runs.length ? `${runs.length} preview run(s) recorded` : "You're all caught up")}><Bell size={18} /></button>
          <button className="nf-button nf-button-quiet nf-share-button" onClick={shareWorkflow}><Share2 size={15} /> Share</button>
          <button className="nf-button nf-button-primary" onClick={runPreview} disabled={running}><Play size={14} fill="currentColor" />{running ? "Running preview" : "Test workflow"}</button>
          <div className="nf-menu-wrap">
            <button className="nf-icon-button" aria-label="More actions" title="More actions" onClick={() => setMenuOpen((value) => !value)}><Ellipsis size={20} /></button>
            {menuOpen && <div className="nf-dropdown">
              <button onClick={saveGraph}><Save size={15} /> Save draft</button>
              <button onClick={loadGraph}><RotateCcw size={15} /> Restore saved draft</button>
              <button onClick={copyGraph}><Copy size={15} /> Copy workflow JSON</button>
              <button onClick={exportGraph}><FileJson2 size={15} /> Export JSON</button>
              <div className="nf-dropdown-line" />
              <button className="nf-danger-action" onClick={resetGraph}><Trash2 size={15} /> Reset starter flow</button>
            </div>}
          </div>
        </div>
      </header>

      <div className="nf-projectbar">
        <div className="nf-project-title">
          <div className="nf-project-icon"><Workflow size={17} /></div>
          <input aria-label="Workflow name" value={name} onChange={(event) => { setName(event.target.value); setStatus("Unsaved changes"); }} />
          <span className="nf-draft-pill">DRAFT</span>
        </div>
        <div className="nf-project-meta"><span><Layers3 size={13} /> {nodes.length} steps</span><span><GitBranch size={13} /> {edges.length} connections</span><span className="nf-saved-time">Saved {savedAt}</span></div>
        <div className="nf-project-actions">
          <button className="nf-button nf-button-quiet" onClick={saveGraph}><Save size={14} /> Save</button>
          <button className="nf-button nf-button-quiet nf-export-button" onClick={exportGraph}><ArrowDownToLine size={14} /> Export</button>
        </div>
      </div>

      <section className="nf-workspace">
        <aside className={`nf-sidebar ${mobileDrawer === "library" ? "is-open" : ""}`}>
          <div className="nf-side-label">WORKSPACE</div>
          <nav className="nf-nav">
            <button className={activePanel === "builder" ? "active" : ""} onClick={() => setActivePanel("builder")}><LayoutDashboard size={17} /> Workflow builder <span className="nf-nav-shortcut">⌘ 1</span></button>
            <button className={activePanel === "history" ? "active" : ""} onClick={() => setActivePanel("history")}><Clock3 size={17} /> Run history <span className="nf-nav-count">{runs.length}</span></button>
            <button className={activePanel === "variables" ? "active" : ""} onClick={() => setActivePanel("variables")}><Database size={17} /> Variables</button>
            <button className={activePanel === "snippets" ? "active" : ""} onClick={() => setActivePanel("snippets")}><Code2 size={17} /> Code snippets</button>
          </nav>
          <div className="nf-sidebar-rule" />
          <div className="nf-side-label nf-library-label">NODE LIBRARY <span>04</span></div>
          <div className="nf-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a node..." aria-label="Search nodes" /><kbd>/</kbd></div>
          <div className="nf-node-library">
            {visiblePalette.map((item) => { const Icon = item.icon; return <button className="nf-palette-item" key={item.kind} onClick={() => addNode(item.kind)}>
              <span className="nf-palette-icon" style={{ color: item.color, background: item.soft }}><Icon size={17} /></span>
              <span className="nf-palette-copy"><strong>{item.label}</strong><small>{item.description}</small></span><Plus size={15} className="nf-palette-plus" />
            </button>; })}
            {visiblePalette.length === 0 && <div className="nf-empty-search">No nodes match “{query}”</div>}
          </div>
          <div className="nf-ai-card">
            <div className="nf-ai-icon"><Sparkles size={16} /></div>
            <div className="nf-ai-title">Build with AI</div>
            <p>Describe a process and get a workflow starting point.</p>
            <button onClick={() => notify("AI workflow generation is coming soon")}>Explore assistant <span>↗</span></button>
            <span className="nf-coming-soon">COMING SOON</span>
          </div>
          <div className="nf-sidebar-footer"><span className="nf-avatar">N</span><span><strong>Personal workspace</strong><small>Free plan · Local prototype</small></span><ChevronDown size={15} /></div>
        </aside>

        {mobileDrawer && <button className="nf-drawer-backdrop" aria-label="Close panel" onClick={() => setMobileDrawer(null)} />}
        <div className="nf-canvas-area">
          <div className="nf-canvas-toolbar">
            <div><span className="nf-canvas-kicker">CANVAS</span><strong>Order processing</strong><span className="nf-live-badge"><i /> LOCAL</span></div>
            <div className="nf-canvas-tools">
              <button title="Copy workflow JSON" onClick={copyGraph}><Copy size={15} /></button>
              <button title="Export workflow JSON" onClick={exportGraph}><ArrowDownToLine size={15} /></button>
              <button className="nf-add-quick" title="Add HTTP request" onClick={() => addNode("http")}><Plus size={15} /> Add step</button>
            </div>
          </div>
          <div className="nf-canvas">
            <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes}
              onNodesChange={(changes) => { setNodes((current) => applyNodeChanges(changes, current)); setStatus("Unsaved changes"); }}
              onEdgesChange={(changes) => { setEdges((current) => applyEdgeChanges(changes, current)); setStatus("Unsaved changes"); }}
              onConnect={onConnect} onNodeClick={(_, node) => { setSelected(node.id); setActivePanel("builder"); if (window.matchMedia("(max-width: 900px)").matches) setMobileDrawer("inspector"); }} onPaneClick={() => setSelected(null)}
              fitView fitViewOptions={{ padding: 0.2 }} minZoom={0.2} maxZoom={1.7}
              deleteKeyCode={["Backspace", "Delete"]} proOptions={{ hideAttribution: true }}>
              <Background color="#d7dce6" gap={24} size={1} />
              <Controls position="bottom-left" />
              <MiniMap position="bottom-right" nodeColor={(node) => palette.find((item) => item.kind === (node.data as NodeData).kind)?.color ?? "#8b91a0"} maskColor="rgba(245,247,251,.72)" />
            </ReactFlow>
            <div className="nf-canvas-hint"><span>⌘</span> Drag to connect <i /> Scroll to zoom <i /> Select a node to edit</div>
          </div>
          <div className="nf-canvas-footer"><span><span className="nf-green-dot" /> All systems operational</span><span>Workflow engine <strong>Preview mode</strong></span><span>Zoom and pan enabled</span></div>
          <nav className="nf-mobile-dock" aria-label="Workspace tools">
            <button onClick={() => setMobileDrawer(mobileDrawer === "library" ? null : "library")} aria-pressed={mobileDrawer === "library"}><Layers3 size={18} /><span>Nodes</span></button>
            <button onClick={() => addNode("http")}><Plus size={19} /><span>Add step</span></button>
            <button onClick={() => { setActivePanel("builder"); setMobileDrawer(mobileDrawer === "inspector" ? null : "inspector"); }} aria-pressed={mobileDrawer === "inspector"}><Settings2 size={18} /><span>Inspect</span></button>
            <button onClick={() => { setActivePanel("history"); setMobileDrawer("inspector"); }}><Clock3 size={18} /><span>History</span></button>
          </nav>
        </div>

        <aside className={`nf-inspector ${mobileDrawer === "inspector" ? "is-open" : ""}`}>
          {activePanel === "builder" ? <>
            <div className="nf-inspector-heading"><div><span className="nf-side-label">CONFIGURATION</span><h2>Inspector</h2></div><Settings2 size={18} /></div>
            {selectedNode ? <div className="nf-inspector-content">
              <div className="nf-selected-type"><span className="nf-selected-icon" style={{ color: palette.find((item) => item.kind === selectedNode.data.kind)?.color, background: palette.find((item) => item.kind === selectedNode.data.kind)?.soft }}>{(() => { const Icon = palette.find((item) => item.kind === selectedNode.data.kind)!.icon; return <Icon size={17} />; })()}</span><span><strong>{selectedNode.data.kind}</strong><small>Workflow node</small></span><span className="nf-config-tag">EDITING</span></div>
              <label className="nf-field-label" htmlFor="node-label">Node name</label>
              <input id="node-label" className="nf-field" value={selectedNode.data.label} onChange={(event) => updateLabel(event.target.value)} />
              <div className="nf-field-label">Node type</div><div className="nf-readonly-field">{selectedNode.data.kind}</div>
              <div className="nf-field-label">Description</div><p className="nf-description">{selectedNode.data.description}</p>
              <div className="nf-field-label">Configuration</div><div className="nf-code-field"><Code2 size={13} />{selectedNode.data.detail}</div>
              <div className="nf-inspector-note"><CircleHelp size={15} /><span>Changes update the canvas immediately. Save your draft to keep them on this device.</span></div>
              <button className="nf-delete-button" onClick={deleteSelected}><Trash2 size={15} /> Delete node</button>
            </div> : <div className="nf-inspector-empty"><div className="nf-empty-icon"><MousePointerIcon /></div><strong>Nothing selected yet</strong><p>Choose a node on the canvas to inspect its settings and make changes.</p><button onClick={() => addNode("http")}><Plus size={14} /> Add your first step</button></div>}
            <div className="nf-inspector-bottom"><span className="nf-side-label">WORKFLOW SUMMARY</span><div className="nf-summary-grid"><div><strong>{nodes.length}</strong><small>Steps</small></div><div><strong>{edges.length}</strong><small>Connections</small></div><div><strong>{runs.length}</strong><small>Test runs</small></div></div><div className="nf-preview-note">Preview mode <span>External actions are disabled</span></div></div>
          </> : <PanelContent panel={activePanel} runs={runs} onCopy={copyGraph} onExport={exportGraph} />}
        </aside>
      </section>

      {helpOpen && <div className="nf-modal-backdrop" onClick={() => setHelpOpen(false)}><div className="nf-modal" onClick={(event) => event.stopPropagation()}>
        <div className="nf-modal-head"><div><span className="nf-side-label">NODEFLOW GUIDE</span><h2>Quick help</h2></div><button className="nf-icon-button" onClick={() => setHelpOpen(false)} aria-label="Close help"><X size={18} /></button></div>
        <div className="nf-help-list"><div><strong>Build a workflow</strong><p>Choose a node from the library or press Add step. Drag from a node handle to another node to connect them.</p></div><div><strong>Edit a node</strong><p>Select any node to edit its name and inspect its configuration in the right panel.</p></div><div><strong>Save and export</strong><p>Save stores a local draft in this browser. Export downloads a portable JSON file.</p></div><div><strong>Test workflow</strong><p>Test workflow runs a local UI preview only. It does not call external APIs or execute real automations.</p></div></div>
        <button className="nf-button nf-button-primary nf-modal-done" onClick={() => setHelpOpen(false)}>Got it</button>
      </div></div>}
      {toast && <div className="nf-toast"><Check size={16} />{toast}</div>}
    </main>
  );
}

function MousePointerIcon() { return <Workflow size={22} />; }

function PanelContent({ panel, runs, onCopy, onExport }: { panel: Panel; runs: RunRecord[]; onCopy: () => void; onExport: () => void }) {
  if (panel === "history") return <div className="nf-panel-content"><span className="nf-side-label">ACTIVITY</span><h2>Run history</h2><p className="nf-panel-subtitle">Recent local workflow previews.</p>{runs.length ? runs.map((run) => <div className="nf-run-item" key={run.id}><span className="nf-run-check"><Check size={14} /></span><span><strong>Preview completed</strong><small>{run.time} · {run.duration}</small></span><em>{run.status}</em></div>) : <div className="nf-panel-empty"><Clock3 size={24} /><strong>No runs yet</strong><p>Run a workflow preview to see activity here.</p></div>}</div>;
  if (panel === "variables") return <div className="nf-panel-content"><span className="nf-side-label">DATA</span><h2>Variables</h2><p className="nf-panel-subtitle">Values available to this workflow.</p><div className="nf-variable-row"><code>workflow.name</code><span>String</span><strong>New order automation</strong></div><div className="nf-variable-row"><code>workflow.steps</code><span>Number</span><strong>Dynamic</strong></div><div className="nf-panel-tip"><Database size={16} /> Runtime variables will be populated when a connected execution engine is configured.</div></div>;
  return <div className="nf-panel-content"><span className="nf-side-label">DEVELOPER TOOLS</span><h2>Code snippets</h2><p className="nf-panel-subtitle">Export or copy your workflow definition.</p><div className="nf-snippet-card"><div><FileJson2 size={18} /><strong>Workflow JSON</strong></div><p>Portable graph definition including node positions, configuration, and connections.</p><button onClick={onCopy}><Copy size={14} /> Copy JSON</button><button onClick={onExport}><ArrowDownToLine size={14} /> Download file</button></div><div className="nf-panel-tip"><BookOpen size={16} /> API execution and custom code nodes are planned for a future release.</div></div>;
}

export function WorkflowEditor() {
  return <ReactFlowProvider><CanvasEditor /></ReactFlowProvider>;
}
