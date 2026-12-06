import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { Tabs } from '../components/ui/Tabs';
import { Select } from '../components/ui/Select';
import { FilterBar } from '../components/ui/FilterBar';
import { EmptyState } from '../components/ui/EmptyState';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/Toast';
import { useAdminStore } from '../store/AdminStore';
import type { NotificationType } from '../types';
import { cn, relativeTime, titleCase } from '../utils/helpers';

const typeLabels: Record<NotificationType, string> = {
  new_registration: 'New Registration',
  verification_submitted: 'Verification Submitted',
  quote_request: 'Quote Request',
  ticket_created: 'Ticket Created',
  assignment: 'Assignment',
  admin_alert: 'Admin Alert',
};

export default function NotificationsPage() {
  const store = useAdminStore();
  const { toast } = useToast();
  const [tab, setTab] = useState('all');
  const [type, setType] = useState('');

  const rows = useMemo(() => {
    return store.notifications.filter((n) => {
      if (tab === 'unread' && n.read) return false;
      if (tab === 'read' && !n.read) return false;
      if (type && n.type !== type) return false;
      return true;
    });
  }, [store.notifications, tab, type]);

  const unread = store.notifications.filter((n) => !n.read).length;

  return (
    <div>
      <PageHeader
        title="Notifications Center"
        description="Mock notifications. Real-time delivery requires backend integration."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Notifications' }]}
        actions={<button onClick={() => { store.markAllNotificationsRead(); toast('All marked read.', 'success'); }} className="btn-secondary">Mark all read</button>}
      />

      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Tabs tabs={[{ id: 'all', label: 'All', count: store.notifications.length }, { id: 'unread', label: 'Unread', count: unread }, { id: 'read', label: 'Read', count: store.notifications.length - unread }]} active={tab} onChange={setTab} />
        <div className="w-48"><Select value={type} onChange={setType} options={(Object.keys(typeLabels) as NotificationType[]).map((t) => ({ value: t, label: typeLabels[t] }))} placeholder="All types" /></div>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No notifications" description="You're all caught up." />
      ) : (
        <ul className="card divide-y divide-border-blue/60">
          {rows.map((n) => (
            <li key={n.id} className={cn('flex items-start gap-3 p-3', !n.read && 'bg-navy-light/20')}>
              <span className={cn('mt-1 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-border-blue' : 'bg-navy-deep')} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-navy-deep">{n.title}</p>
                  <StatusBadge tone="info">{typeLabels[n.type]}</StatusBadge>
                </div>
                <p className="text-xs text-slate-gray">{n.body}</p>
                <p className="mt-0.5 text-[10px] text-navy-sub">{relativeTime(n.createdAt)}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {n.linkTo && <Link to={n.linkTo} onClick={() => store.markNotificationRead(n.id)} className="rounded px-2 py-1 text-xs font-semibold text-navy-mid hover:bg-navy-light">Open</Link>}
                {!n.read && <button onClick={() => store.markNotificationRead(n.id)} className="rounded px-2 py-1 text-xs font-medium text-navy-sub hover:bg-navy-light">Mark read</button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}