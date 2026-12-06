import type { AnalyticsPoint, DashboardRange } from '../types';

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