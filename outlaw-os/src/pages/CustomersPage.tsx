import { ChevronRight, Mail, Phone } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingGrid, PageHeader, SearchInput } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { getCustomerLifetimeSpend } from '../lib/demo-data';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';

export function CustomersPage() {
  const [query, setQuery] = useState('');
  const { data: customers, loading } = useAsync(() => api.customers());

  const filtered = useMemo(() => {
    if (!customers) return [];
    const q = query.toLowerCase();
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.phone?.includes(q),
    );
  }, [customers, query]);

  if (loading) return <LoadingGrid count={4} />;

  return (
    <div>
      <PageHeader title="Customer CRM" subtitle="Profiles, history, waivers, messages, and lifetime value." action={<Button>Add Customer</Button>} />
      <div className="mb-6">
        <SearchInput value={query} onChange={setQuery} placeholder="Search by name, email, or phone…" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 stagger">
        {filtered.map((c) => (
          <Link key={c.id} to={`/customers/${c.id}`}>
            <Card className="group h-full transition-all hover:border-edge-accent hover:-translate-y-0.5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-head text-xl tracking-wide text-white uppercase group-hover:text-blood-bright transition-colors">{c.name}</h3>
                  <div className="mt-2 space-y-1 text-xs text-muted">
                    {c.email && <p className="flex items-center gap-1.5"><Mail size={12} />{c.email}</p>}
                    {c.phone && <p className="flex items-center gap-1.5"><Phone size={12} />{c.phone}</p>}
                  </div>
                </div>
                <ChevronRight size={18} className="text-dim group-hover:text-blood" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone="info">{c.loyalty_points} pts</Badge>
                <Badge>{usd(getCustomerLifetimeSpend(c.id))} lifetime</Badge>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
