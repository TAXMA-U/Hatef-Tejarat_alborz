import { useMemo, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { ChartCard, LineChart, BarChart } from '../components/ui/Charts';
import { DemoIndicator } from '../components/ui/ErrorState';
import { useAdminStore } from '../store/AdminStore';
import { usePageLoad } from '../hooks/usePageLoad';
import { LoadingState } from '../components/ui/LoadingState';
import {
  kpiForRange,
  trafficSeries,
  conversionFunnel,
  sourceBreakdown,
  dailyRequests,
  topProductsByRequests,
  topCategoriesByRequests,
  languageBreakdown,
  requestLanguageBreakdown,
} from '../data/analytics';
import type { DashboardRange } from '../types';
import { formatNumber } from '../utils/helpers';

const ranges: { id: DashboardRange; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last 90 Days' },
];

const localeLabels: Record<string, string> = { en: 'English (en)', fa: 'Persian (fa)', ar: 'Arabic (ar)' };

export default function AnalyticsPage() {
  const loading = usePageLoad();
  const store = useAdminStore();
  const [range, setRange] = useState<DashboardRange>('30d');
  const kpi = useMemo(() => kpiForRange(range), [range]);
  const visitors = useMemo(() => trafficSeries(range, 'visitors'), [range]);
  const users = useMemo(() => trafficSeries(range, 'users'), [range]);
  const requests = useMemo(() => trafficSeries(range, 'requests'), [range]);

  const sources = useMemo(() => sourceBreakdown(store.analytics.visits, range), [store.analytics.visits, range]);
  const daily = useMemo(() => dailyRequests(store.analytics.requests, range), [store.analytics.requests, range]);
  const topProducts = useMemo(() => topProductsByRequests(store.analytics.requests, store.products, range), [store.analytics.requests, store.products, range]);
  const categoryNames = useMemo(() => {
    const map: Record<string, string> = {};
    const walk = (list: typeof store.categories) => list.forEach((c) => { map[c.id] = c.name.en; if (c.children) walk(c.children); });
    walk(store.categories);
    return map;
  }, [store.categories]);
  const topCategories = useMemo(() => topCategoriesByRequests(store.analytics.requests, store.products, categoryNames, range), [store.analytics.requests, store.products, categoryNames, range]);
  const languages = useMemo(() => languageBreakdown(store.analytics.visits, range), [store.analytics.visits, range]);
  const reqLanguages = useMemo(() => requestLanguageBreakdown(store.analytics.requests, range), [store.analytics.requests, range]);

  if (loading) return <LoadingState rows={4} />;

  const totalSource = sources.total || 1;
  const maxProduct = topProducts[0]?.count ?? 1;
  const maxCategory = topCategories[0]?.count ?? 1;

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
        <ChartCard title="Traffic Trend" subtitle="Visitors per interval" badge={<DemoIndicator />}><LineChart data={visitors} describe={(p) => `${p.label}: ${p.value} visitors`} /></ChartCard>
        <ChartCard title="New User Trend" subtitle="New users per interval" badge={<DemoIndicator />}><LineChart data={users} color="#20C45A" describe={(p) => `${p.label}: ${p.value} new users`} /></ChartCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Traffic Sources" subtitle={`Visits by referrer · ${formatNumber(sources.total)} total`} badge={<DemoIndicator />}>
          {sources.points.length === 0 ? <p className="text-sm text-slate-gray">No visits in this range.</p> : (
            <BarChart
              data={sources.points}
              describe={(p) => `${p.label}: ${p.value} visits (${Math.round((p.value / totalSource) * 100)}%)`}
            />
          )}
        </ChartCard>
        <ChartCard title="Daily Request Volume" subtitle={`Requests created per day · ${formatNumber(daily.total)} total`} badge={<DemoIndicator />}>
          <LineChart data={daily.points} color="#D97A3F" describe={(p) => `${p.label}: ${p.value} request(s)`} />
        </ChartCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Most Requested Products" subtitle="Ranked by request count" badge={<DemoIndicator />}>
          {topProducts.length === 0 ? <p className="text-sm text-slate-gray">No requests in this range.</p> : (
            <ol className="space-y-2">
              {topProducts.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3">
                  <span className="w-5 text-xs font-semibold text-slate-gray">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-medium text-navy-deep">{p.name}</span>
                      <span className="shrink-0 text-xs text-slate-gray">{p.count} · {Math.round(p.share * 100)}%</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-navy-light">
                      <div className="h-full rounded-full bg-navy-mid" style={{ width: `${(p.count / maxProduct) * 100}%` }} />
                    </div>
                    {p.code && <span dir="ltr" className="text-[10px] text-slate-gray">{p.code}</span>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </ChartCard>

        <ChartCard title="Most Requested Categories" subtitle="Counted against each product's direct category" badge={<DemoIndicator />}>
          {topCategories.length === 0 ? <p className="text-sm text-slate-gray">No requests in this range.</p> : (
            <ol className="space-y-2">
              {topCategories.map((c, i) => (
                <li key={c.id} className="flex items-center gap-3">
                  <span className="w-5 text-xs font-semibold text-slate-gray">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-medium text-navy-deep">{c.name}</span>
                      <span className="shrink-0 text-xs text-slate-gray">{c.count} · {Math.round(c.share * 100)}%</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-navy-light">
                      <div className="h-full rounded-full bg-[#45658F]" style={{ width: `${(c.count / maxCategory) * 100}%` }} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </ChartCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="Visitor Language" subtitle="Website language selected during visits (not nationality)" badge={<DemoIndicator />}>
          <BarChart
            data={languages.map((l) => ({ label: l.locale, value: l.count }))}
            color="#1C5FA8"
            describe={(p) => `${localeLabels[p.label] ?? p.label}: ${p.value} visits`}
          />
          <ul className="mt-2 space-y-1 text-xs text-slate-gray">
            {languages.map((l) => <li key={l.locale} className="flex justify-between"><span>{localeLabels[l.locale]}</span><span>{l.count} · {Math.round(l.share * 100)}%</span></li>)}
          </ul>
        </ChartCard>

        <ChartCard title="Requests by Language" subtitle="Language at submission" badge={<DemoIndicator />}>
          <BarChart
            data={reqLanguages.map((l) => ({ label: l.locale, value: l.count }))}
            color="#20C45A"
            describe={(p) => `${localeLabels[p.label] ?? p.label}: ${p.value} request(s)`}
          />
          <ul className="mt-2 space-y-1 text-xs text-slate-gray">
            {reqLanguages.map((l) => <li key={l.locale} className="flex justify-between"><span>{localeLabels[l.locale]}</span><span>{l.count} · {Math.round(l.share * 100)}%</span></li>)}
          </ul>
        </ChartCard>

        <ChartCard title="Conversion Funnel" subtitle="Quote request trend" badge={<DemoIndicator />}>
          <BarChart data={conversionFunnel()} color="#D97A3F" describe={(p) => `${p.label}: ${p.value}`} />
          <div className="mt-2"><LineChart data={requests} color="#D97A3F" height={140} describe={(p) => `${p.label}: ${p.value} quote requests`} /></div>
        </ChartCard>
      </div>
    </div>
  );
}