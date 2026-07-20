// Starter maps so the app opens with something real to look at.
let c = 0;
const nid = () => `n${Date.now().toString(36)}_${c++}`;

const proc = (x, name, ct, co, uptime, ops) => ({
  id: nid(), type: 'process', position: { x, y: 220 },
  data: { kind: 'process', name, ct, co, uptime, ops },
});
const inv = (x, name, qty) => ({
  id: nid(), type: 'inventory', position: { x, y: 240 },
  data: { kind: 'inventory', name, qty },
});
const entity = (x, role, name) => ({
  id: nid(), type: 'entity', position: { x, y: 40 },
  data: { kind: 'entity', role, name },
});
const control = (x, name) => ({
  id: nid(), type: 'control', position: { x, y: 40 },
  data: { kind: 'control', name },
});

const flow = (a, b) => ({ id: `e_${a}_${b}`, source: a, target: b, type: 'smoothstep' });
const info = (a, b) => ({ id: `i_${a}_${b}`, source: a, target: b, type: 'smoothstep', data: { info: true }, className: 'info-edge' });

function buildCurrent() {
  const sup = entity(40, 'supplier', 'Steel Co.');
  const ctrl = control(560, 'Production Control');
  const cust = entity(1120, 'customer', 'Customer');

  const i1 = inv(220, 'Raw material', 4200);
  const p1 = proc(360, 'Stamping', 39, 3600, 90, 1);
  const i2 = inv(560, 'WIP', 1100);
  const p2 = proc(700, 'Welding', 46, 600, 80, 2);
  const i3 = inv(900, 'WIP', 2700);
  const p3 = proc(1040, 'Assembly', 62, 0, 100, 3);
  const i4 = inv(1240, 'Finished goods', 2400);

  const nodes = [sup, ctrl, cust, i1, p1, i2, p2, i3, p3, i4];
  const edges = [
    flow(sup.id, i1.id), flow(i1.id, p1.id), flow(p1.id, i2.id),
    flow(i2.id, p2.id), flow(p2.id, i3.id), flow(i3.id, p3.id),
    flow(p3.id, i4.id), flow(i4.id, cust.id),
    info(cust.id, ctrl.id), info(ctrl.id, sup.id), info(ctrl.id, p2.id),
  ];
  return { nodes, edges };
}

function buildFuture() {
  const sup = entity(40, 'supplier', 'Steel Co.');
  const ctrl = control(520, 'Pull scheduling');
  const cust = entity(1000, 'customer', 'Customer');

  const i1 = inv(220, 'Raw material', 1500);
  const p1 = proc(360, 'Stamping', 39, 600, 95, 1);
  const i2 = inv(560, 'Supermarket', 500);
  const p2 = proc(700, 'Weld + Assembly cell', 55, 0, 95, 4);
  const i3 = inv(900, 'Finished goods', 900);

  const nodes = [sup, ctrl, cust, i1, p1, i2, p2, i3];
  const edges = [
    flow(sup.id, i1.id), flow(i1.id, p1.id), flow(p1.id, i2.id),
    flow(i2.id, p2.id), flow(p2.id, i3.id), flow(i3.id, cust.id),
    info(cust.id, ctrl.id), info(ctrl.id, p2.id),
  ];
  return { nodes, edges };
}

export function seedProject() {
  return {
    meta: { name: 'Untitled value stream', demand: 920, availableTime: 27600 },
    graphs: { current: buildCurrent(), future: buildFuture() },
  };
}

export const newId = nid;
