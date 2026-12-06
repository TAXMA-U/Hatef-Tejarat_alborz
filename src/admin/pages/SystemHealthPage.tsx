import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { DemoIndicator } from '../components/ui/ErrorState';
import { systemHealth } from '../data/mockData';

const tone = (status: string) => (status === 'connected' ? 'success' : status === 'demo' ? 'warning' : 'danger') as 'success' | 'warning' | 'danger';

export default function SystemHealthPage() {
  const failed = [
    { id: 'f1', label: 'Product sync', detail: 'No backend job runner connected.', at: '—' },
    { id: 'f2', label: 'Email delivery', detail: 'Email service not connected.', at: '—' },
  ];

  return (
    <div>
      <PageHeader
        title="System Health"
        description="Unconnected infrastructure checks are labeled unavailable/demo, not fabricated healthy status."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'System Health' }]}
        actions={<DemoIndicator>Placeholders</DemoIndicator>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {systemHealth.map((c) => (
          <div key={c.id} className="card p-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-serif text-base text-navy-deep">{c.label}</h3>
              <StatusBadge tone={tone(c.status)}>{c.status}</StatusBadge>
            </div>
            <p className="text-xs text-slate-gray">{c.detail}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-4">
          <h3 className="mb-2 font-serif text-lg text-navy-deep">Failed Operations</h3>
          {failed.length === 0 ? <p className="text-xs text-slate-gray">None.</p> : (
            <ul className="space-y-2">
              {failed.map((f) => (
                <li key={f.id} className="rounded-button border border-red-200 bg-red-50/60 p-2 text-xs">
                  <p className="font-medium text-navy-deep">{f.label}</p>
                  <p className="text-slate-gray">{f.detail}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-4">
          <h3 className="mb-2 font-serif text-lg text-navy-deep">Background Jobs & Backup</h3>
          <ul className="space-y-1 text-xs text-slate-gray">
            <li>Background job status: unavailable (no runner connected).</li>
            <li>Last backup: unavailable (no backup service connected).</li>
            <li>Storage usage: demo (1.2 GB of 10 GB).</li>
          </ul>
          <p className="mt-2 rounded-button border border-border-blue bg-navy-light/20 p-2 text-[11px] text-navy-sub">These checks are placeholders and do not reflect real infrastructure health.</p>
        </div>
      </div>
    </div>
  );
}