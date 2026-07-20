import { Handle, Position } from '@xyflow/react';

// Central production-control / scheduling box.
export default function ControlNode({ data, selected }) {
  return (
    <div className={`vsm-node control${selected ? ' selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="h info" />
      <Handle type="target" position={Position.Left} className="h info" />
      <div className="ctrl-title">{data.name || 'Production Control'}</div>
      <div className="ctrl-sub">Scheduling</div>
      <Handle type="source" position={Position.Bottom} className="h info" />
      <Handle type="source" position={Position.Right} className="h info" />
    </div>
  );
}
