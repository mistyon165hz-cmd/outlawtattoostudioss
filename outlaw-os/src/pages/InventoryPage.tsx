import { AlertTriangle, Minus, Package, Plus } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';
import type { Department } from '../lib/types';

const tattooCategories = ['Machines', 'Needles', 'Ink', 'Gloves', 'Stencil Supplies'];
const piercingCategories = ['Titanium', 'Gold', 'Surgical Steel', 'Needles', 'Tools'];

export function InventoryPage() {
  const [tab, setTab] = useState<'tattoo' | 'piercing' | 'suppliers'>('tattoo');
  const { data: items, loading, reload } = useAsync(() => api.inventory());
  const { data: suppliers, reload: reloadSuppliers } = useAsync(() => api.suppliers());
  const [open, setOpen] = useState(false);
  const [supOpen, setSupOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    department: 'tattoo' as Department,
    category: 'Needles',
    stock: 10,
    low_threshold: 5,
    unit: 'box',
    unit_cost: 0,
  });
  const [supForm, setSupForm] = useState({ name: '', contact_name: '', email: '', phone: '', notes: '' });

  if (loading || !items) return <LoadingGrid count={6} />;

  const filtered = items.filter((i) => i.department === tab);
  const lowStock = items.filter((i) => i.stock <= i.low_threshold);
  const categories = tab === 'tattoo' ? tattooCategories : piercingCategories;

  const adjust = async (id: string, delta: number) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    await api.updateInventoryItem(id, { stock: Math.max(0, item.stock + delta) });
    reload();
  };

  const saveItem = async () => {
    if (!form.name.trim()) return;
    await api.createInventoryItem({
      name: form.name.trim(),
      department: form.department,
      category: form.category,
      stock: Number(form.stock) || 0,
      low_threshold: Number(form.low_threshold) || 5,
      unit: form.unit,
      unit_cost: Number(form.unit_cost) || 0,
    });
    setOpen(false);
    setForm({ name: '', department: tab === 'suppliers' ? 'tattoo' : tab, category: 'Needles', stock: 10, low_threshold: 5, unit: 'box', unit_cost: 0 });
    reload();
  };

  const saveSupplier = async () => {
    if (!supForm.name.trim()) return;
    await api.createSupplier({
      name: supForm.name.trim(),
      contact_name: supForm.contact_name || undefined,
      email: supForm.email || undefined,
      phone: supForm.phone || undefined,
      notes: supForm.notes,
    });
    setSupOpen(false);
    setSupForm({ name: '', contact_name: '', email: '', phone: '', notes: '' });
    reloadSuppliers();
  };

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle="Track tattoo and piercing supplies, stock levels, and suppliers."
        action={
          <Button onClick={() => { setForm((f) => ({ ...f, department: tab === 'suppliers' ? 'tattoo' : tab })); setOpen(true); }}>
            <Package size={16} /> Add Item
          </Button>
        }
      />

      {lowStock.length > 0 && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-blood/30 bg-blood/10 px-4 py-3 animate-rise">
          <AlertTriangle size={18} className="text-blood-bright" />
          <p className="text-sm text-blood-bright">{lowStock.length} items below threshold — review restock orders.</p>
        </div>
      )}

      <Tabs
        active={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'tattoo', label: 'Tattoo Supplies' },
          { id: 'piercing', label: 'Piercing Supplies' },
          { id: 'suppliers', label: 'Suppliers' },
        ]}
      />

      {tab !== 'suppliers' ? (
        <div className="space-y-8">
          {categories.map((cat) => {
            const catItems = filtered.filter((i) => i.category === cat);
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
                      <div className="mt-3 flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => adjust(item.id, -1)}><Minus size={14} /></Button>
                        <Button size="sm" variant="secondary" onClick={() => adjust(item.id, 1)}><Plus size={14} /></Button>
                        <Button size="sm" variant="ghost" onClick={async () => { if (confirm(`Delete ${item.name}?`)) { await api.deleteInventoryItem(item.id); reload(); } }}>Delete</Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div className="mb-4">
            <Button size="sm" onClick={() => setSupOpen(true)}><Plus size={14} /> Add Supplier</Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {suppliers?.map((s) => (
              <Card key={s.id}>
                <h3 className="font-head text-lg uppercase text-white">{s.name}</h3>
                {s.contact_name && <p className="mt-1 text-sm text-muted">{s.contact_name}</p>}
                {s.email && <p className="text-xs text-dim">{s.email}</p>}
                {s.phone && <p className="text-xs text-dim">{s.phone}</p>}
                <p className="mt-3 text-xs leading-relaxed text-muted">{s.notes}</p>
              </Card>
            ))}
          </div>
        </>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add Inventory Item">
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Select label="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value as Department })}>
            <option value="tattoo">Tattoo</option>
            <option value="piercing">Piercing</option>
          </Select>
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {(form.department === 'tattoo' ? tattooCategories : piercingCategories).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
            <Input label="Low Threshold" type="number" value={form.low_threshold} onChange={(e) => setForm({ ...form, low_threshold: Number(e.target.value) })} />
            <Input label="Unit" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            <Input label="Unit Cost" type="number" value={form.unit_cost} onChange={(e) => setForm({ ...form, unit_cost: Number(e.target.value) })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={saveItem} disabled={!form.name.trim()}>Save</Button>
          </div>
        </div>
      </Modal>

      <Modal open={supOpen} onClose={() => setSupOpen(false)} title="Add Supplier">
        <div className="space-y-4">
          <Input label="Name" value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} />
          <Input label="Contact" value={supForm.contact_name} onChange={(e) => setSupForm({ ...supForm, contact_name: e.target.value })} />
          <Input label="Email" value={supForm.email} onChange={(e) => setSupForm({ ...supForm, email: e.target.value })} />
          <Input label="Phone" value={supForm.phone} onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })} />
          <Input label="Notes" value={supForm.notes} onChange={(e) => setSupForm({ ...supForm, notes: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setSupOpen(false)}>Cancel</Button>
            <Button onClick={saveSupplier} disabled={!supForm.name.trim()}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
