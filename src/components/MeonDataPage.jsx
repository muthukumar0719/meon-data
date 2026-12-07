import { useCallback, useEffect, useRef, useState } from 'react';
import { Columns3, Database, Download, FileSpreadsheet, Layers, RefreshCw, SearchX, Table2, Users } from 'lucide-react';
import { systemApi, tablesApi } from '../api/services';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import { num } from '../utils/format';
import TableSelect from './TableSelect';
import ColumnSelect from './ColumnSelect';
import SearchInput from './SearchInput';
import DataTable from './DataTable';
import Pagination from './Pagination';
import { EmptyState, ErrorBanner, SkeletonRows } from './StateView';

const PAGE_SIZES = [25, 50, 100, 250];

function StatCard({ icon: Icon, label, value, hint, tone }) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__icon"><Icon size={20} /></div>
      <div className="stat-card__body">
        <span className="stat-card__label">{label}</span>
        <strong className="stat-card__value">{value}</strong>
        <small className="stat-card__hint">{hint}</small>
      </div>
    </div>
  );
}

export default function MeonDataPage() {
  const toast = useToast();

  const [health, setHealth] = useState({ state: 'checking' });
  const [tables, setTables] = useState([]);
  const [tablesLoading, setTablesLoading] = useState(true);

  const [tableId, setTableId] = useState('');
  const [columns, setColumns] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [columnsLoading, setColumnsLoading] = useState(false);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim());
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(100);

  const [result, setResult] = useState(null);
  const [rowsLoading, setRowsLoading] = useState(false);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const abortRef = useRef(null);

  const selectedTable = tables.find((t) => t.id === tableId);

  // ---- connection + table list ----
  const loadTables = useCallback(async () => {
    setTablesLoading(true);
    setHealth({ state: 'checking' });
    setError('');
    try {
      const [h, list] = await Promise.all([systemApi.info(), tablesApi.list()]);
      setHealth({ state: 'ok', source: h.dataSource, database: h.database, server: h.serverVersion });
      setTables(list);
    } catch (e) {
      setHealth({ state: 'error' });
      setError(e.message);
    } finally {
      setTablesLoading(false);
    }
  }, []);

  useEffect(() => { loadTables(); }, [loadTables]);

  // ---- columns for the selected table ----
  useEffect(() => {
    if (!tableId) return;
    let cancelled = false;
    setColumnsLoading(true);
    setResult(null);
    setError('');
    tablesApi.columns(tableId)
      .then((cols) => {
        if (cancelled) return;
        setColumns(cols);
        // Tables have 21–691 columns, so start with the key identity/status columns.
        const defaults = (tables.find((t) => t.id === tableId)?.defaultColumns || []).filter((c) => cols.includes(c));
        setSelectedColumns(defaults.length ? defaults : cols.slice(0, 12));
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setColumnsLoading(false));
    return () => { cancelled = true; };
  }, [tableId]);

  // Any filter change returns to page 1.
  useEffect(() => { setPage(1); }, [tableId, debouncedSearch, selectedColumns, limit]);

  // ---- rows ----
  useEffect(() => {
    if (!tableId || columnsLoading || !selectedColumns.length) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setRowsLoading(true);
    setError('');
    tablesApi.rows(tableId, { search: debouncedSearch, columns: selectedColumns, page, limit }, controller.signal)
      .then((data) => setResult(data))
      .catch((e) => { if (e.name !== 'AbortError') setError(e.message); })
      .finally(() => { if (!controller.signal.aborted) setRowsLoading(false); });
    return () => controller.abort();
  }, [tableId, columnsLoading, selectedColumns, debouncedSearch, page, limit, reloadKey]);

  const handleTableChange = (id) => {
    if (id === tableId) return;
    setSearch('');
    setColumns([]);
    setSelectedColumns([]);
    setTableId(id);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const { count, name } = await tablesApi.exportCsv(tableId, { search: debouncedSearch, columns: selectedColumns });
      toast(`Exported ${num(count)} records to ${name}`);
    } catch (e) {
      toast(e.message || 'Export failed', 'error');
    } finally {
      setExporting(false);
    }
  };

  const total = result?.total ?? 0;
  const canExport = !!tableId && selectedColumns.length > 0 && !rowsLoading && total > 0;
  const showSkeleton = (rowsLoading || columnsLoading) && !result;

  let body;
  if (!tableId) {
    body = <EmptyState icon={Table2} title="No table selected" text="Choose one of the legacy MEON tables above to start browsing its records." />;
  } else if (!columnsLoading && !selectedColumns.length) {
    body = (
      <EmptyState
        icon={Columns3}
        title="No columns selected"
        text="Please select at least one column to display data."
        action={<button className="btn btn--primary btn--sm" onClick={() => setSelectedColumns(columns)}>Show all columns</button>}
      />
    );
  } else if (showSkeleton) {
    body = <SkeletonRows cols={selectedColumns.length || 6} />;
  } else if (result && !result.rows.length) {
    body = (
      <EmptyState
        icon={SearchX}
        title="No matching records"
        text={debouncedSearch ? `Nothing in ${selectedTable?.name} matches “${debouncedSearch}”. Try a different client code, PAN, email or mobile.` : 'This table has no records yet.'}
        action={debouncedSearch && <button className="btn btn--ghost btn--sm" onClick={() => setSearch('')}>Clear search</button>}
      />
    );
  } else if (result) {
    body = (
      <>
        <DataTable columns={result.columns} rows={result.rows} offset={(result.page - 1) * result.limit} search={result && debouncedSearch} dimmed={rowsLoading} />
        <Pagination page={result.page} totalPages={result.totalPages} total={result.total} limit={result.limit} onPage={setPage} disabled={rowsLoading} />
      </>
    );
  } else {
    body = <SkeletonRows cols={6} rows={4} />;
  }

  return (
    <div className="page" id="meon-data">
      <section className="page-head">
        <div>
          <p className="eyebrow">Data Management</p>
          <h2 className="page-title">MEON Data Dashboard</h2>
          <p className="page-sub">View, search and export legacy KYC data from PostgreSQL.</p>
        </div>
        <div className="page-head__actions">
          <span className={`status-pill status-pill--${health.state}`} title={health.server || ''}>
            <span className="status-pill__dot" />
            {health.state === 'ok'
              ? `Connected · ${health.source === 'mock' ? 'Mock data' : `PostgreSQL · ${health.database}`}`
              : health.state === 'checking' ? 'Connecting…' : 'Connection issue'}
          </span>
          <button className="icon-btn icon-btn--bordered" onClick={() => { loadTables(); if (tableId) setReloadKey((k) => k + 1); }} aria-label="Refresh" title="Refresh">
            <RefreshCw size={17} className={tablesLoading ? 'spin' : ''} />
          </button>
        </div>
      </section>

      <section className="stats">
        <StatCard icon={Layers} tone="blue" label="Available tables" value={tablesLoading ? '—' : tables.length} hint="Legacy Excel sources" />
        <StatCard
          icon={Database}
          tone="purple"
          label="Table records"
          value={selectedTable ? num(selectedTable.rowCount) : '—'}
          hint={
            !selectedTable ? 'No table selected'
              : health.source === 'mock' ? `Mock sample · ${num(selectedTable.sourceRows)} in ${selectedTable.sourceFile}`
              : selectedTable.rowCount === selectedTable.sourceRows ? `✓ Matches ${selectedTable.sourceFile}`
              : `⚠ Source file has ${num(selectedTable.sourceRows)}`
          }
        />
        <StatCard icon={Users} tone="pink" label="Matching records" value={result ? num(total) : '—'} hint={debouncedSearch ? `for “${debouncedSearch}”` : 'All records'} />
        <StatCard icon={Columns3} tone="navy" label="Columns shown" value={tableId ? `${selectedColumns.length}/${columns.length}` : '—'} hint="Used for view & export" />
      </section>

      <section className="card toolbar">
        <TableSelect tables={tables} value={tableId} onChange={handleTableChange} loading={tablesLoading} />
        <SearchInput value={search} onChange={setSearch} disabled={!tableId} searching={rowsLoading && !!search} />
        <ColumnSelect columns={columns} selected={selectedColumns} onChange={setSelectedColumns} disabled={!tableId || columnsLoading} />
        <div className="field field--action">
          <span className="field__label" aria-hidden>&nbsp;</span>
          <button className="btn btn--primary btn--export" onClick={handleExport} disabled={!canExport || exporting}>
            {exporting ? <span className="spinner spinner--sm spinner--light" /> : <Download size={17} />}
            <span>{exporting ? 'Exporting…' : 'Export CSV'}</span>
          </button>
        </div>
      </section>

      <ErrorBanner
        message={error}
        onRetry={() => { if (!tables.length) loadTables(); else setReloadKey((k) => k + 1); }}
        onDismiss={() => setError('')}
      />

      <section className="card table-card">
        <div className="table-card__head">
          <div className="table-card__title">
            <span className="table-card__icon"><FileSpreadsheet size={18} /></span>
            <div>
              <h3>{selectedTable?.name || 'No Table Selected'}{selectedTable && <span className={`tag tag--${selectedTable.sourceFile.split('.').pop()}`} style={{ marginLeft: 8, verticalAlign: 'middle', textTransform: 'none' }}>{selectedTable.sourceFile}</span>}</h3>
              <small>
                {result ? `${num(total)} ${debouncedSearch ? 'matching ' : ''}record${total === 1 ? '' : 's'}` : selectedTable ? 'Loading records…' : 'Select a table to view records'}
              </small>
            </div>
          </div>
          <div className="rows-per-page">
            <label htmlFor="rpp">Rows per page</label>
            <select id="rpp" value={limit} onChange={(e) => setLimit(Number(e.target.value))} disabled={!tableId}>
              {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        {rowsLoading && <div className="progress-bar" />}
        <div className="table-card__body">{body}</div>
      </section>
    </div>
  );
}
