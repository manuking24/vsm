// Pure value-stream math. No React here so it's trivially testable.

// Pull the process/inventory nodes out of a React Flow graph, in left-to-right
// order, and return their data payloads as an ordered list of "stages".
export function orderedStages(nodes) {
  return nodes
    .filter((n) => n.data && (n.data.kind === 'process' || n.data.kind === 'inventory'))
    .slice()
    .sort((a, b) => a.position.x - b.position.x)
    .map((n) => n.data);
}

export function metrics(stages, demand, availableTime) {
  let vaSec = 0;     // value-added time (sum of cycle times), seconds
  let invDays = 0;   // waiting time as days of inventory
  let procDays = 0;  // processing time expressed in days
  let invUnits = 0;  // total inventory on hand

  const taktSec = demand > 0 ? availableTime / demand : 0;

  for (const s of stages) {
    if (s.kind === 'process') {
      const ct = Number(s.ct) || 0;
      vaSec += ct;
      procDays += availableTime > 0 ? ct / availableTime : 0;
    } else {
      const qty = Number(s.qty) || 0;
      invUnits += qty;
      invDays += demand > 0 ? qty / demand : 0;
    }
  }

  const leadDays = invDays + procDays;
  const pce = leadDays > 0 ? (procDays / leadDays) * 100 : 0; // process cycle efficiency

  return { taktSec, vaSec, invDays, procDays, leadDays, invUnits, pce };
}

// ---- formatting helpers ----
export const fmtDays = (d) => (d >= 10 ? d.toFixed(1) : d.toFixed(2));
export const fmtSec = (s) => (s < 90 ? `${Math.round(s)}s` : `${(s / 60).toFixed(1)}m`);
export const fmtInt = (n) => Math.round(n).toLocaleString();
