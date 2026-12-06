import type { ReactNode } from 'react';
import { cn } from '../../utils/helpers';

type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const toneStyles: Record<StatusTone, string> = {
  success: 'bg-green-bg text-green-700 border-green-status/30',
  warning: 'bg-amber-50 text-amber-700 border-amber-300/50',
  danger: 'bg-red-50 text-red-700 border-red-300/50',
  info: 'bg-navy-light text-navy-deep border-border-blue',
  neutral: 'bg-pale-blue-gray text-slate-gray border-border-blue',
};

export function StatusBadge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: StatusTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize',
        toneStyles[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function statusTone(status: string): StatusTone {
  switch (status) {
    case 'published':
    case 'active':
    case 'verified':
    case 'approved':
    case 'resolved':
    case 'in_stock':
    case 'connected':
    case 'success':
      return 'success';
    case 'draft':
    case 'pending':
    case 'new':
    case 'invited':
    case 'planned_empty':
    case 'demo':
    case 'requested_info':
    case 'waiting_user':
    case 'medium':
      return 'warning';
    case 'archived':
    case 'rejected':
    case 'blocked':
    case 'suspended':
    case 'inactive':
    case 'closed':
    case 'unavailable':
    case 'failure':
      return 'danger';
    case 'in_progress':
    case 'under_review':
    case 'open':
    case 'high':
    case 'urgent':
      return 'info';
    default:
      return 'neutral';
  }
}

export default StatusBadge;