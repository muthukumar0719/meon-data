import { Fragment } from 'react';
import { columnLabel, isBadgeColumn, isMonoColumn, statusTone } from '../utils/format';

function Highlight({ text, query }) {
  const s = text == null ? '' : String(text);
  if (!query) return s;
  const i = s.toLowerCase().indexOf(query.toLowerCase());
  if (i === -1) return s;
  return (
    <Fragment>
      {s.slice(0, i)}<mark>{s.slice(i, i + query.length)}</mark>{s.slice(i + query.length)}
    </Fragment>
  );
}

const STRONG = /^(name|client_name)$/i;

export default function DataTable({ columns, rows, offset, search, dimmed }) {
  return (
    <div className={`table-scroll ${dimmed ? 'is-dimmed' : ''}`}>
      <table className="data-table">
        <thead>
          <tr>
            <th className="col-index">#</th>
            {columns.map((c) => <th key={c} title={c}>{columnLabel(c)}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={`${offset}-${i}`} style={{ animationDelay: `${Math.min(i, 20) * 15}ms` }}>
              <td className="col-index">{offset + i + 1}</td>
              {columns.map((c) => {
                const v = row[c];
                if (v === '' || v == null) return <td key={c} className="empty-cell">—</td>;
                if (isBadgeColumn(c)) {
                  return <td key={c}><span className={`badge badge--${statusTone(v) || 'muted'}`}><Highlight text={v} query={search} /></span></td>;
                }
                return (
                  <td key={c} className={isMonoColumn(c) ? 'mono' : STRONG.test(c) ? 'strong' : ''}>
                    <Highlight text={v} query={search} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
