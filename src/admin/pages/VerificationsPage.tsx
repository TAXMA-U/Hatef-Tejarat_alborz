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
import type { VerificationRecord, VerificationStatus } from '../types';
import { formatDate, titleCase } from '../utils/helpers';

const statuses: VerificationStatus[] = ['not_submitted', 'pending', 'verified', 'rejected', 'requested_info'];

export default function VerificationsPage() {
  const store = useAdminStore();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [tab, setTab] = useState('all');

  const baseFiltered = useMemo(() => {
    const q = search.toLowerCase();
    return store.verifications.filter((v) => {
      const user = store.users.find((u) => u.id === v.userId);
      if (q && !v.id.toLowerCase().includes(q) && !user?.fullName.toLowerCase().includes(q)) return false;
      if (status && v.status !== status) return false;
      return true;
    });
  }, [store.verifications, store.users, search, status]);

  const rows = useMemo(() => (tab === 'all' ? baseFiltered : baseFiltered.filter((v) => v.status === tab)), [baseFiltered, tab]);
  const counts = useMemo(() => {
    const map: Record<string, number> = { all: baseFiltered.length };
    statuses.forEach((s) => (map[s] = baseFiltered.filter((v) => v.status === s).length));
    return map;
  }, [baseFiltered]);

  const columns: Column<VerificationRecord>[] = [
    { key: 'date', header: 'Submitted', sortable: true, sortValue: (v) => v.submittedAt, render: (v) => <span className="text-xs text-slate-gray">{formatDate(v.submittedAt)}</span> },
    { key: 'id', header: 'Verification', render: (v) => <Link to={`/admin/verifications/${v.id}`} className="font-medium text-navy-deep hover:text-navy-mid">{v.id}</Link> },
    { key: 'user', header: 'User', render: (v) => <span className="text-sm text-navy-deep">{store.users.find((u) => u.id === v.userId)?.fullName ?? v.userId}</span> },
    { key: 'type', header: 'Type', sortable: true, sortValue: (v) => v.type, render: (v) => <StatusBadge tone="info">{titleCase(v.type)}</StatusBadge> },
    { key: 'status', header: 'Status', sortable: true, sortValue: (v) => v.status, render: (v) => <StatusBadge tone={statusTone(v.status)}>{titleCase(v.status)}</StatusBadge> },
    { key: 'actions', header: '', render: (v) => <Link to={`/admin/verifications/${v.id}`} className="text-xs font-semibold text-navy-mid hover:text-navy-deep">Review</Link> },
  ];

  return (
    <div>
      <PageHeader title="Verification Queue" description="Review identity and business verification submissions." breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Verifications' }]} />
      <div className="mb-3"><Tabs tabs={[{ id: 'all', label: 'All', count: counts.all }, ...statuses.map((s) => ({ id: s, label: titleCase(s), count: counts[s] }))]} active={tab} onChange={setTab} /></div>
      <FilterBar onClear={() => { setSearch(''); setStatus(''); setTab('all'); }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search verification or user..." className="w-full sm:w-72" />
        <Select value={status} onChange={setStatus} options={statuses.map((s) => ({ value: s, label: titleCase(s) }))} placeholder="All statuses" />
      </FilterBar>
      <DataTable columns={columns} rows={rows} rowKey={(v) => v.id} emptyTitle="No verifications" emptyDescription="Submissions appear here after users complete the form." />
    </div>
  );
}