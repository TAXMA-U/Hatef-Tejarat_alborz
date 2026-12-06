import { useMemo, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { ChartCard, LineChart, BarChart } from '../components/ui/Charts';
import { DemoIndicator } from '../components/ui/ErrorState';
import { useAdminStore } from '../store/AdminStore';
import { usePageLoad } from '../hooks/usePageLoad';
import { LoadingState } from '../components/ui/LoadingState';
import { kpiForRange, trafficSeries, topProducts, topCategories, conversionFunnel } from '../data/analytics';
import type { DashboardRange } from '../types';
import { formatNumber } from '../utils/helpers';

const ranges: { id: DashboardRange; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last 90 Days' },
];

export default function AnalyticsPage() {
  const loading = usePageLoad();
  const store = useAdminStore();
  const [range, setRange] = useState<DashboardRange>('30d');
  const kpi = useMemo(() => kpiForRange(range), [range]);
  const visitors = useMemo(() => trafficSeries(range, 'visitors'), [range]);
  const users = useMemo(() => trafficSeries(range, 'users'), [range]);
  const requests = useMemo(() => trafficSeries(range, 'requests'), [range]);

  if (loading) return <LoadingState rows={4} />;

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Demo analytics. All metrics are mock data until analytics is connected."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Analytics' }]}
        actions={<div className="flex flex-wrap gap-1 rounded-button border border-border-blue bg-white p-1">{ranges.map((r) => <button key={r.id} onClick={() => setRange(r.id)} className={range === r.id ? 'rounded-button bg-navy-deep px-3 py-1 text-xs font-semibold text-white' : 'rounded-button px-3 py-1 text-xs font-medium text-navy-sub hover:text-navy-deep'}>{r.label}</button>)}</div>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Visitors" value={formatNumber(kpi.visitors.value)} change={kpi.visitors.change} />
        <StatCard label="Users" value={formatNumber(store.users.length)} change={kpi.users.change} />
        <StatCard label="Products" value={formatNumber(store.products.length)} change={kpi.products.change} />
        <StatCard label="Quote Requests" value={formatNumber(store.requests.length)} change={kpi.requests.change} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard title="Traffic Trend" badge={<DemoIndicator />}><LineChart data={visitors} /></ChartCard>
        <ChartCard title="New User Trend" badge={<DemoIndicator />}><LineChart data={users} color="#20C45A" /></ChartCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="Top Viewed Products" badge={<DemoIndicator />}><BarChart data={topProducts()} /></ChartCard>
        <ChartCard title="Top Categories" badge={<DemoIndicator />}><BarChart data={topCategories()} color="#45658F" /></ChartCard>
        <ChartCard title="Conversion Funnel" subtitle="Quote request trend" badge={<DemoIndicator />}><BarChart data={conversionFunnel()} color="#D97A3F" /><div className="mt-2"><LineChart data={requests} color="#D97A3F" height={140} /></div></ChartCard>
      </div>
    </div>
  );
}