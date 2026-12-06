import type { AnalyticsPoint, DashboardRange, Locale, ProductRequestEvent, TrafficSourceCategory, VisitEvent } from '../types';
import type { AdminProduct } from '../types';

export function rangeDays(range: DashboardRange): number {
  if (range === 'today') return 1;
  if (range === '7d') return 7;
  if (range === '30d') return 30;
  return 90;
}

function withinRange(iso: string, range: DashboardRange): boolean {
  const cutoff = Date.now() - rangeDays(range) * 86400000;
  return new Date(iso).getTime() >= cutoff;
}

export const sourceLabels: Record<TrafficSourceCategory, string> = {
  google_organic: 'Google / Organic',
  instagram: 'Instagram',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  direct: 'Direct',
  referral: 'Referral Sites',
  other_search: 'Other Search',
  unknown: 'Unknown / Unattributed',
};

export type RankedProduct = { id: string; name: string; code?: string; count: number; share: number };
export type RankedCategory = { id: string; name: string; count: number; share: number };
export type LanguageSlice = { locale: Locale; count: number; share: number };

export function sourceBreakdown(visits: VisitEvent[], range: DashboardRange): { points: AnalyticsPoint[]; total: number } {
  const filtered = visits.filter((v) => withinRange(v.timestamp, range));
  const counts = new Map<TrafficSourceCategory, number>();
  filtered.forEach((v) => counts.set(v.source, (counts.get(v.source) ?? 0) + 1));
  const total = filtered.length;
  const points = (Object.keys(sourceLabels) as TrafficSourceCategory[])
    .map((s) => ({ label: sourceLabels[s], value: counts.get(s) ?? 0 }))
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value);
  return { points, total };
}

export function dailyRequests(requests: ProductRequestEvent[], range: DashboardRange): { points: AnalyticsPoint[]; total: number } {
  const filtered = requests.filter((r) => withinRange(r.timestamp, range));
  const days = rangeDays(range);
  const buckets = new Map<string, number>();
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = `${d.getMonth() + 1}/${d.getDate()}`;
    buckets.set(key, 0);
  }
  filtered.forEach((r) => {
    const d = new Date(r.timestamp);
    const key = `${d.getMonth() + 1}/${d.getDate()}`;
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
  });
  const points = Array.from(buckets, ([label, value]) => ({ label, value }));
  return { points, total: filtered.length };
}

export function topProductsByRequests(requests: ProductRequestEvent[], products: AdminProduct[], range: DashboardRange): RankedProduct[] {
  const filtered = requests.filter((r) => withinRange(r.timestamp, range));
  const total = filtered.length || 1;
  const counts = new Map<string, number>();
  filtered.forEach((r) => counts.set(r.productId, (counts.get(r.productId) ?? 0) + 1));
  return Array.from(counts, ([id, count]) => {
    const p = products.find((pr) => pr.id === id);
    return { id, name: p?.name ?? id, code: p?.productCode, count, share: count / total };
  }).sort((a, b) => b.count - a.count);
}

export function topCategoriesByRequests(requests: ProductRequestEvent[], products: AdminProduct[], categoryNames: Record<string, string>, range: DashboardRange): RankedCategory[] {
  const filtered = requests.filter((r) => withinRange(r.timestamp, range));
  const total = filtered.length || 1;
  const counts = new Map<string, number>();
  filtered.forEach((r) => {
    const p = products.find((pr) => pr.id === r.productId);
    const direct = p?.categoryIds?.[0];
    if (direct) counts.set(direct, (counts.get(direct) ?? 0) + 1);
  });
  return Array.from(counts, ([id, count]) => ({ id, name: categoryNames[id] ?? id, count, share: count / total })).sort((a, b) => b.count - a.count);
}

export function languageBreakdown(visits: VisitEvent[], range: DashboardRange): LanguageSlice[] {
  const filtered = visits.filter((v) => withinRange(v.timestamp, range));
  const total = filtered.length || 1;
  const locales: Locale[] = ['en', 'fa', 'ar'];
  return locales.map((locale) => {
    const count = filtered.filter((v) => v.locale === locale).length;
    return { locale, count, share: count / total };
  });
}

export function requestLanguageBreakdown(requests: ProductRequestEvent[], range: DashboardRange): LanguageSlice[] {
  const filtered = requests.filter((r) => withinRange(r.timestamp, range));
  const total = filtered.length || 1;
  const locales: Locale[] = ['en', 'fa', 'ar'];
  return locales.map((locale) => {
    const count = filtered.filter((r) => r.locale === locale).length;
    return { locale, count, share: count / total };
  });
}

function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function trafficSeries(range: DashboardRange, metric: 'visitors' | 'users' | 'requests'): AnalyticsPoint[] {
  const rand = seeded(metric === 'visitors' ? 11 : metric === 'users' ? 23 : 37);
  if (range === 'today') {
    return Array.from({ length: 24 }, (_, h) => ({
      label: `${String(h).padStart(2, '0')}:00`,
      value: Math.round(20 + rand() * 80 + (h > 8 && h < 18 ? 40 : 0)),
    }));
  }
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
  return Array.from({ length: days }, (_, d) => {
    const date = new Date(Date.now() - (days - 1 - d) * 86400000);
    const label = `${date.getMonth() + 1}/${date.getDate()}`;
    const base = metric === 'visitors' ? 400 : metric === 'users' ? 40 : 8;
    return { label, value: Math.round(base + rand() * base * 0.8) };
  });
}

export function kpiForRange(range: DashboardRange) {
  const rand = seeded(range.length * 7 + 3);
  const visitors = range === 'today' ? 1240 : range === '7d' ? 8600 : range === '30d' ? 34200 : 128000;
  return {
    visitors: { value: visitors, change: 12.4 },
    users: { value: Math.round(visitors * 0.06), change: 8.1 },
    products: { value: 48, change: 4.2 },
    requests: { value: Math.round(visitors * 0.004), change: -2.3 },
    sparkSeed: rand(),
  };
}

export function topProducts(): AnalyticsPoint[] {
  return [
    { label: 'Copper Busbar', value: 1240 },
    { label: 'Aluminum Sheet 5052', value: 980 },
    { label: 'Stainless Seamless Pipe', value: 760 },
    { label: 'Hexagonal Wire Mesh', value: 540 },
    { label: 'Iron Wire', value: 420 },
  ];
}

export function topCategories(): AnalyticsPoint[] {
  return [
    { label: 'Copper', value: 2100 },
    { label: 'Aluminum', value: 1680 },
    { label: 'Iron & Steel', value: 1320 },
  ];
}

export function conversionFunnel(): AnalyticsPoint[] {
  return [
    { label: 'Visitors', value: 34200 },
    { label: 'Product Views', value: 12800 },
    { label: 'Quote Requests', value: 820 },
    { label: 'Approved', value: 410 },
  ];
}