import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { DataTable, type Column } from '../components/ui/DataTable';
import { SearchInput } from '../components/ui/SearchInput';
import { FilterBar } from '../components/ui/FilterBar';
import { Select } from '../components/ui/Select';
import { StatusBadge, statusTone } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { DemoIndicator } from '../components/ui/ErrorState';
import { TextField } from '../components/ui/Inputs';
import { useAdminStore } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { permissionModules } from '../rbac';
import type { AuditLog } from '../types';
import { formatDateTime, titleCase } from '../utils/helpers';

export default function ActivityLogsPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const [search, setSearch] = useState('');
  const [admin, setAdmin] = useState('');
  const [module, setModule] = useState('');
  const [result, setResult] = useState('');
  const [ip, setIp] = useState('');
  const [detail, setDetail] = useState<AuditLog | null>(null);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return store.logs.filter((l) => {
      if (q && !l.targetLabel.toLowerCase().includes(q) && !l.action.includes(q)) return false;
      if (admin && l.adminId !== admin) return false;
      if (module && l.module !== module) return false;
      if (result && l.result !== result) return false;
      if (ip && !l.ip.includes(ip)) return false;
      return true;
    });
  }, [store.logs, search, admin, module, result, ip]);

  const linkFor = (l: AuditLog): string | null => {
    switch (l.module) {
      case 'products': return l.targetId.includes(',') ? '/admin/products' : `/admin/products/${l.targetId}`;
      case 'requests': return l.targetId.includes(',') ? '/admin/requests' : `/admin/requests/${l.targetId}`;
      case 'tickets': return l.targetId.includes(',') ? '/admin/tickets' : `/admin/tickets/${l.targetId}`;
      case 'users': return l.targetId.includes(',') ? '/admin/users' : `/admin/users/${l.targetId}`;
      case 'verification': return l.targetId.includes(',') ? '/admin/verifications' : `/admin/verifications/${l.targetId}`;
      case 'admins': return '/admin/admins';
      default: return null;
    }
  };

  const columns: Column<AuditLog>[] = [
    { key: 'admin', header: 'Admin', sortable: true, sortValue: (l) => l.adminId, render: (l) => <span className="text-xs font-medium text-navy-deep">{l.adminId === 'system' ? 'System' : store.admins.find((a) => a.id === l.adminId)?.fullName ?? l.adminId}</span> },
    { key: 'action', header: 'Action', sortable: true, sortValue: (l) => l.action, render: (l) => <StatusBadge tone="info">{l.action}</StatusBadge> },
    { key: 'module', header: 'Module', sortable: true, sortValue: (l) => l.module, render: (l) => <span className="text-xs capitalize text-navy-sub">{l.module.replace(/_/g, ' ')}</span> },
    { key: 'target', header: 'Target', render: (l) => { const to = linkFor(l); return to ? <Link to={to} className="text-xs text-navy-mid hover:text-navy-deep">{l.targetLabel}</Link> : <span className="text-xs text-navy-sub">{l.targetLabel}</span>; } },
    { key: 'ip', header: 'IP', sortable: true, sortValue: (l) => l.ip, render: (l) => <span className="font-mono text-[11px] text-navy-sub">{l.ip}</span> },
    { key: 'time', header: 'Date/Time', sortable: true, sortValue: (l) => l.createdAt, render: (l) => <span className="text-xs text-slate-gray">{formatDateTime(l.createdAt)}</span> },
    { key: 'result', header: 'Result', sortable: true, sortValue: (l) => l.result, render: (l) => <StatusBadge tone={statusTone(l.result)}>{l.result}</StatusBadge> },
    { key: 'actions', header: '', render: (l) => <button onClick={() => setDetail(l)} className="text-xs font-semibold text-navy-mid hover:text-navy-deep">Details</button> },
  ];

  return (
    <div>
      <PageHeader
        title="Admin Activity Logs"
        description="Read-only audit trail. Logs cannot be edited or deleted."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Activity Logs' }]}
        actions={<DemoIndicator>Audit · Mock</DemoIndicator>}
      />
      <FilterBar onClear={() => { setSearch(''); setAdmin(''); setModule(''); setResult(''); setIp(''); }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search target or action..." className="w-full sm:w-56" />
        <Select value={admin} onChange={setAdmin} options={store.admins.map((a) => ({ value: a.id, label: a.fullName }))} placeholder="All admins" />
        <Select value={module} onChange={setModule} options={permissionModules.map((m) => ({ value: m, label: titleCase(m) }))} placeholder="All modules" />
        <Select value={result} onChange={setResult} options={['success', 'failure'].map((r) => ({ value: r, label: titleCase(r) }))} placeholder="All results" />
        <div className="w-32"><TextField placeholder="IP contains" value={ip} onChange={(e) => setIp(e.target.value)} /></div>
      </FilterBar>
      <DataTable columns={columns} rows={rows} rowKey={(l) => l.id} emptyTitle="No activity logs" />

      <Modal open={detail !== null} onClose={() => setDetail(null)} title="Activity Detail" drawer footer={<button onClick={() => setDetail(null)} className="btn-secondary">Close</button>}>
        {detail && (
          <div className="space-y-3 text-sm">
            <DetailRow label="Admin" value={store.admins.find((a) => a.id === detail.adminId)?.fullName ?? detail.adminId} />
            <DetailRow label="Action" value={titleCase(detail.action)} />
            <DetailRow label="Module" value={titleCase(detail.module)} />
            <DetailRow label="Target" value={`${detail.targetType} · ${detail.targetLabel}`} />
            <DetailRow label="IP" value={detail.ip} />
            <DetailRow label="Date/Time" value={formatDateTime(detail.createdAt)} />
            <DetailRow label="Result" value={<StatusBadge tone={statusTone(detail.result)}>{detail.result}</StatusBadge>} />
            {detail.before && <div><p className="mb-1 text-[10px] uppercase tracking-wider text-navy-sub">Before</p><pre className="overflow-x-auto rounded-button bg-pale-blue-gray p-2 text-[11px] text-navy-deep">{JSON.stringify(detail.before, null, 2)}</pre></div>}
            {detail.after && <div><p className="mb-1 text-[10px] uppercase tracking-wider text-navy-sub">After</p><pre className="overflow-x-auto rounded-button bg-navy-light/40 p-2 text-[11px] text-navy-deep">{JSON.stringify(detail.after, null, 2)}</pre></div>}
            {session && detail.adminId !== session.adminId && detail.module === 'activity_logs' && <p className="text-xs text-slate-gray">Read-only. Audit logs cannot be modified.</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-2 border-b border-border-blue/60 pb-2"><span className="text-xs text-navy-sub">{label}</span><span className="text-right text-navy-deep">{value}</span></div>;
}