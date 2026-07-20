import { fmtDays, fmtSec, fmtInt } from '../lib/metrics';

function Row({ label, cur, fut, fmt, lowerBetter = true }) {
  const imp = cur === 0 ? 0 : ((fut - cur) / cur) * 100;
  const good = lowerBetter ? fut <= cur : fut >= cur;
  return (
    <tr>
      <td>{label}</td>
      <td className="cur">{fmt(cur)}</td>
      <td className="fut">{fmt(fut)}</td>
      <td className={`imp ${good ? 'good' : 'bad'}`}>{imp > 0 ? '+' : ''}{imp.toFixed(0)}%</td>
    </tr>
  );
}

export default function ComparePanel({ current, future }) {
  return (
    <aside className="inspector">
      <div className="compare">
        <h3>Current → Future</h3>
        <table className="cmp">
          <thead>
            <tr><th>Metric</th><th>Now</th><th>Future</th><th>Δ</th></tr>
          </thead>
          <tbody>
            <Row label="Lead time" cur={current.leadDays} fut={future.leadDays} fmt={(v) => `${fmtDays(v)}d`} />
            <Row label="Value-added" cur={current.vaSec} fut={future.vaSec} fmt={fmtSec} />
            <Row label="Inventory" cur={current.invUnits} fut={future.invUnits} fmt={fmtInt} />
            <Row label="PCE" cur={current.pce} fut={future.pce} fmt={(v) => `${v.toFixed(1)}%`} lowerBetter={false} />
          </tbody>
        </table>
        <p className="note" style={{ marginTop: 14 }}>
          PCE is process-cycle efficiency — value-added time divided by lead time. Raising it is the
          entire purpose of the future-state map.
        </p>
      </div>
    </aside>
  );
}
