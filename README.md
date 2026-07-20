# Stream — Value Stream Mapping

A Value Stream Mapping tool with **current-state** and **future-state** maps, built with
React + [React Flow](https://reactflow.dev) and Vite. Free-form canvas, custom VSM nodes
(process, inventory, supplier/customer, production control), a live metrics engine
(takt time, lead time, value-added time, process cycle efficiency), a current-vs-future
comparison, and PNG / JSON export.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
```

Build a production bundle:

```bash
npm run build    # outputs to /dist
npm run preview  # serve the built bundle locally
```

## Deploy (free)

The build output is plain static files, so both hosts work with zero extra config.

**Netlify** — either drag the project folder onto the Netlify dashboard, or connect the
Git repo. `netlify.toml` already sets `build = "npm run build"` and `publish = "dist"`.

**Vercel** — `vercel` from the CLI, or import the Git repo in the dashboard. `vercel.json`
sets the build command and output directory. Vercel also auto-detects Vite, so it works
even without the file.

## How it works

- **Add** processes and inventory from the toolbar; **drag** nodes anywhere; **connect**
  them by dragging from the dots on a node's edge.
- The **metrics** read every process/inventory node in left-to-right order, so the
  lead-time ladder and KPIs update as you edit.
- **Clone → future** copies the current map as a starting point for the future state.
- **Compare** shows current-vs-future deltas side by side.
- Maps autosave to your browser (localStorage) and export to `.vsm.json` or PNG.

## Project structure

```
src/
  App.jsx              # canvas, toolbar, state switching, export
  lib/
    metrics.js         # pure VSM math (takt, lead time, VA, PCE)
    seed.js            # starter current/future maps
    storage.js         # guarded localStorage
  nodes/               # custom React Flow nodes
    ProcessNode.jsx  InventoryNode.jsx  EntityNode.jsx  ControlNode.jsx
  components/
    Inspector.jsx  MetricsBar.jsx  ComparePanel.jsx  Ladder.jsx
```

## Extending it

Natural next steps: kanban / supermarket / FIFO symbols (add node types in `src/nodes`),
kaizen-burst annotations, an implementation action-plan table, and real-time
collaboration (Yjs or Liveblocks) if multiple people need to edit one map at once.
