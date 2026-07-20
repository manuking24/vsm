function Field({ label, value, unit, type = 'number', onChange }) {
  return (
    <div className="field">
      <label>{label}</label>
      <div className="with-unit">
        <input
          type={type}
          value={value ?? ''}
          onChange={(e) => onChange(type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)}
        />
        {unit && <span className="u">{unit}</span>}
      </div>
    </div>
  );
}

export default function Inspector({ node, onChange, onDelete }) {
  if (!node) {
    return (
      <aside className="inspector">
        <div className="insp-head"><span className="kind empty">Nothing selected</span></div>
        <div className="insp-body">
          <p className="note">
            Click any node to edit it. Drag nodes to reposition. Drag from the dots on a node's
            edge to another node to draw a flow. Use the toolbar to add processes and inventory.
          </p>
        </div>
      </aside>
    );
  }

  const d = node.data;
  const set = (k, v) => onChange(node.id, { ...d, [k]: v });
  const isProc = d.kind === 'process';
  const isInv = d.kind === 'inventory';
  const isEditable = isProc || isInv || d.kind === 'entity' || d.kind === 'control';

  return (
    <aside className="inspector">
      <div className="insp-head">
        <span className={`kind ${d.kind}`}>
          {isProc ? '◧ Process' : isInv ? '▽ Inventory' : d.kind === 'entity' ? '⌂ ' + (d.role === 'supplier' ? 'Supplier' : 'Customer') : '▤ Control'}
        </span>
      </div>
      <div className="insp-body">
        {(isProc || isInv || d.kind === 'entity' || d.kind === 'control') && (
          <Field label="Name" type="text" value={d.name} onChange={(v) => set('name', v)} />
        )}
        {isProc && (
          <>
            <Field label="Cycle time (C/T)" value={d.ct} unit="sec" onChange={(v) => set('ct', v)} />
            <Field label="Changeover (C/O)" value={d.co} unit="sec" onChange={(v) => set('co', v)} />
            <Field label="Uptime" value={d.uptime} unit="%" onChange={(v) => set('uptime', v)} />
            <Field label="Operators" value={d.ops} unit="ppl" onChange={(v) => set('ops', v)} />
          </>
        )}
        {isInv && (
          <Field label="Quantity" value={d.qty} unit="units" onChange={(v) => set('qty', v)} />
        )}
        {!isEditable && <p className="note">This node has no editable fields.</p>}
      </div>
      <div className="insp-actions">
        <button className="btn ghost-danger" onClick={() => onDelete(node.id)}>Delete node</button>
      </div>
    </aside>
  );
}
