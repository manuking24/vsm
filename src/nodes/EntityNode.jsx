import { Handle, Position } from '@xyflow/react';

// Supplier / Customer "factory" icon box.
export default function EntityNode({ data, selected }) {
  const isSupplier = data.role === 'supplier';
  return (
    <div className={`vsm-node entity${selected ? ' selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="h info" />
      <div className="factory">
        <svg width="34" height="20" viewBox="0 0 34 20" aria-hidden="true">
          <path d="M1 19 V8 l7 4 V8 l7 4 V8 l7 4 V4 h11 v15 z" className="fac" />
        </svg>
      </div>
      <div className="entity-role">{isSupplier ? 'Supplier' : 'Customer'}</div>
      <div className="entity-name">{data.name}</div>
      <Handle type="source" position={Position.Bottom} className="h info" />
      <Handle type="source" position={Position.Right} className="h" />
      <Handle type="target" position={Position.Left} className="h" />
    </div>
  );
}
