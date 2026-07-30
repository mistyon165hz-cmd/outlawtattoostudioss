import { getStore } from './store';
import { usingDemoData } from './supabase';

const staffNames = new Map<string, string>();
const customerNames = new Map<string, string>();
const lifetimeSpend = new Map<string, number>();

export function hydrateNameCaches(input: {
  staff?: Array<{ id: string; name: string }>;
  customers?: Array<{ id: string; name: string }>;
  transactions?: Array<{ customer_id?: string; kind: string; amount: number }>;
  serviceRecords?: Array<{ customer_id: string; price: number }>;
}) {
  for (const s of input.staff ?? []) staffNames.set(s.id, s.name);
  for (const c of input.customers ?? []) customerNames.set(c.id, c.name);

  if (input.transactions || input.serviceRecords) {
    const next = new Map<string, number>();
    for (const r of input.serviceRecords ?? []) {
      next.set(r.customer_id, (next.get(r.customer_id) ?? 0) + (r.price || 0));
    }
    for (const t of input.transactions ?? []) {
      if (!t.customer_id || t.kind !== 'payment') continue;
      next.set(t.customer_id, (next.get(t.customer_id) ?? 0) + (t.amount || 0));
    }
    for (const [id, amount] of next) lifetimeSpend.set(id, amount);
  }
}

export function getStaffName(id?: string): string {
  if (!id) return 'Unassigned';
  if (staffNames.has(id)) return staffNames.get(id)!;
  return getStore().staff.find((s) => s.id === id)?.name ?? 'Unknown';
}

export function getCustomerName(id?: string): string {
  if (!id) return 'Walk-in';
  if (customerNames.has(id)) return customerNames.get(id)!;
  return getStore().customers.find((c) => c.id === id)?.name ?? 'Unknown';
}

export function getCustomerLifetimeSpend(customerId: string): number {
  if (!usingDemoData() && lifetimeSpend.has(customerId)) {
    return lifetimeSpend.get(customerId) ?? 0;
  }
  const store = getStore();
  return (
    store.serviceRecords.filter((r) => r.customer_id === customerId).reduce((sum, r) => sum + r.price, 0) +
    store.transactions
      .filter((t) => t.customer_id === customerId && t.kind === 'payment')
      .reduce((sum, t) => sum + t.amount, 0)
  );
}
