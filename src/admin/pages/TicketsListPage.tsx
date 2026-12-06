import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { DataTable, type Column } from '../components/ui/DataTable';
import { SearchInput } from '../components/ui/SearchInput';
import { FilterBar } from '../components/ui/FilterBar';
import { Select } from '../components/ui/Select';
import { StatusBadge, statusTone } from '../components/ui/StatusBadge';
import { Tabs } from '../components/ui/Tabs';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/Toast';
import { useAdminStore } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import type { SupportTicket, TicketStatus, TicketPriority } from '../types';
import { formatDateTime, relativeTime, titleCase } from '../utils/helpers';

const statuses: TicketStatus[] = ['open', 'in_progress', 'waiting_user', 'resolved', 'closed'];
const priorities: TicketPriority[] = ['low', 'normal', 'high', 'urgent'];

export default function TicketsListPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<TicketStatus | null>(null);

  const canEdit = session && can(session.roleId, 'tickets', 'edit');

  const baseFiltered = useMemo(() => {
    const q = search.toLowerCase();
    return store.tickets.filter((t) => {
      const user = store.users.find((u) => u.id === t.userId);
      if (q && !t.subject.toLowerCase().includes(q) && !t.id.toLowerCase().includes(q) && !user?.fullName.toLowerCase().includes(q)) return false;
      if (status && t.status !== status) return false;
      if (priority && t.priority !== priority) return false;
      return true;
    });
  }, [store.tickets, store.users, search, status, priority]);

  const rows = useMemo(() => (tab === 'all' ? baseFiltered : baseFiltered.filter((t) => t.status === tab)), [baseFiltered, tab]);
  const counts = useMemo(() => {
    const map: Record<string, number> = { all: baseFiltered.length };
    statuses.forEach((s) => (map[s] = baseFiltered.filter((t) => t.status === s).length));
    return map;
  }, [baseFiltered]);

  const applyBulk = () => {
    if (!bulkStatus) return;
    store.setTickets((prev) => prev.map((t) => (selected.includes(t.id) ? { ...t, status: bulkStatus, updatedAt: new Date().toISOString() } : t)));
    store.addLog({ adminId: session!.adminId, action: 'update', module: 'tickets', targetType: 'ticket', targetId: selected.join(','), targetLabel: `${selected.length} tickets`, result: 'success' });
    toast(`${selected.length} ticket(s) updated.`, 'success');
    setSelected([]);
    setBulkStatus(null);
  };

  const columns: Column<SupportTicket>[] = [
    { key: 'id', header: 'Ticket ID', sortable: true, sortValue: (t) => t.id, render: (t) => <Link to={`/admin/tickets/${t.id}`} className="font-medium text-navy-deep hover:text-navy-mid">{t.id}</Link> },
    { key: 'subject', header: 'Subject', sortable: true, sortValue: (t) => t.subject, render: (t) => <span className="text-xs text-navy-sub line-clamp-1 max-w-[200px]">{t.subject}</span> },
    { key: 'user', header: 'User', render: (t) => <span className="text-xs text-navy-sub">{store.users.find((u) => u.id === t.userId)?.fullName ?? t.userId}</span> },
    { key: 'product', header: 'Product', render: (t) => <span className="text-xs text-navy-sub">{store.products.find((p) => p.id === t.productId)?.name ?? '—'}</span> },
    { key: 'priority', header: 'Priority', sortable: true, sortValue: (t) => t.priority, render: (t) => <StatusBadge tone={statusTone(t.priority)}>{t.priority}</StatusBadge> },
    { key: 'admin', header: 'Assigned', render: (t) => <span className="text-xs text-navy-sub">{t.assignedAdminId ? store.admins.find((a) => a.id === t.assignedAdminId)?.fullName ?? t.assignedAdminId : '—'}</span> },
    { key: 'status', header: 'Status', sortable: true, sortValue: (t) => t.status, render: (t) => <StatusBadge tone={statusTone(t.status)}>{titleCase(t.status)}</StatusBadge> },
    { key: 'updated', header: 'Updated', sortable: true, sortValue: (t) => t.updatedAt, render: (t) => <span className="text-xs text-slate-gray">{relativeTime(t.updatedAt)}</span> },
  ];

  return (
    <div>
      <PageHeader title="Support Tickets" description="Manage customer support conversations." breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Support Tickets' }]} actions={<Link to="/admin/tickets/topics" className="btn-secondary text-xs">Manage Topics</Link>} />
      <div className="mb-3"><Tabs tabs={[{ id: 'all', label: 'All', count: counts.all }, ...statuses.map((s) => ({ id: s, label: titleCase(s), count: counts[s] }))]} active={tab} onChange={setTab} /></div>
      <FilterBar onClear={() => { setSearch(''); setStatus(''); setPriority(''); setTab('all'); }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search tickets..." className="w-full sm:w-64" />
        <Select value={status} onChange={setStatus} options={statuses.map((s) => ({ value: s, label: titleCase(s) }))} placeholder="All statuses" />
        <Select value={priority} onChange={setPriority} options={priorities.map((p) => ({ value: p, label: titleCase(p) }))} placeholder="All priorities" />
      </FilterBar>
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(t) => t.id}
        selectable={Boolean(canEdit)}
        selected={selected}
        onSelectedChange={setSelected}
        emptyTitle="No tickets found"
        bulkActions={(ids) => canEdit ? <button onClick={() => setBulkStatus('resolved')} className="rounded-button border border-border-blue bg-white px-2.5 py-1 text-xs font-semibold text-navy-deep hover:bg-navy-light">Resolve selected ({ids.length})</button> : null}
      />
      <ConfirmDialog open={bulkStatus !== null} title="Update tickets" confirmLabel="Update" message={`Set ${selected.length} ticket(s) to ${bulkStatus ? titleCase(bulkStatus) : ''}?`} onConfirm={applyBulk} onCancel={() => setBulkStatus(null)} />
      <p className="mt-2 text-[11px] text-slate-gray">Last updated {rows[0] ? formatDateTime(rows[0].updatedAt) : '—'}</p>
    </div>
  );
}