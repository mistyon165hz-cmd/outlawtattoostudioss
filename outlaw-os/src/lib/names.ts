import { getStore } from './store';

export function getStaffName(id?: string): string {
  if (!id) return 'Unassigned';
  return getStore().staff.find((s) => s.id === id)?.name ?? 'Unknown';
}

export function getCustomerName(id?: string): string {
  if (!id) return 'Walk-in';
  return getStore().customers.find((c) => c.id === id)?.name ?? 'Unknown';
}

export function getCustomerLifetimeSpend(customerId: string): number {
  const store = getStore();
  return (
    store.serviceRecords.filter((r) => r.customer_id === customerId).reduce((sum, r) => sum + r.price, 0) +
    store.transactions
      .filter((t) => t.customer_id === customerId && t.kind === 'payment')
      .reduce((sum, t) => sum + t.amount, 0)
  );
}
