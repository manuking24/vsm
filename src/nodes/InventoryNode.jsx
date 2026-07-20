import { Handle, Position } from '@xyflow/react';
import { fmtDays, fmtInt } from '../lib/metrics';

export default function InventoryNode({ data, selected }) {
  const qty = Number(data.qty) || 0;
  const days = data.demand > 0 ? qty / data.demand : 0;
  return (
    <div className={`vsm-node inventory${selected ? ' selected' : ''}`}>
      <Handle type="target" position={Position.Left} className="h" />
      <svg width="92" height="78" viewBox="0 0 92 78">
        <path
          d="M46 6 L86 70 L6 70 Z"
          className="tri"
          strokeLinejoin="round"
        />
        <text x="46" y="52" textAnchor="middle" className="tri-qty">{fmtInt(qty)}</text>
      </svg>
      <div className="inv-name">{data.name || 'Inventory'}</div>
      <div className="inv-days">{fmtDays(days)} d</div>
      <Handle type="source" position={Position.Right} className="h" />
    </div>
  );
}
