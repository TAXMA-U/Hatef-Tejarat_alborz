import { useId } from 'react';
import type { AnalyticsPoint } from '../../types';

export function Sparkline({ data, color = '#1C5FA8' }: { data: number[]; color?: string }) {
  if (data.length === 0) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 80;
  const h = 28;
  const step = w / (data.length - 1 || 1);
  const points = data.map((v, i) => `${i * step},${h - ((v - min) / range) * h}`).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type LineChartProps = {
  data: AnalyticsPoint[];
  color?: string;
  height?: number;
  valueSuffix?: string;
};

export function LineChart({ data, color = '#1C5FA8', height = 220, valueSuffix = '' }: LineChartProps) {
  const gradientId = useId();
  if (data.length === 0) return null;
  const width = 640;
  const padX = 40;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const max = Math.max(...data.map((d) => d.value)) || 1;
  const step = innerW / (data.length - 1 || 1);
  const coords = data.map((d, i) => ({
    x: padX + i * step,
    y: padY + innerH - (d.value / max) * innerH,
  }));
  const line = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const area = `${padX},${padY + innerH} ${line} ${padX + innerW},${padY + innerH}`;
  const ticks = [0, 0.5, 1];

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[420px]" role="img" aria-label="Line chart">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => {
          const y = padY + innerH - t * innerH;
          return (
            <g key={t}>
              <line x1={padX} y1={y} x2={padX + innerW} y2={y} stroke="#D6E3F6" strokeWidth="1" />
              <text x={padX - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#536B8C">
                {Math.round(max * t)}
                {valueSuffix}
              </text>
            </g>
          );
        })}
        <polygon points={area} fill={`url(#${gradientId})`} />
        <polyline points={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {coords.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r="2.5" fill={color}>
            <title>{`${data[i].label}: ${data[i].value}${valueSuffix}`}</title>
          </circle>
        ))}
        {data.map((d, i) =>
          i % Math.ceil(data.length / 6) === 0 || i === data.length - 1 ? (
            <text key={i} x={coords[i].x} y={height - 4} textAnchor="middle" fontSize="9" fill="#536B8C">
              {d.label}
            </text>
          ) : null
        )}
      </svg>
    </div>
  );
}

export function BarChart({ data, color = '#1C5FA8', height = 220 }: { data: AnalyticsPoint[]; color?: string; height?: number }) {
  if (data.length === 0) return null;
  const width = 640;
  const padX = 40;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const max = Math.max(...data.map((d) => d.value)) || 1;
  const slot = innerW / data.length;
  const barW = slot * 0.6;
  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[420px]" role="img" aria-label="Bar chart">
        {[0, 0.5, 1].map((t) => {
          const y = padY + innerH - t * innerH;
          return (
            <g key={t}>
              <line x1={padX} y1={y} x2={padX + innerW} y2={y} stroke="#D6E3F6" strokeWidth="1" />
              <text x={padX - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#536B8C">
                {Math.round(max * t)}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = (d.value / max) * innerH;
          const x = padX + i * slot + (slot - barW) / 2;
          const y = padY + innerH - h;
          return (
            <rect key={i} x={x} y={y} width={barW} height={h} rx="3" fill={color}>
              <title>{`${d.label}: ${d.value}`}</title>
            </rect>
          );
        })}
        {data.map((d, i) => (
          <text key={i} x={padX + i * slot + slot / 2} y={height - 4} textAnchor="middle" fontSize="9" fill="#536B8C">
            {d.label.length > 10 ? `${d.label.slice(0, 9)}…` : d.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

export function ChartCard({
  title,
  subtitle,
  badge,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="card p-4 md:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-serif text-lg text-navy-deep">{title}</h3>
            {badge}
          </div>
          {subtitle && <p className="mt-0.5 text-xs text-slate-gray">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

export default LineChart;