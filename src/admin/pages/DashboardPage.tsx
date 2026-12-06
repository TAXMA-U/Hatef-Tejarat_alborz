import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { ChartCard, LineChart, Sparkline } from '../components/ui/Charts';
import { DemoIndicator } from '../components/ui/ErrorState';
import { LoadingState } from '../components/ui/LoadingState';
import { StatusBadge } from '../components/ui/StatusBadge';
import { usePageLoad } from '../hooks/usePageLoad';
import { useAdminStore } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import { kpiForRange, trafficSeries } from '../data/analytics';
import type { DashboardRange, PermissionModule } from '../types';
import { formatNumber, relativeTime, titleCase } from '../utils/helpers';

const ranges: { id: DashboardRange; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last 90 Days' },
];

export default function DashboardPage() {
  const loading = usePageLoad();
  const store = useAdminStore();
  const { owner, session } = useAdminAuth();
  const [range, setRange] = useState<DashboardRange>('7d');

  const kpi = useMemo(() => kpiForRange(range), [range]);
  const visitors = useMemo(() => trafficSeries(range, 'visitors'), [range]);
  const usersSeries = useMemo(() => trafficSeries(range, 'users'), [range]);
  const requestsSeries = useMemo(() => trafficSeries(range, 'requests'), [range]);

  const userSummary = useMemo(() => {
    const total = store.users.length;
    return {
      total,
      verified: store.users.filter((u) => u.verificationStatus === 'verified').length,
      pending: store.users.filter((u) => u.verificationStatus === 'pending').length,
      rejected: store.users.filter((u) => u.verificationStatus === 'rejected').length,
    };
  }, [store.users]);

  const productSummary = useMemo(
    () => ({
      total: store.products.length,
      published: store.products.filter((p) => p.status === 'published').length,
      draft: store.products.filter((p) => p.status === 'draft').length,
      archived: store.products.filter((p) => p.status === 'archived').length,
      featured: store.products.filter((p) => p.featured).length,
    }),
    [store.products]
  );

  const requestSummary = useMemo(
    () => ({
      new: store.requests.filter((r) => r.status === 'new').length,
      pending: store.requests.filter((r) => r.status === 'pending').length,
      under_review: store.requests.filter((r) => r.status === 'under_review').length,
      approved: store.requests.filter((r) => r.status === 'approved').length,
      rejected: store.requests.filter((r) => r.status === 'rejected').length,
    }),
    [store.requests]
  );

  const quickActions = [
    { label: 'Add Product', to: '/admin/products/new', module: 'products' as PermissionModule },
    { label: 'Add Category', to: '/admin/categories', module: 'categories' as PermissionModule },
    { label: 'Review Verifications', to: '/admin/verifications', module: 'verification' as PermissionModule },
    { label: 'View Requests', to: '/admin/requests', module: 'requests' as PermissionModule },
    { label: 'Manage Tickets', to: '/admin/tickets', module: 'tickets' as PermissionModule },
    { label: 'Add Admin', to: '/admin/admins/new', module: 'admins' as PermissionModule },
  ].filter((a) => session && can(session.roleId, a.module, 'view'));

  if (loading) return <LoadingState rows={4} />;

  return (
    <div>
      <PageHeader
        title="Dashboard Overview"
        description="Monitor visitors, users, products, and quote requests."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Overview' }]}
        actions={
          <div className="flex flex-wrap gap-1 rounded-button border border-border-blue bg-white p-1">
            {ranges.map((r) => (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                className={
                  range === r.id
                    ? 'rounded-button bg-navy-deep px-3 py-1 text-xs font-semibold text-white'
                    : 'rounded-button px-3 py-1 text-xs font-medium text-navy-sub transition-colors hover:text-navy-deep'
                }
              >
                {r.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Visitors" value={formatNumber(kpi.visitors.value)} change={kpi.visitors.change} sparkline={<Sparkline data={visitors.slice(-12).map((p) => p.value)} />} />
        <StatCard label="Total Users" value={formatNumber(kpi.users.value)} change={kpi.users.change} sparkline={<Sparkline data={usersSeries.slice(-12).map((p) => p.value)} color="#20C45A" />} />
        <StatCard label="Total Products" value={formatNumber(store.products.length)} change={kpi.products.change} sparkline={<Sparkline data={[3, 5, 4, 6, 7, 8, 9]} color="#45658F" />} />
        <StatCard label="Total Quote Requests" value={formatNumber(store.requests.length)} change={kpi.requests.change} sparkline={<Sparkline data={requestsSeries.slice(-12).map((p) => p.value)} color="#D97A3F" />} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCard
            title="Traffic"
            subtitle="Visitors over the selected period"
            badge={<DemoIndicator />}
            actions={
              <div className="flex gap-1">
                <span className="rounded-button bg-navy-light px-2 py-1 text-[10px] font-semibold text-navy-deep">Visitors</span>
              </div>
            }
          >
            <LineChart data={visitors} />
          </ChartCard>
        </div>
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="mb-3 font-serif text-lg text-navy-deep">User Summary</h3>
            <dl className="space-y-2 text-sm">
              <SummaryRow label="Total" value={userSummary.total} />
              <SummaryRow label="Verified" value={userSummary.verified} tone="text-green-600" />
              <SummaryRow label="Pending" value={userSummary.pending} tone="text-amber-600" />
              <SummaryRow label="Rejected" value={userSummary.rejected} tone="text-red-600" />
            </dl>
          </div>
          <div className="card p-4">
            <h3 className="mb-3 font-serif text-lg text-navy-deep">Product Summary</h3>
            <dl className="space-y-2 text-sm">
              <SummaryRow label="Total" value={productSummary.total} />
              <SummaryRow label="Published" value={productSummary.published} tone="text-green-600" />
              <SummaryRow label="Draft" value={productSummary.draft} tone="text-amber-600" />
              <SummaryRow label="Archived" value={productSummary.archived} tone="text-slate-gray" />
              <SummaryRow label="Featured" value={productSummary.featured} />
            </dl>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="New Users" subtitle="User registrations" badge={<DemoIndicator />}>
          <LineChart data={usersSeries} color="#20C45A" height={180} />
        </ChartCard>
        <ChartCard title="Quote Requests" subtitle="Requests over time" badge={<DemoIndicator />}>
          <LineChart data={requestsSeries} color="#D97A3F" height={180} />
        </ChartCard>
        <div className="card p-4">
          <h3 className="mb-3 font-serif text-lg text-navy-deep">Request Summary</h3>
          <dl className="space-y-2 text-sm">
            <SummaryRow label="New" value={requestSummary.new} tone="text-amber-600" />
            <SummaryRow label="Pending" value={requestSummary.pending} />
            <SummaryRow label="Under Review" value={requestSummary.under_review} />
            <SummaryRow label="Approved" value={requestSummary.approved} tone="text-green-600" />
            <SummaryRow label="Rejected" value={requestSummary.rejected} tone="text-red-600" />
          </dl>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card p-4 lg:col-span-2">
          <h3 className="mb-3 font-serif text-lg text-navy-deep">Quick Access</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {quickActions.map((a) => (
              <Link
                key={a.to}
                to={a.to}
                className="flex items-center justify-center rounded-button border border-border-blue bg-white px-3 py-3 text-center text-xs font-semibold text-navy-deep transition-colors hover:border-navy-deep hover:bg-navy-light/40"
              >
                {a.label}
              </Link>
            ))}
          </div>
        </div>
        {owner && (
          <div className="card p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-serif text-lg text-navy-deep">Recent Admin Activities</h3>
              <StatusBadge tone="info">Owner</StatusBadge>
            </div>
            <ul className="space-y-2">
              {store.logs.slice(0, 5).map((log) => (
                <li key={log.id} className="flex items-start justify-between gap-2 border-b border-border-blue/60 pb-2 last:border-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-navy-deep">
                      {log.adminId.replace('adm-', '')} · {titleCase(log.action)} {log.targetType}
                    </p>
                    <p className="truncate text-[11px] text-slate-gray">{log.targetLabel}</p>
                  </div>
                  <span className="shrink-0 text-[10px] text-navy-sub">{relativeTime(log.createdAt)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryRow({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-slate-gray">{label}</dt>
      <dd className={tone ? `font-semibold ${tone}` : 'font-semibold text-navy-deep'}>{value}</dd>
    </div>
  );
}