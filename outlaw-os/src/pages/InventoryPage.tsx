import { AlertTriangle, Package } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';

const tattooCategories = ['Machines', 'Needles', 'Ink', 'Gloves', 'Stencil Supplies'];
const piercingCategories = ['Jewelry', 'Titanium', 'Gold', 'Surgical Steel', 'Needles', 'Tools'];

export function InventoryPage() {
  const [tab, setTab] = useState<'tattoo' | 'piercing' | 'suppliers'>('tattoo');
  const { data: items, loading } = useAsync(() => api.inventory());
  const { data: suppliers } = useAsync(() => api.suppliers());

  if (loading || !items) return <LoadingGrid count={6} />;

  const filtered = items.filter((i) => i.department === tab);
  const lowStock = items.filter((i) => i.stock <= i.low_threshold);
  const categories = tab === 'tattoo' ? tattooCategories : piercingCategories;

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle="Track tattoo and piercing supplies, stock levels, and suppliers."
        action={<Button><Package size={16} /> Add Item</Button>}
      />

      {lowStock.length > 0 && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-blood/30 bg-blood/10 px-4 py-3 animate-rise">
          <AlertTriangle size={18} className="text-blood-bright" />
          <p className="text-sm text-blood-bright">{lowStock.length} items below threshold — review restock orders.</p>
        </div>
      )}

      <Tabs
        active={tab}
        onChange={(id) => setTab(id as 'tattoo' | 'piercing' | 'suppliers')}
        tabs={[
          { id: 'tattoo', label: 'Tattoo Supplies' },
          { id: 'piercing', label: 'Piercing Supplies' },
          { id: 'suppliers', label: 'Suppliers' },
        ]}
      />

      {tab !== 'suppliers' ? (
        <div className="space-y-8">
          {categories.map((cat) => {
            const catItems = filtered.filter((i) => i.category === cat || (cat === 'Jewelry' && ['Titanium', 'Gold', 'Surgical Steel'].includes(i.category)));
            if (cat === 'Jewelry') return null;
            if (catItems.length === 0) return null;
            return (
              <div key={cat}>
                <h3 className="mb-3 font-head text-lg uppercase tracking-wide text-muted">{cat}</h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {catItems.map((item) => (
                    <Card key={item.id} glow={item.stock <= item.low_threshold} className="transition-all hover:border-edge-accent">
                      <div className="flex items-start justify-between">
                        <p className="font-medium text-smoke">{item.name}</p>
                        {item.stock <= item.low_threshold && <Badge tone="danger">Low</Badge>}
                      </div>
                      <div className="mt-3 flex items-end justify-between">
                        <div>
                          <p className="font-head text-2xl text-white">{item.stock}</p>
                          <p className="text-[11px] text-dim">{item.unit}s in stock</p>
                        </div>
                        <p className="text-xs text-muted">{usd(item.unit_cost)}/unit</p>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {suppliers?.map((s) => (
            <Card key={s.id}>
              <h3 className="font-head text-lg uppercase text-white">{s.name}</h3>
              {s.contact_name && <p className="mt-1 text-sm text-muted">{s.contact_name}</p>}
              {s.email && <p className="text-xs text-dim">{s.email}</p>}
              {s.phone && <p className="text-xs text-dim">{s.phone}</p>}
              <p className="mt-3 text-xs text-muted leading-relaxed">{s.notes}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
