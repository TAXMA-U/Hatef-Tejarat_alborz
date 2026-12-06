import type { ReactNode } from 'react';
import { cn } from '../../utils/helpers';

type StatCardProps = {
  label: string;
  value: string;
  change?: number;
  icon?: ReactNode;
  sparkline?: ReactNode;
  invertChange?: boolean;
};

export function StatCard({ label, value, change, icon, sparkline, invertChange }: StatCardProps) {
  const positive = change !== undefined && (invertChange ? change <= 0 : change >= 0);
  return (
    <div className="card p-4 md:p-5">
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-navy-sub">{label}</span>
        {icon && <span className="text-navy-mid">{icon}</span>}
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <span className="font-serif text-2xl text-navy-deep md:text-3xl">{value}</span>
        {sparkline && <div className="w-20 shrink-0">{sparkline}</div>}
      </div>
      {change !== undefined && (
        <div className="mt-2 flex items-center gap-1 text-xs">
          <span
            className={cn(
              'inline-flex items-center gap-0.5 font-semibold',
              positive ? 'text-green-600' : 'text-red-600'
            )}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              {positive ? <polyline points="18 15 12 9 6 15" /> : <polyline points="6 9 12 15 18 9" />}
            </svg>
            {Math.abs(change)}%
          </span>
          <span className="text-slate-gray">vs previous period</span>
        </div>
      )}
    </div>
  );
}

export default StatCard;