import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { DataTable, type Column } from '../components/ui/DataTable';
import { SearchInput } from '../components/ui/SearchInput';
import { FilterBar } from '../components/ui/FilterBar';
import { Select } from '../components/ui/Select';
import { StatusBadge, statusTone } from '../components/ui/StatusBadge';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/Toast';
import { useAdminStore } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import type { AccountStatus, UserRecord, VerificationStatus } from '../types';
import { downloadCsv, formatDate, titleCase } from '../utils/helpers';

const verificationStatuses: VerificationStatus[] = ['not_submitted', 'pending', 'verified', 'rejected', 'requested_info'];
const accountStatuses: AccountStatus[] = ['active', 'suspended', 'blocked'];

export default function UsersListPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [verification, setVerification] = useState('');
  const [account, setAccount] = useState('');
  const [country, setCountry] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [bulk, setBulk] = useState<{ status: AccountStatus; ids: string[] } | null>(null);

  const canEdit = session && can(session.roleId, 'users', 'edit');
  const canExport = session && can(session.roleId, 'users', 'export');

  const countries = useMemo(() => Array.from(new Set(store.users.map((u) => u.country))).map((c) => ({ value: c, label: c })), [store.users]);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return store.users.filter((u) => {
      if (q && !u.fullName.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q) && !u.phone.includes(q)) return false;
      if (verification && u.verificationStatus !== verification) return false;
      if (account && u.accountStatus !== account) return false;
      if (country && u.country !== country) return false;
      return true;
    });
  }, [store.users, search, verification, account, country]);

  const applyBulk = () => {
    if (!bulk) return;
    store.setUsers((prev) => prev.map((u) => (bulk.ids.includes(u.id) ? { ...u, accountStatus: bulk.status } : u)));
    store.addLog({ adminId: session!.adminId, action: 'update', module: 'users', targetType: 'user', targetId: bulk.ids.join(','), targetLabel: `${bulk.ids.length} users`, result: 'success', after: { accountStatus: bulk.status } });
    toast(`${bulk.ids.length} user(s) updated.`, 'success');
    setSelected([]);
    setBulk(null);
  };

  const exportCsv = () => {
    downloadCsv('users.csv', ['ID', 'Name', 'Email', 'Phone', 'Country', 'Registered', 'Verification', 'Account'], rows.map((u) => [u.id, u.fullName, u.email, u.phone, u.country, u.registeredAt, u.verificationStatus, u.accountStatus]));
    toast(`Exported ${rows.length} users.`, 'success');
  };

  const columns: Column<UserRecord>[] = [
    { key: 'id', header: 'User ID', sortable: true, sortValue: (u) => u.id, render: (u) => <Link to={`/admin/users/${u.id}`} className="font-medium text-navy-deep hover:text-navy-mid">{u.id}</Link> },
    { key: 'name', header: 'Full Name', sortable: true, sortValue: (u) => u.fullName, render: (u) => <span className="text-sm text-navy-deep">{u.fullName}</span> },
    { key: 'role', header: 'Business Role', sortable: true, sortValue: (u) => u.businessRole ?? '', render: (u) => u.businessRole ? <span className="text-xs font-medium text-navy-sub">{u.businessRole === 'broker' ? 'Broker' : 'Principal Buyer'}</span> : <span className="text-xs text-amber-600">Not set</span> },
    { key: 'email', header: 'Email', render: (u) => <span className="text-xs text-navy-sub">{u.email}</span> },
    { key: 'phone', header: 'Phone', render: (u) => <span className="text-xs text-navy-sub">{u.phone}</span> },
    { key: 'country', header: 'Country', sortable: true, sortValue: (u) => u.country, render: (u) => <span className="text-xs text-navy-sub">{u.country}</span> },
    { key: 'registered', header: 'Registered', sortable: true, sortValue: (u) => u.registeredAt, render: (u) => <span className="text-xs text-slate-gray">{formatDate(u.registeredAt)}</span> },
    { key: 'verification', header: 'Verification', sortable: true, sortValue: (u) => u.verificationStatus, render: (u) => <StatusBadge tone={statusTone(u.verificationStatus)}>{titleCase(u.verificationStatus)}</StatusBadge> },
    { key: 'account', header: 'Account', sortable: true, sortValue: (u) => u.accountStatus, render: (u) => <StatusBadge tone={statusTone(u.accountStatus)}>{u.accountStatus}</StatusBadge> },
    { key: 'lastLogin', header: 'Last Login', sortable: true, sortValue: (u) => u.lastLogin ?? '', render: (u) => <span className="text-xs text-slate-gray">{u.lastLogin ? formatDate(u.lastLogin) : 'Never'}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Users"
        description={`${store.users.length} registered users.`}
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Users' }]}
        actions={canExport ? <button onClick={exportCsv} className="btn-secondary">Export CSV</button> : undefined}
      />
      <FilterBar onClear={() => { setSearch(''); setVerification(''); setAccount(''); setCountry(''); }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search name, email, phone..." className="w-full sm:w-64" />
        <Select value={verification} onChange={setVerification} options={verificationStatuses.map((s) => ({ value: s, label: titleCase(s) }))} placeholder="All verifications" />
        <Select value={account} onChange={setAccount} options={accountStatuses.map((s) => ({ value: s, label: titleCase(s) }))} placeholder="All accounts" />
        <Select value={country} onChange={setCountry} options={countries} placeholder="All countries" />
      </FilterBar>
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(u) => u.id}
        selectable={Boolean(canEdit)}
        selected={selected}
        onSelectedChange={setSelected}
        emptyTitle="No users found"
        bulkActions={canEdit ? (ids) => (
          <>
            <button onClick={() => setBulk({ status: 'active', ids })} className="rounded-button border border-border-blue bg-white px-2.5 py-1 text-xs font-semibold text-navy-deep hover:bg-navy-light">Activate</button>
            <button onClick={() => setBulk({ status: 'suspended', ids })} className="rounded-button border border-border-blue bg-white px-2.5 py-1 text-xs font-semibold text-navy-deep hover:bg-navy-light">Suspend</button>
            <button onClick={() => setBulk({ status: 'blocked', ids })} className="rounded-button bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700">Block</button>
          </>
        ) : undefined}
      />
      <ConfirmDialog open={bulk !== null} title="Update accounts" confirmLabel="Update" message={`Set ${bulk?.ids.length ?? 0} user account(s) to ${bulk?.status}?`} onConfirm={applyBulk} onCancel={() => setBulk(null)} />
    </div>
  );
}