import { useCallback, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Columns3, Search } from 'lucide-react';
import { useClickOutside } from '../hooks/useClickOutside';
import { columnLabel } from '../utils/format';

export default function ColumnSelect({ columns, selected, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  // Match the friendly label or the raw header, ignoring case, spaces and underscores,
  // so "pan_number", "pan number" and "PANnumber" all find the same column.
  const visible = useMemo(() => {
    const norm = (s) => s.toLowerCase().replace(/[\s_]+/g, '');
    const f = norm(filter);
    if (!f) return columns;
    return columns.filter((c) => norm(c).includes(f) || norm(columnLabel(c)).includes(f));
  }, [columns, filter]);
  const allSelected = columns.length > 0 && selected.length === columns.length;

  // Keep the original column order regardless of click order.
  const toggle = (col) => {
    const next = selected.includes(col) ? selected.filter((c) => c !== col) : [...selected, col];
    onChange(columns.filter((c) => next.includes(c)));
  };

  return (
    <div className="field field--columns" ref={ref}>
      <label className="field__label">Columns</label>
      <button
        type="button"
        className={`select-trigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Columns3 size={17} className="select-trigger__icon" />
        <span className="select-trigger__value" title={`${selected.length} of ${columns.length} columns selected`}>
          {!columns.length ? 'Columns' : allSelected ? `All ${columns.length}` : `${selected.length} of ${columns.length}`}
        </span>
        <ChevronDown size={17} className="select-trigger__chev" />
      </button>

      {open && (
        <div className="dropdown dropdown--right dropdown--wide" role="listbox" aria-multiselectable>
          <div className="dropdown__search">
            <Search size={15} />
            <input autoFocus placeholder="Find a column…" value={filter} onChange={(e) => setFilter(e.target.value)} />
          </div>
          <div className="dropdown__actions">
            <button type="button" onClick={() => onChange([...columns])} disabled={allSelected}>Select all</button>
            <button type="button" onClick={() => onChange([])} disabled={!selected.length}>Clear</button>
          </div>
          <div className="dropdown__list">
            {visible.map((c) => {
              const on = selected.includes(c);
              return (
                <button type="button" role="option" aria-selected={on} key={c} className={`dropdown__item dropdown__item--check ${on ? 'is-selected' : ''}`} onClick={() => toggle(c)}>
                  <span className={`checkbox ${on ? 'is-on' : ''}`}>{on && <Check size={12} strokeWidth={3} />}</span>
                  <span className="dropdown__item-text"><strong>{columnLabel(c)}</strong><small>{c}</small></span>
                </button>
              );
            })}
            {!visible.length && <p className="dropdown__empty">No columns match “{filter}”</p>}
          </div>
        </div>
      )}
    </div>
  );
}
