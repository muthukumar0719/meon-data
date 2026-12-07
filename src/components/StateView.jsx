import { AlertTriangle, RefreshCw, X } from 'lucide-react';

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon"><Icon size={30} /></div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function ErrorBanner({ message, onRetry, onDismiss }) {
  if (!message) return null;
  return (
    <div className="error-banner" role="alert">
      <AlertTriangle size={18} />
      <div className="error-banner__text">
        <strong>Something went wrong</strong>
        <span>{message}</span>
      </div>
      {onRetry && <button className="btn btn--sm btn--danger-soft" onClick={onRetry}><RefreshCw size={14} />Retry</button>}
      {onDismiss && <button className="icon-btn icon-btn--sm" onClick={onDismiss} aria-label="Dismiss"><X size={14} /></button>}
    </div>
  );
}

export function SkeletonRows({ cols = 6, rows = 8 }) {
  return (
    <div className="skeleton-table" aria-label="Loading data">
      {Array.from({ length: rows }).map((_, r) => (
        <div className="skeleton-row" key={r} style={{ animationDelay: `${r * 60}ms` }}>
          {Array.from({ length: Math.min(cols, 7) }).map((__, c) => (
            <span className="skeleton" key={c} style={{ width: `${55 + ((r * 7 + c * 13) % 40)}%` }} />
          ))}
        </div>
      ))}
    </div>
  );
}
