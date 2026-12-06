import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { adminRoles, getRole, can } from '../rbac';
import type { AdminAccount, AdminAccountStatus } from '../types';
import { formatDate, titleCase } from '../utils/helpers';

export default function AdminsListPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [confirm, setConfirm] = useState<{ action: 'delete' | 'suspend' | 'activate'; admin: AdminAccount } | null>(null);

  const canEdit = session && can(session.roleId, 'admins', 'edit');
  const canDelete = session && can(session.roleId, 'admins', 'delete');

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return store.admins.filter((a) => {
      if (q && !a.fullName.toLowerCase().includes(q) && !a.email.toLowerCase().includes(q)) return false;
      if (role && a.roleId !== role) return false;
      if (status && a.status !== status) return false;
      return true;
    });
  }, [store.admins, search, role, status]);

  const guardOwner = (a: AdminAccount) => a.roleId === 'owner' && a.id === session?.adminId;

  const runConfirm = () => {
    if (!confirm) return;
    const { action, admin } = confirm;
    if (action === 'delete') {
      store.setAdmins((prev) => prev.filter((a) => a.id !== admin.id));
      toast('Admin deleted.', 'success');
    } else {
      const nextStatus: AdminAccountStatus = action === 'suspend' ? 'suspended' : 'active';
      store.setAdmins((prev) => prev.map((a) => (a.id === admin.id ? { ...a, status: nextStatus } : a)));
      toast(`Admin ${action === 'suspend' ? 'suspended' : 'activated'}.`, 'success');
    }
    store.addLog({ adminId: session!.adminId, action, module: 'admins', targetType: 'admin', targetId: admin.id, targetLabel: admin.fullName, result: 'success' });
    setConfirm(null);
  };

  const columns: Column<AdminAccount>[] = [
    { key: 'name', header: 'Name', sortable: true, sortValue: (a) => a.fullName, render: (a) => <button onClick={() => canEdit && navigate(`/admin/admins/${a.id}`)} className="text-sm font-medium text-navy-deep hover:text-navy-mid">{a.fullName}{guardOwner(a) && <span className="ml-1 text-[10px] text-navy-sub">(you)</span>}</button> },
    { key: 'email', header: 'Email', render: (a) => <span className="text-xs text-navy-sub">{a.email}</span> },
    { key: 'role', header: 'Role', sortable: true, sortValue: (a) => getRole(a.roleId).name, render: (a) => <StatusBadge tone="info">{getRole(a.roleId).name}</StatusBadge> },
    { key: 'status', header: 'Status', sortable: true, sortValue: (a) => a.status, render: (a) => <StatusBadge tone={statusTone(a.status)}>{a.status}</StatusBadge> },
    { key: 'lastLogin', header: 'Last Login', sortable: true, sortValue: (a) => a.lastLogin ?? '', render: (a) => <span className="text-xs text-slate-gray">{a.lastLogin ? formatDate(a.lastLogin) : 'Never'}</span> },
    { key: 'created', header: 'Created', sortable: true, sortValue: (a) => a.createdAt, render: (a) => <span className="text-xs text-slate-gray">{formatDate(a.createdAt)}</span> },
    { key: 'actions', header: 'Actions', render: (a) => (
      <div className="flex gap-1">
        {canEdit && <button onClick={() => navigate(`/admin/admins/${a.id}`)} className="rounded px-2 py-1 text-xs font-medium text-navy-sub hover:bg-navy-light">Edit</button>}
        {canEdit && !guardOwner(a) && a.status !== 'suspended' && <button onClick={() => setConfirm({ action: 'suspend', admin: a })} className="rounded px-2 py-1 text-xs font-medium text-amber-600 hover:bg-amber-50">Suspend</button>}
        {canEdit && !guardOwner(a) && a.status === 'suspended' && <button onClick={() => setConfirm({ action: 'activate', admin: a })} className="rounded px-2 py-1 text-xs font-medium text-green-600 hover:bg-green-50">Activate</button>}
        {canDelete && !guardOwner(a) && <button onClick={() => setConfirm({ action: 'delete', admin: a })} className="rounded px-2 py-1 text-xs font-medium text-red-500 hover:bg-red-50">Delete</button>}
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader title="Admin Accounts" description="Manage administrator accounts and access." breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Admin Accounts' }]} actions={can(session?.roleId ?? 'analyst', 'admins', 'create') ? <button onClick={() => navigate('/admin/admins/new')} className="btn-primary">Create Admin</button> : undefined} />
      <FilterBar onClear={() => { setSearch(''); setRole(''); setStatus(''); }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search admins..." className="w-full sm:w-64" />
        <Select value={role} onChange={setRole} options={adminRoles.map((r) => ({ value: r.id, label: r.name }))} placeholder="All roles" />
        <Select value={status} onChange={setStatus} options={['active', 'suspended', 'invited'].map((s) => ({ value: s, label: titleCase(s) }))} placeholder="All statuses" />
      </FilterBar>
      <DataTable columns={columns} rows={rows} rowKey={(a) => a.id} emptyTitle="No admins found" />

      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.action === 'delete' ? 'Delete Admin' : confirm?.action === 'suspend' ? 'Suspend Admin' : 'Activate Admin'}
        destructive={confirm?.action === 'delete'}
        confirmLabel={confirm?.action === 'delete' ? 'Delete' : 'Confirm'}
        requireText={confirm?.action === 'delete' ? 'DELETE' : undefined}
        message={confirm?.action === 'delete' ? `Permanently delete ${confirm.admin.fullName}?` : `${confirm?.action === 'suspend' ? 'Suspend' : 'Activate'} ${confirm?.admin.fullName}?`}
        onConfirm={runConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}