import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { DataTable, type Column } from '../components/ui/DataTable';
import { SearchInput } from '../components/ui/SearchInput';
import { FilterBar } from '../components/ui/FilterBar';
import { Select } from '../components/ui/Select';
import { StatusBadge, statusTone } from '../components/ui/StatusBadge';
import { Tabs } from '../components/ui/Tabs';
import { useAdminStore } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import type { QuoteRequest, RequestStatus } from '../types';
import { formatDate, titleCase } from '../utils/helpers';

const statuses: RequestStatus[] = ['new', 'pending', 'under_review', 'approved', 'rejected', 'completed'];

export default function RequestsListPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [tab, setTab] = useState('all');

  const canExport = session && can(session.roleId, 'requests', 'export');

  const baseFiltered = useMemo(() => {
    const q = search.toLowerCase();
    return store.requests.filter((r) => {
      const user = store.users.find((u) => u.id === r.userId);
      const product = store.products.find((p) => p.id === r.productId);
      if (q && !r.id.toLowerCase().includes(q) && !user?.fullName.toLowerCase().includes(q) && !product?.name.toLowerCase().includes(q) && !product?.productCode?.toLowerCase().includes(q)) return false;
      if (status && r.status !== status) return false;
      return true;
    });
  }, [store.requests, store.users, store.products, search, status]);

  const rows = useMemo(() => (tab === 'all' ? baseFiltered : baseFiltered.filter((r) => r.status === tab)), [baseFiltered, tab]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: baseFiltered.length };
    statuses.forEach((s) => (map[s] = baseFiltered.filter((r) => r.status === s).length));
    return map;
  }, [baseFiltered]);

  const columns: Column<QuoteRequest>[] = [
    { key: 'id', header: 'Request ID', sortable: true, sortValue: (r) => r.id, render: (r) => <Link to={`/admin/requests/${r.id}`} className="font-medium text-navy-deep hover:text-navy-mid">{r.id}</Link> },
    { key: 'user', header: 'User', render: (r) => <span className="text-xs text-navy-sub">{store.users.find((u) => u.id === r.userId)?.fullName ?? r.userId}</span> },
    { key: 'product', header: 'Product', render: (r) => <span className="text-xs text-navy-sub">{store.products.find((p) => p.id === r.productId)?.name ?? r.productId}</span> },
    { key: 'company', header: 'Company', render: (r) => <span className="text-xs text-navy-sub">{store.companies.find((c) => c.id === r.companyId)?.name ?? '—'}</span> },
    { key: 'date', header: 'Submitted', sortable: true, sortValue: (r) => r.submittedAt, render: (r) => <span className="text-xs text-slate-gray">{formatDate(r.submittedAt)}</span> },
    { key: 'destination', header: 'Destination', render: (r) => <span className="text-xs text-navy-sub">{r.destinationCountry}</span> },
    { key: 'status', header: 'Status', sortable: true, sortValue: (r) => r.status, render: (r) => <StatusBadge tone={statusTone(r.status)}>{titleCase(r.status)}</StatusBadge> },
    { key: 'admin', header: 'Assigned', render: (r) => <span className="text-xs text-navy-sub">{r.assignedAdminId ? store.admins.find((a) => a.id === r.assignedAdminId)?.fullName ?? r.assignedAdminId : '—'}</span> },
    { key: 'actions', header: '', render: (r) => <Link to={`/admin/requests/${r.id}`} className="text-xs font-semibold text-navy-mid hover:text-navy-deep">View</Link> },
  ];

  return (
    <div>
      <PageHeader title="Quote Requests" description="Separate workflow from support tickets." breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Quote Requests' }]} />
      <div className="mb-3">
        <Tabs
          tabs={[{ id: 'all', label: 'All', count: counts.all }, ...statuses.map((s) => ({ id: s, label: titleCase(s), count: counts[s] }))]}
          active={tab}
          onChange={setTab}
        />
      </div>
      <FilterBar onClear={() => { setSearch(''); setStatus(''); setTab('all'); }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search ID, user, product..." className="w-full sm:w-72" />
        <Select value={status} onChange={setStatus} options={statuses.map((s) => ({ value: s, label: titleCase(s) }))} placeholder="All statuses" />
      </FilterBar>
      <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} emptyTitle="No quote requests" emptyDescription="Requests will appear here once submitted." />
      {canExport && <p className="mt-2 text-[11px] text-slate-gray">Export is available from the Reports page.</p>}
    </div>
  );
}