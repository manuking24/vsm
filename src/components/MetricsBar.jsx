import { fmtDays, fmtSec, fmtInt } from '../lib/metrics';

function Delta({ cur, fut, lowerBetter = true }) {
  if (cur == null) return null;
  const good = lowerBetter ? fut <= cur : fut >= cur;
  const pct = cur === 0 ? 0 : ((fut - cur) / cur) * 100;
  return <span className={`delta ${good ? 'good' : 'bad'}`}>{pct > 0 ? '+' : ''}{pct.toFixed(0)}% vs current</span>;
}

export default function MetricsBar({ m, compareTo, showDelta }) {
  return (
    <div className="metrics">
      <div className="metric">
        <span className="k">Lead time</span>
        <span className="v">{fmtDays(m.leadDays)}<small> days</small></span>
        {showDelta && <Delta cur={compareTo?.leadDays} fut={m.leadDays} />}
      </div>
      <div className="metric va">
        <span className="k">Value-added time</span>
        <span className="v">{fmtSec(m.vaSec)}</span>
      </div>
      <div className="metric waste">
        <span className="k">Inventory (wait)</span>
        <span className="v">{fmtDays(m.invDays)}<small> days</small></span>
      </div>
      <div className="metric pce">
        <span className="k">Process cycle efficiency</span>
        <span className="v">{m.pce.toFixed(1)}<small> %</small></span>
        {showDelta && <Delta cur={compareTo?.pce} fut={m.pce} lowerBetter={false} />}
      </div>
      <div className="metric">
        <span className="k">Takt time</span>
        <span className="v">{fmtSec(m.taktSec)}</span>
      </div>
      <div className="metric">
        <span className="k">Inventory on hand</span>
        <span className="v">{fmtInt(m.invUnits)}<small> units</small></span>
      </div>
    </div>
  );
}
