import type { ReactNode } from 'react';

type FilterBarProps = {
  children: ReactNode;
  onClear?: () => void;
};

export function FilterBar({ children, onClear }: FilterBarProps) {
  return (
    <div className="mb-4 flex flex-col gap-3 rounded-card border border-border-blue bg-white/70 p-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-2">{children}</div>
      {onClear && (
        <button
          onClick={onClear}
          className="inline-flex items-center gap-1 self-start text-xs font-semibold text-navy-mid transition-colors hover:text-navy-deep lg:self-auto"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
          Clear filters
        </button>
      )}
    </div>
  );
}

export default FilterBar;