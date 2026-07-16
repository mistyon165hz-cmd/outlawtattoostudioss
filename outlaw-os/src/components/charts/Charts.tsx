import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardHeader } from '../ui/Card';
import type { RevenuePoint } from '../../lib/types';
import { usd } from '../../lib/format';

const tooltipStyle = {
  background: '#131313',
  border: '1px solid rgba(230,57,70,0.35)',
  borderRadius: 10,
  fontSize: 12,
};

export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  return (
    <Card padding="lg">
      <CardHeader title="Revenue Overview" subtitle="Monthly revenue & appointment volume" />
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e63946" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#e63946" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" />
            <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [usd(v), 'Revenue']} />
            <Area type="monotone" dataKey="revenue" stroke="#e63946" fill="url(#revGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export function HorizontalBarChart({ data, dataKey, nameKey, title }: { data: Record<string, unknown>[]; dataKey: string; nameKey: string; title: string }) {
  return (
    <Card padding="lg">
      <CardHeader title={title} />
      {data.length === 0 ? (
        <p className="py-10 text-center text-sm text-dim">No completed sessions with staff assigned yet.</p>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tickFormatter={(v) => (typeof v === 'number' && v > 500 ? `$${(v / 1000).toFixed(0)}k` : String(v))} />
              <YAxis type="category" dataKey={nameKey} width={90} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey={dataKey} fill="#e63946" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
