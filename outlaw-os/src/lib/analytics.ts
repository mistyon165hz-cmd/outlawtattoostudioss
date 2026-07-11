/** Pure analytics built from live appointments, transactions, customers, and staff. */

import type {
  AnalyticsSnapshot,
  Appointment,
  Customer,
  RevenuePoint,
  ServiceRecord,
  Staff,
  Transaction,
} from './types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function lastNMonthKeys(n: number, from = new Date()): string[] {
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(from.getFullYear(), from.getMonth() - i, 1);
    keys.push(monthKey(d));
  }
  return keys;
}

function labelForKey(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return `${MONTHS[(m || 1) - 1]} ${String(y).slice(2)}`;
}

function isRevenueTx(t: Transaction): boolean {
  return ['payment', 'deposit', 'gift_card'].includes(t.kind) && t.amount > 0;
}

function popularFrom(
  items: { name: string }[],
  limit = 8,
): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const item of items) {
    const name = item.name.trim() || 'Untitled';
    map.set(name, (map.get(name) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function emptyAnalytics(): AnalyticsSnapshot {
  return {
    revenueByMonth: [],
    customerGrowth: [],
    topArtists: [],
    topPiercers: [],
    popularTattoos: [],
    popularPiercings: [],
    repeatRate: 0,
    cancellationRate: 0,
    averageTicket: 0,
    completedSessions: 0,
    walkIns: 0,
    newCustomersMonth: 0,
    depositsHeld: 0,
  };
}

export function buildAnalyticsSnapshot(input: {
  appointments: Appointment[];
  transactions: Transaction[];
  customers: Customer[];
  staff: Staff[];
  serviceRecords?: ServiceRecord[];
  now?: Date;
}): AnalyticsSnapshot {
  const now = input.now ?? new Date();
  const year = now.getFullYear();
  const monthStart = new Date(year, now.getMonth(), 1);
  const appointments = input.appointments ?? [];
  const transactions = input.transactions ?? [];
  const customers = input.customers ?? [];
  const staff = input.staff ?? [];
  const records = input.serviceRecords ?? [];

  const staffName = (id?: string) => staff.find((s) => s.id === id)?.name ?? 'Unassigned';
  const staffRole = (id?: string) => staff.find((s) => s.id === id)?.role;

  const completed = appointments.filter((a) => a.status === 'completed');
  const cancelled = appointments.filter((a) => a.status === 'cancelled' || a.status === 'no_show');
  const totalAppts = appointments.length;
  const payments = transactions.filter((t) => t.kind === 'payment' && t.amount > 0);
  const depositsHeld = transactions
    .filter((t) => t.kind === 'deposit' && t.amount > 0)
    .reduce((s, t) => s + t.amount, 0);

  const avgTicket = payments.length
    ? Math.round(payments.reduce((s, t) => s + t.amount, 0) / payments.length)
    : completed.filter((a) => (a.price ?? 0) > 0).length
      ? Math.round(
          completed.filter((a) => (a.price ?? 0) > 0).reduce((s, a) => s + (a.price ?? 0), 0) /
            completed.filter((a) => (a.price ?? 0) > 0).length,
        )
      : 0;

  const cancellationRate = totalAppts
    ? Math.round((cancelled.length / totalAppts) * 1000) / 10
    : 0;

  // Repeat = customers with 2+ completed appointments or service records
  const visitCounts = new Map<string, number>();
  for (const a of completed) {
    if (!a.customer_id) continue;
    visitCounts.set(a.customer_id, (visitCounts.get(a.customer_id) ?? 0) + 1);
  }
  for (const r of records) {
    if (!r.customer_id) continue;
    visitCounts.set(r.customer_id, (visitCounts.get(r.customer_id) ?? 0) + 1);
  }
  const withVisits = [...visitCounts.values()];
  const repeaters = withVisits.filter((n) => n >= 2).length;
  const repeatRate = withVisits.length
    ? Math.round((repeaters / withVisits.length) * 1000) / 10
    : 0;

  const artistMap = new Map<string, { name: string; revenue: number; sessions: number }>();
  const piercerMap = new Map<string, { name: string; revenue: number; sessions: number }>();
  for (const a of completed) {
    if (!a.staff_id) continue;
    const role = staffRole(a.staff_id);
    const target =
      a.kind === 'piercing' || role === 'piercer'
        ? piercerMap
        : a.kind === 'tattoo' || role === 'artist'
          ? artistMap
          : null;
    if (!target) continue;
    const cur = target.get(a.staff_id) ?? { name: staffName(a.staff_id), revenue: 0, sessions: 0 };
    cur.revenue += a.price ?? 0;
    cur.sessions += 1;
    target.set(a.staff_id, cur);
  }
  // Also fold service records into artist/piercer totals
  for (const r of records) {
    if (!r.staff_id) continue;
    const role = staffRole(r.staff_id);
    const target =
      r.kind === 'piercing' || role === 'piercer'
        ? piercerMap
        : artistMap;
    const cur = target.get(r.staff_id) ?? { name: staffName(r.staff_id), revenue: 0, sessions: 0 };
    cur.revenue += r.price ?? 0;
    cur.sessions += 1;
    target.set(r.staff_id, cur);
  }

  const sortLeaders = (m: Map<string, { name: string; revenue: number; sessions: number }>) =>
    [...m.values()].sort((a, b) => b.revenue - a.revenue || b.sessions - a.sessions).slice(0, 8);

  const tattooNames = [
    ...completed.filter((a) => a.kind === 'tattoo').map((a) => ({ name: a.service })),
    ...records.filter((r) => r.kind === 'tattoo').map((r) => ({ name: r.description })),
  ];
  const piercingNames = [
    ...completed.filter((a) => a.kind === 'piercing').map((a) => ({ name: a.service })),
    ...records.filter((r) => r.kind === 'piercing').map((r) => ({ name: r.description })),
  ];

  // Revenue + appointments by calendar month for current year
  const revenueByMonth: RevenuePoint[] = MONTHS.map((label, i) => {
    const revenue = transactions
      .filter((t) => {
        const d = new Date(t.occurred_at);
        return d.getFullYear() === year && d.getMonth() === i && isRevenueTx(t);
      })
      .reduce((s, t) => s + t.amount, 0);
    const apptCount = appointments.filter((a) => {
      const d = new Date(a.starts_at);
      return (
        d.getFullYear() === year &&
        d.getMonth() === i &&
        a.status !== 'cancelled'
      );
    }).length;
    return { label, revenue: Math.round(revenue), appointments: apptCount };
  });

  // Customer growth — last 6 months
  const keys = lastNMonthKeys(6, now);
  const completedByCustomerMonth = new Map<string, Set<string>>();
  for (const a of completed) {
    if (!a.customer_id) continue;
    const key = monthKey(new Date(a.starts_at));
    if (!completedByCustomerMonth.has(key)) completedByCustomerMonth.set(key, new Set());
    completedByCustomerMonth.get(key)!.add(a.customer_id);
  }
  const customerGrowth = keys.map((key) => {
    const [y, m] = key.split('-').map(Number);
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 1);
    const neu = customers.filter((c) => {
      const d = new Date(c.created_at);
      return d >= start && d < end;
    }).length;
    const returning = [...(completedByCustomerMonth.get(key) ?? [])].filter((id) => {
      const c = customers.find((x) => x.id === id);
      if (!c) return false;
      return new Date(c.created_at) < start;
    }).length;
    return { month: labelForKey(key), new: neu, returning };
  });

  const completedThisMonth = completed.filter((a) => new Date(a.starts_at) >= monthStart).length;
  const walkIns = appointments.filter(
    (a) => a.status === 'walk_in' || (a.status === 'completed' && !a.customer_id),
  ).length;
  const walkInsMonth = appointments.filter((a) => {
    const d = new Date(a.starts_at);
    return d >= monthStart && a.status === 'walk_in';
  }).length;
  const newCustomersMonth = customers.filter((c) => new Date(c.created_at) >= monthStart).length;

  return {
    revenueByMonth,
    customerGrowth,
    topArtists: sortLeaders(artistMap),
    topPiercers: sortLeaders(piercerMap),
    popularTattoos: popularFrom(tattooNames),
    popularPiercings: popularFrom(piercingNames),
    repeatRate,
    cancellationRate,
    averageTicket: avgTicket,
    completedSessions: completedThisMonth || completed.length,
    walkIns: walkInsMonth || walkIns,
    newCustomersMonth,
    depositsHeld: Math.round(depositsHeld),
  };
}
