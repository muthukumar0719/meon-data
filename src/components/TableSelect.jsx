import { useCallback, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Database, FileSpreadsheet, Search } from 'lucide-react';
import { useClickOutside } from '../hooks/useClickOutside';
import { num } from '../utils/format';

export default function TableSelect({ tables, value, onChange, loading }) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  const selected = tables.find((t) => t.id === value);
  const visible = useMemo(
    () => tables.filter((t) => t.name.toLowerCase().includes(filter.toLowerCase())),
    [tables, filter],
  );

  return (
    <div className="field" ref={ref}>
      <label className="field__label">Select Table</label>
      <button
        type="button"
        className={`select-trigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        disabled={loading}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Database size={17} className="select-trigger__icon" />
        <span className={`select-trigger__value ${selected ? '' : 'is-placeholder'}`}>
          {loading ? 'Loading tables…' : selected?.name || 'Select Table'}
        </span>
        <ChevronDown size={17} className="select-trigger__chev" />
      </button>

      {open && (
        <div className="dropdown" role="listbox">
          <div className="dropdown__search">
            <Search size={15} />
            <input autoFocus placeholder="Find a table…" value={filter} onChange={(e) => setFilter(e.target.value)} />
          </div>
          <div className="dropdown__list">
            {visible.map((t) => (
              <button
                type="button"
                role="option"
                aria-selected={t.id === value}
                key={t.id}
                className={`dropdown__item ${t.id === value ? 'is-selected' : ''}`}
                onClick={() => { onChange(t.id); setOpen(false); setFilter(''); }}
              >
                <FileSpreadsheet size={16} className="dropdown__item-icon" />
                <span className="dropdown__item-text">
                  <strong>{t.name}</strong>
                  <small className="dropdown__item-meta">
                    <span className={`tag tag--${t.sourceFile.split('.').pop()}`}>{t.sourceFile.split('.').pop()}</span>
                    {num(t.sourceRows)} rows · {t.columnCount} columns
                  </small>
                </span>
                {t.id === value && <Check size={16} className="dropdown__check" />}
              </button>
            ))}
            {!visible.length && <p className="dropdown__empty">No tables match “{filter}”</p>}
          </div>
        </div>
      )}
    </div>
  );
}
