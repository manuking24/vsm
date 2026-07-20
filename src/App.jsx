import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlow, Background, Controls, MiniMap, addEdge,
  useNodesState, useEdgesState, getNodesBounds, getViewportForBounds,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { toPng } from 'html-to-image';

import ProcessNode from './nodes/ProcessNode';
import InventoryNode from './nodes/InventoryNode';
import EntityNode from './nodes/EntityNode';
import ControlNode from './nodes/ControlNode';
import Inspector from './components/Inspector';
import MetricsBar from './components/MetricsBar';
import ComparePanel from './components/ComparePanel';
import Ladder from './components/Ladder';
import { metrics, orderedStages, fmtSec } from './lib/metrics';
import { seedProject, newId } from './lib/seed';
import { loadProject, saveProject } from './lib/storage';

const nodeTypes = { process: ProcessNode, inventory: InventoryNode, entity: EntityNode, control: ControlNode };
const defaultEdgeOptions = { type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 } };
const slugify = (s) => (s || 'value-stream').replace(/\s+/g, '-').toLowerCase();

export default function App() {
  const [project, setProject] = useState(() => loadProject() || seedProject());
  const [active, setActive] = useState('current');
  const [compare, setCompare] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [nodes, setNodes, onNodesChange] = useNodesState(project.graphs[active].nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(project.graphs[active].edges);

  // Snapshot of the whole project with the live active graph folded back in.
  const currentProject = useCallback(
    () => ({ ...project, graphs: { ...project.graphs, [active]: { nodes, edges } } }),
    [project, active, nodes, edges],
  );

  useEffect(() => { saveProject(currentProject()); }, [currentProject]);

  const { demand, availableTime } = project.meta;

  // Inject demand so inventory nodes can display days-of-stock.
  const displayNodes = useMemo(
    () => nodes.map((n) => (n.data.kind === 'inventory' ? { ...n, data: { ...n.data, demand } } : n)),
    [nodes, demand],
  );

  const stages = useMemo(() => orderedStages(nodes), [nodes]);
  const m = useMemo(() => metrics(stages, demand, availableTime), [stages, demand, availableTime]);
  const otherGraph = active === 'current' ? project.graphs.future : project.graphs.current;
  const otherMetrics = useMemo(
    () => metrics(orderedStages(otherGraph.nodes), demand, availableTime),
    [otherGraph, demand, availableTime],
  );

  const selectedNode = nodes.find((n) => n.id === selectedId) || null;

  // ---- graph mutations ----
  const onConnect = useCallback((params) => setEdges((es) => addEdge(params, es)), [setEdges]);
  const maxX = () => nodes.reduce((mx, n) => Math.max(mx, n.position.x), 0);

  const addProcess = () => {
    const node = { id: newId(), type: 'process', position: { x: maxX() + 200, y: 220 },
      data: { kind: 'process', name: 'New process', ct: 30, co: 0, uptime: 100, ops: 1 } };
    setNodes((ns) => [...ns, node]); setSelectedId(node.id);
  };
  const addInventory = () => {
    const node = { id: newId(), type: 'inventory', position: { x: maxX() + 200, y: 240 },
      data: { kind: 'inventory', name: 'Inventory', qty: 500 } };
    setNodes((ns) => [...ns, node]); setSelectedId(node.id);
  };
  const updateNode = (id, data) => setNodes((ns) => ns.map((n) => (n.id === id ? { ...n, data } : n)));
  const deleteNode = (id) => {
    setNodes((ns) => ns.filter((n) => n.id !== id));
    setEdges((es) => es.filter((e) => e.source !== id && e.target !== id));
    setSelectedId(null);
  };

  // ---- current / future switching ----
  const switchState = (target) => {
    if (target === active) return;
    const snap = currentProject();
    setProject(snap);
    setNodes(snap.graphs[target].nodes);
    setEdges(snap.graphs[target].edges);
    setActive(target);
    setSelectedId(null);
  };

  const cloneToFuture = () => {
    const src = active === 'current' ? { nodes, edges } : project.graphs.current;
    const idMap = {};
    const nn = src.nodes.map((n) => {
      const id = newId(); idMap[n.id] = id;
      return { ...n, id, selected: false, data: { ...n.data }, position: { ...n.position } };
    });
    const ne = src.edges.map((e) => ({
      ...e, id: `e_${idMap[e.source]}_${idMap[e.target]}`,
      source: idMap[e.source], target: idMap[e.target],
    }));
    setProject((p) => ({ ...p, graphs: { ...p.graphs, current: { nodes, edges }, future: { nodes: nn, edges: ne } } }));
    setNodes(nn); setEdges(ne); setActive('future'); setSelectedId(null);
  };

  // ---- import / export ----
  const fileRef = useRef();
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(currentProject(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${slugify(project.meta.name)}.vsm.json`;
    a.click();
  };
  const importJSON = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const p = JSON.parse(reader.result);
        if (p.graphs?.current && p.meta) {
          setProject(p); setActive('current');
          setNodes(p.graphs.current.nodes); setEdges(p.graphs.current.edges);
          setSelectedId(null);
        } else alert("That file isn't a Stream value-stream map.");
      } catch { alert("Couldn't read that file."); }
    };
    reader.readAsText(file); e.target.value = '';
  };
  const exportPNG = () => {
    if (!nodes.length) return;
    const bounds = getNodesBounds(nodes);
    const w = 1800, h = 1000;
    const vp = getViewportForBounds(bounds, w, h, 0.5, 2, 0.12);
    const el = document.querySelector('.react-flow__viewport');
    toPng(el, {
      backgroundColor: '#ffffff', width: w, height: h,
      style: { width: `${w}px`, height: `${h}px`, transform: `translate(${vp.x}px, ${vp.y}px) scale(${vp.zoom})` },
    }).then((url) => {
      const a = document.createElement('a');
      a.href = url; a.download = `${slugify(project.meta.name)}-${active}.png`; a.click();
    });
  };

  const resetSample = () => {
    if (!confirm('Load the sample value stream? This replaces your current maps.')) return;
    const p = seedProject();
    setProject(p); setActive('current');
    setNodes(p.graphs.current.nodes); setEdges(p.graphs.current.edges);
    setSelectedId(null);
  };

  const setMeta = (k, v) => setProject((p) => ({ ...p, meta: { ...p.meta, [k]: v === '' ? '' : Number(v) } }));

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="mark">Stream<b>.</b></span>
          <span className="tag">Value stream mapping</span>
        </div>
        <input
          className="proj-name"
          value={project.meta.name}
          onChange={(e) => setProject((p) => ({ ...p, meta: { ...p.meta, name: e.target.value } }))}
        />
        <div className="spacer" />
        <div className="seg">
          <button className={active === 'current' ? 'on cur' : ''} onClick={() => switchState('current')}><span className="dot" />Current state</button>
          <button className={active === 'future' ? 'on fut' : ''} onClick={() => switchState('future')}><span className="dot" />Future state</button>
        </div>
        <button className={`btn${compare ? ' on' : ''}`} onClick={() => setCompare((c) => !c)}>⇄ Compare</button>
        <button className="btn" onClick={cloneToFuture}>Clone → future</button>
        <button className="btn" onClick={exportPNG}>Export PNG</button>
        <button className="btn" onClick={exportJSON}>Save .json</button>
        <button className="btn" onClick={() => fileRef.current.click()}>Open</button>
        <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={importJSON} />
        <button className="btn" onClick={resetSample}>Sample</button>
      </header>

      <div className="params">
        <div className="param">
          <label>Customer demand</label>
          <div className="row"><input type="number" value={demand} onChange={(e) => setMeta('demand', e.target.value)} /><span className="unit">units / day</span></div>
        </div>
        <div className="param">
          <label>Available time</label>
          <div className="row"><input type="number" value={availableTime} onChange={(e) => setMeta('availableTime', e.target.value)} /><span className="unit">sec / day</span></div>
        </div>
        <div className="param derived">
          <label>Takt time</label>
          <div className="row"><span className="val">{demand > 0 ? fmtSec(availableTime / demand) : '—'}</span><span className="unit">/ unit</span></div>
        </div>
        <div className="spacer" />
        <button className="btn primary" onClick={addProcess}>+ Process</button>
        <button className="btn" onClick={addInventory}>+ Inventory</button>
      </div>

      <div className="body">
        <div className="canvas">
          <ReactFlow
            nodes={displayNodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onSelectionChange={({ nodes: sel }) => setSelectedId(sel[0]?.id ?? null)}
            nodeTypes={nodeTypes}
            defaultEdgeOptions={defaultEdgeOptions}
            fitView
            minZoom={0.2}
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={22} size={1} color="#dbe3e7" />
            <Controls showInteractive={false} />
            <MiniMap pannable zoomable nodeStrokeWidth={2}
              nodeColor={(n) => (n.data?.kind === 'process' ? '#0E8A6B' : n.data?.kind === 'inventory' ? '#D69412' : '#8aa2ae')} />
            <Ladder stages={stages} demand={demand} totals={m} />
          </ReactFlow>
        </div>

        {compare
          ? <ComparePanel current={active === 'current' ? m : otherMetrics} future={active === 'future' ? m : otherMetrics} />
          : <Inspector node={selectedNode} onChange={updateNode} onDelete={deleteNode} />}
      </div>

      <MetricsBar m={m} compareTo={otherMetrics} showDelta={active === 'future'} />
    </div>
  );
}
