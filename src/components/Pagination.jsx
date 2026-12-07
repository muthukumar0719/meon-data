import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { num } from '../utils/format';

function pageList(page, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...set].sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push(`gap-${p}`);
    out.push(p);
  });
  return out;
}

export default function Pagination({ page, totalPages, total, limit, onPage, disabled }) {
  const from = total ? (page - 1) * limit + 1 : 0;
  const to = Math.min(page * limit, total);

  return (
    <div className="pagination">
      <p className="pagination__info">
        Showing <strong>{num(from)}–{num(to)}</strong> of <strong>{num(total)}</strong> records
      </p>
      <div className="pagination__controls">
        <button className="page-btn" onClick={() => onPage(1)} disabled={disabled || page <= 1} aria-label="First page"><ChevronsLeft size={16} /></button>
        <button className="page-btn" onClick={() => onPage(page - 1)} disabled={disabled || page <= 1} aria-label="Previous page"><ChevronLeft size={16} /></button>
        {pageList(page, totalPages).map((p) =>
          typeof p === 'string' ? (
            <span key={p} className="page-gap">…</span>
          ) : (
            <button key={p} className={`page-btn ${p === page ? 'is-active' : ''}`} onClick={() => onPage(p)} disabled={disabled} aria-current={p === page ? 'page' : undefined}>
              {p}
            </button>
          ),
        )}
        <button className="page-btn" onClick={() => onPage(page + 1)} disabled={disabled || page >= totalPages} aria-label="Next page"><ChevronRight size={16} /></button>
        <button className="page-btn" onClick={() => onPage(totalPages)} disabled={disabled || page >= totalPages} aria-label="Last page"><ChevronsRight size={16} /></button>
      </div>
    </div>
  );
}
