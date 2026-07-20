import { Handle, Position } from '@xyflow/react';
import { fmtSec } from '../lib/metrics';

export default function ProcessNode({ data, selected }) {
  const ops = Number(data.ops) || 0;
  const rows = [
    ['C/T', fmtSec(Number(data.ct) || 0)],
    ['C/O', `${Math.round((Number(data.co) || 0) / 60)}m`],
    ['Uptime', `${Number(data.uptime) || 0}%`],
    ['Operators', ops],
  ];
  return (
    <div className={`vsm-node process${selected ? ' selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="h info" />
      <Handle type="target" position={Position.Left} className="h" />
      <div className="proc-title">{data.name || 'Process'}</div>
      <div className="proc-sub">{ops} {ops === 1 ? 'operator' : 'operators'}</div>
      <div className="data-box">
        {rows.map(([k, v]) => (
          <div className="data-row" key={k}>
            <span className="dk">{k}</span>
            <span className="dv">{v}</span>
          </div>
        ))}
      </div>
      <Handle type="source" position={Position.Right} className="h" />
    </div>
  );
}
