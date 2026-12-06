import { useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { Select } from '../components/ui/Select';
import { FormField } from '../components/ui/FormField';
import { TextField } from '../components/ui/Inputs';
import { useToast } from '../components/ui/Toast';
import { useAdminStore } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import { downloadCsv, titleCase } from '../utils/helpers';

type ReportKind = 'users' | 'products' | 'requests' | 'tickets' | 'activity' | 'traffic';

const reportOptions: { value: ReportKind; label: string; module: 'users' | 'products' | 'requests' | 'tickets' | 'activity_logs' | 'dashboard'; export: boolean }[] = [
  { value: 'users', label: 'Users Report', module: 'users', export: true },
  { value: 'products', label: 'Products Report', module: 'products', export: true },
  { value: 'requests', label: 'Quote Requests Report', module: 'requests', export: true },
  { value: 'tickets', label: 'Tickets Report', module: 'tickets', export: true },
  { value: 'activity', label: 'Admin Activity Report', module: 'activity_logs', export: true },
  { value: 'traffic', label: 'Traffic Report', module: 'dashboard', export: true },
];

export default function ReportsPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const [kind, setKind] = useState<ReportKind>('users');
  const [search, setSearch] = useState('');

  const available = reportOptions.filter((r) => session && can(session.roleId, r.module, 'view') && (!r.export || can(session.roleId, r.module, 'export')));

  const buildRows = (): { headers: string[]; rows: (string | number)[][] } => {
    const q = search.toLowerCase();
    switch (kind) {
      case 'users':
        return { headers: ['ID', 'Name', 'Email', 'Country', 'Verification', 'Account'], rows: store.users.filter((u) => !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)).map((u) => [u.id, u.fullName, u.email, u.country, u.verificationStatus, u.accountStatus]) };
      case 'products':
        return { headers: ['ID', 'Name', 'Code', 'Status', 'Featured'], rows: store.products.filter((p) => !q || p.name.toLowerCase().includes(q)).map((p) => [p.id, p.name, p.productCode ?? '', p.status, p.featured ? 'yes' : 'no']) };
      case 'requests':
        return { headers: ['ID', 'User', 'Product', 'Status', 'Submitted'], rows: store.requests.filter((r) => !q || r.id.toLowerCase().includes(q)).map((r) => [r.id, store.users.find((u) => u.id === r.userId)?.fullName ?? r.userId, store.products.find((p) => p.id === r.productId)?.name ?? r.productId, r.status, r.submittedAt]) };
      case 'tickets':
        return { headers: ['ID', 'Subject', 'Priority', 'Status', 'Updated'], rows: store.tickets.filter((t) => !q || t.subject.toLowerCase().includes(q) || t.id.toLowerCase().includes(q)).map((t) => [t.id, t.subject, t.priority, t.status, t.updatedAt]) };
      case 'activity':
        return { headers: ['ID', 'Admin', 'Action', 'Module', 'Target', 'Result', 'Date'], rows: store.logs.filter((l) => !q || l.targetLabel.toLowerCase().includes(q)).map((l) => [l.id, l.adminId, l.action, l.module, l.targetLabel, l.result, l.createdAt]) };
      case 'traffic':
        return { headers: ['Metric', 'Value'], rows: [['Visitors', 34200], ['Users', store.users.length], ['Products', store.products.length], ['Quote Requests', store.requests.length]] };
      default:
        return { headers: [], rows: [] };
    }
  };

  const exportCsv = () => {
    const { headers, rows } = buildRows();
    if (rows.length === 0) return toast('No records to export.', 'warning');
    downloadCsv(`${kind}-report.csv`, headers, rows);
    toast(`Exported ${rows.length} rows.`, 'success');
  };

  const selected = available.find((r) => r.value === kind) ?? available[0];

  return (
    <div>
      <PageHeader title="Reports & Export" description="Export filtered data to CSV. Exports respect your role's permissions." breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Reports' }]} actions={<button onClick={exportCsv} disabled={!selected} className="btn-primary">Export CSV</button>} />

      {available.length === 0 ? (
        <p className="card p-6 text-sm text-slate-gray">Your role has no report access.</p>
      ) : (
        <div className="card max-w-xl space-y-4 p-5">
          <FormField label="Report Type">
            <Select value={selected?.value ?? ''} onChange={(v) => { setKind(v as ReportKind); setSearch(''); }} options={available.map((r) => ({ value: r.value, label: r.label }))} />
          </FormField>
          <FormField label="Filter (name / id / subject)"><TextField value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Optional filter text" /></FormField>
          <div className="rounded-button border border-border-blue bg-navy-light/20 p-3 text-xs text-slate-gray">
            {selected ? `${selected.label} · ${buildRows().rows.length} record(s) match. Excel export is not included (no dependency).` : 'No report available.'}
          </div>
        </div>
      )}
    </div>
  );
}