import { useMemo, useState, type ReactNode } from 'react';
import { cn } from '../../utils/helpers';
import { EmptyState } from './EmptyState';

export type Column<T> = {
  key: string;
  header: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => ReactNode;
  className?: string;
};

type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  selectable?: boolean;
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  pageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  bulkActions?: (ids: string[]) => ReactNode;
  initialSort?: { key: string; dir: 'asc' | 'desc' };
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  selectable,
  selected = [],
  onSelectedChange,
  pageSize = 10,
  emptyTitle = 'No records found',
  emptyDescription,
  emptyAction,
  bulkActions,
  initialSort,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(initialSort ?? null);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(pageSize);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sortValue) return rows;
    const getVal = col.sortValue;
    return [...rows].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      if (va < vb) return sort.dir === 'asc' ? -1 : 1;
      if (va > vb) return sort.dir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [rows, sort, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / size));
  const currentPage = Math.min(page, totalPages);
  const pageRows = sorted.slice((currentPage - 1) * size, currentPage * size);

  const toggleSort = (key: string) => {
    setSort((prev) =>
      prev?.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }
    );
  };

  const allSelected = pageRows.length > 0 && pageRows.every((r) => selected.includes(rowKey(r)));
  const toggleAll = () => {
    if (!onSelectedChange) return;
    if (allSelected) {
      const pageIds = pageRows.map(rowKey);
      onSelectedChange(selected.filter((id) => !pageIds.includes(id)));
    } else {
      onSelectedChange([...new Set([...selected, ...pageRows.map(rowKey)])]);
    }
  };

  const toggleRow = (id: string) => {
    if (!onSelectedChange) return;
    onSelectedChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  };

  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <div className="card overflow-hidden">
      {selectable && selected.length > 0 && bulkActions && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border-blue bg-navy-light/40 px-4 py-2">
          <span className="text-xs font-semibold text-navy-deep">{selected.length} selected</span>
          {bulkActions(selected)}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-border-blue bg-navy-light/20">
              {selectable && (
                <th className="w-10 px-3 py-2.5">
                  <input
                    type="checkbox"
                    aria-label="Select all rows"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded border-border-blue text-navy-deep focus:ring-navy-deep"
                  />
                </th>
              )}
              {columns.map((c) => (
                <th key={c.key} className={cn('px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-navy-sub', c.className)}>
                  {c.sortable ? (
                    <button
                      onClick={() => toggleSort(c.key)}
                      className="inline-flex items-center gap-1 transition-colors hover:text-navy-deep"
                    >
                      {c.header}
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        {sort?.key === c.key && sort.dir === 'desc' ? (
                          <polyline points="6 9 12 15 18 9" />
                        ) : (
                          <polyline points="18 15 12 9 6 15" />
                        )}
                      </svg>
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-blue/60">
            {pageRows.map((row) => {
              const id = rowKey(row);
              const isSelected = selected.includes(id);
              return (
                <tr key={id} className={cn('transition-colors hover:bg-navy-light/20', isSelected && 'bg-navy-light/30')}>
                  {selectable && (
                    <td className="px-3 py-2.5">
                      <input
                        type="checkbox"
                        aria-label={`Select row ${id}`}
                        checked={isSelected}
                        onChange={() => toggleRow(id)}
                        className="h-4 w-4 rounded border-border-blue text-navy-deep focus:ring-navy-deep"
                      />
                    </td>
                  )}
                  {columns.map((c) => (
                    <td key={c.key} className={cn('px-3 py-2.5 text-navy-deep', c.className)}>
                      {c.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col items-center justify-between gap-2 border-t border-border-blue px-4 py-3 sm:flex-row">
        <div className="flex items-center gap-2 text-xs text-slate-gray">
          <span>Rows per page</span>
          <select
            value={size}
            onChange={(e) => {
              setSize(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-button border border-border-blue bg-white px-2 py-1 text-xs text-navy-deep"
          >
            {[5, 10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <span className="ml-2">
            {sorted.length === 0 ? 0 : (currentPage - 1) * size + 1}–
            {Math.min(currentPage * size, sorted.length)} of {sorted.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            aria-label="Previous page"
            className="flex h-8 w-8 items-center justify-center rounded-button border border-border-blue text-navy-deep transition-colors hover:bg-navy-light disabled:opacity-40"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <span className="px-2 text-xs text-navy-sub">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            aria-label="Next page"
            className="flex h-8 w-8 items-center justify-center rounded-button border border-border-blue text-navy-deep transition-colors hover:bg-navy-light disabled:opacity-40"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default DataTable;