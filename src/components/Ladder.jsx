import { Panel } from '@xyflow/react';
import { fmtDays, fmtSec } from '../lib/metrics';

// The classic VSM timeline ladder: value-added time on the low rail (green),
// waiting/inventory on the high rail (amber), following left-to-right order.
export default function Ladder({ stages, demand, totals }) {
  if (!stages.length) return null;
  return (
    <Panel position="bottom-left" className="ladder-panel">
      <div className="ladder-title">Lead-time ladder</div>
      <div className="ladder">
        {stages.map((s, i) => {
          const isProc = s.kind === 'process';
          const val = isProc
            ? fmtSec(Number(s.ct) || 0)
            : `${fmtDays(demand > 0 ? (Number(s.qty) || 0) / demand : 0)}d`;
          return (
            <div className={`rung ${isProc ? 'va' : 'waste'}`} key={i}>
              <span className="rung-val">{val}</span>
              <span className="rung-bar" />
            </div>
          );
        })}
        <div className="rung totals">
          <span className="t va">VA {fmtSec(totals.vaSec)}</span>
          <span className="t waste">Wait {fmtDays(totals.invDays)}d</span>
        </div>
      </div>
    </Panel>
  );
}
