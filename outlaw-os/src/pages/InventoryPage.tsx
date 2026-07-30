import { AlertTriangle, Minus, Package, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';
import { INVENTORY_CATEGORIES } from '../lib/inventory-catalog';
import type { Department, InventoryItem, Supplier } from '../lib/types';

const CATEGORIES = INVENTORY_CATEGORIES;
const blankItem = (department: Department): Omit<InventoryItem, 'id'> => ({
  name: '',
  department,
  category: CATEGORIES[department][0],
  stock: 10,
  low_threshold: 5,
  unit: 'unit',
  unit_cost: 0,
  supplier_id: undefined,
});

export function InventoryPage() {
  const { canEdit, canAdd } = useAuth();
  const editable = canEdit('inventory');
  const canCreate = canAdd('inventory');
  const [tab, setTab] = useState<'tattoo' | 'piercing' | 'retail' | 'suppliers' | 'low' | 'log'>('tattoo');
  const { data: items, loading, reload } = useAsync(() => api.inventory());
  const { data: suppliers, reload: reloadSuppliers } = useAsync(() => api.suppliers());
  const { data: adjustments, reload: reloadLog } = useAsync(() => api.stockAdjustments());
  const [open, setOpen] = useState(false);
  const [supOpen, setSupOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [editingSup, setEditingSup] = useState<Supplier | null>(null);
  const [form, setForm] = useState(blankItem('tattoo'));
  const [supForm, setSupForm] = useState({ name: '', contact_name: '', email: '', phone: '', notes: '' });
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState('');

  const lowStock = useMemo(() => (items ?? []).filter((i) => i.stock <= i.low_threshold), [items]);

  if (loading || !items) return <LoadingGrid count={6} />;

  const dept = tab === 'tattoo' || tab === 'piercing' || tab === 'retail' ? tab : null;
  const filtered = dept ? items.filter((i) => i.department === dept) : [];
  const categories = dept ? CATEGORIES[dept] : [];

  const openCreate = () => {
    const department = dept ?? 'tattoo';
    setEditing(null);
    setForm(blankItem(department));
    setOpen(true);
  };

  const openEdit = (item: InventoryItem) => {
    setEditing(item);
    setForm({ ...item });
    setOpen(true);
  };

  const saveItem = async () => {
    if (!form.name.trim()) return;
    const payload = {
      name: form.name.trim(),
      department: form.department,
      category: form.category,
      stock: Number(form.stock) || 0,
      low_threshold: Number(form.low_threshold) || 5,
      unit: form.unit,
      unit_cost: Number(form.unit_cost) || 0,
      supplier_id: form.supplier_id || undefined,
    };
    if (editing) {
      await api.updateInventoryItem(editing.id, payload);
    } else {
      await api.createInventoryItem(payload);
    }
    setOpen(false);
    reload();
    reloadLog();
  };

  const adjust = async (id: string, delta: number) => {
    await api.adjustInventoryStock(id, delta, delta > 0 ? 'Restock' : 'Used / sold');
    reload();
    reloadLog();
  };

  const saveSupplier = async () => {
    if (!supForm.name.trim()) return;
    const payload = {
      name: supForm.name.trim(),
      contact_name: supForm.contact_name || undefined,
      email: supForm.email || undefined,
      phone: supForm.phone || undefined,
      notes: supForm.notes,
    };
    if (editingSup) {
      await api.updateSupplier(editingSup.id, payload);
    } else {
      await api.createSupplier(payload);
    }
    setSupOpen(false);
    setEditingSup(null);
    setSupForm({ name: '', contact_name: '', email: '', phone: '', notes: '' });
    reloadSuppliers();
  };

  const supplierName = (id?: string) => suppliers?.find((s) => s.id === id)?.name;

  const seedCatalog = async () => {
    if (!editable) return;
    setSeeding(true);
    setSeedMsg('');
    try {
      const result = await api.seedInventoryCatalog();
      setSeedMsg(
        result.itemsAdded || result.suppliersAdded
          ? `Added ${result.itemsAdded} items and ${result.suppliersAdded} suppliers.`
          : 'Catalog already loaded — no new items needed.',
      );
      reload();
      reloadSuppliers();
    } catch (e) {
      setSeedMsg(e instanceof Error ? e.message : 'Seed failed');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Shop Inventory"
        subtitle="Tattoo supplies, piercing jewelry, retail merch, suppliers, and stock history — fully managed."
        action={
          editable || canCreate ? (
            <div className="flex flex-wrap gap-2">
              {editable && (
                <Button variant="secondary" onClick={seedCatalog} disabled={seeding}>
                  <Package size={16} /> {seeding ? 'Seeding…' : 'Load Full Shop Catalog'}
                </Button>
              )}
              {canCreate && (tab === 'suppliers' ? (
                <Button onClick={() => { setEditingSup(null); setSupForm({ name: '', contact_name: '', email: '', phone: '', notes: '' }); setSupOpen(true); }}>
                  <Plus size={16} /> Add Supplier
                </Button>
              ) : (
                <Button onClick={openCreate}><Package size={16} /> Add Item</Button>
              ))}
            </div>
          ) : undefined
        }
      />

      {seedMsg && (
        <p className="mb-4 rounded-lg border border-edge-accent/40 bg-blood/10 px-3 py-2 text-sm text-blood-bright">{seedMsg}</p>
      )}

      {lowStock.length > 0 && (
        <button
          type="button"
          onClick={() => setTab('low')}
          className="mb-6 flex w-full items-center gap-3 rounded-xl border border-blood/30 bg-blood/10 px-4 py-3 text-left animate-rise"
        >
          <AlertTriangle size={18} className="text-blood-bright" />
          <p className="text-sm text-blood-bright">{lowStock.length} items below threshold — tap to review reorder list.</p>
        </button>
      )}

      <Tabs
        active={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'tattoo', label: 'Tattoo Supplies' },
          { id: 'piercing', label: 'Piercing Jewelry' },
          { id: 'retail', label: 'Retail / Merch' },
          { id: 'suppliers', label: 'Suppliers' },
          { id: 'low', label: `Low Stock (${lowStock.length})` },
          { id: 'log', label: 'Stock Log' },
        ]}
      />

      {(tab === 'tattoo' || tab === 'piercing' || tab === 'retail') && (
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
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-smoke">{item.name}</p>
                        {item.stock <= item.low_threshold && <Badge tone="danger">Low</Badge>}
                      </div>
                      {item.supplier_id && <p className="mt-1 text-[11px] text-dim">{supplierName(item.supplier_id)}</p>}
                      <div className="mt-3 flex items-end justify-between">
                        <div>
                          <p className="font-head text-2xl text-white">{item.stock}</p>
                          <p className="text-[11px] text-dim">{item.unit}s · alert ≤ {item.low_threshold}</p>
                        </div>
                        <p className="text-xs text-muted">{usd(item.unit_cost)}/unit</p>
                      </div>
                      {editable && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Button size="sm" variant="secondary" onClick={() => adjust(item.id, -1)}><Minus size={14} /></Button>
                          <Button size="sm" variant="secondary" onClick={() => adjust(item.id, 1)}><Plus size={14} /></Button>
                          <Button size="sm" variant="secondary" onClick={() => openEdit(item)}><Pencil size={14} /></Button>
                          <Button size="sm" variant="ghost" onClick={async () => { if (confirm(`Delete ${item.name}?`)) { await api.deleteInventoryItem(item.id); reload(); } }}><Trash2 size={14} /></Button>
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && <Card padding="lg" className="text-center text-sm text-muted">No items in this department yet.</Card>}
        </div>
      )}

      {tab === 'low' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {lowStock.map((item) => (
            <Card key={item.id} glow>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-smoke">{item.name}</p>
                  <p className="text-xs capitalize text-dim">{item.department} · {item.category}</p>
                </div>
                <Badge tone="danger">{item.stock} left</Badge>
              </div>
              <p className="mt-2 text-xs text-muted">Reorder when under {item.low_threshold} · {usd(item.unit_cost)}/unit</p>
              {editable && (
                <div className="mt-3 flex gap-2">
                  <Button size="sm" onClick={() => adjust(item.id, Math.max(item.low_threshold * 2 - item.stock, 5))}>Quick Restock</Button>
                  <Button size="sm" variant="secondary" onClick={() => openEdit(item)}>Edit</Button>
                </div>
              )}
            </Card>
          ))}
          {lowStock.length === 0 && <Card padding="lg" className="text-center text-sm text-muted">All stock levels look healthy.</Card>}
        </div>
      )}

      {tab === 'suppliers' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {suppliers?.map((s) => (
            <Card key={s.id}>
              <h3 className="font-head text-lg uppercase text-white">{s.name}</h3>
              {s.contact_name && <p className="mt-1 text-sm text-muted">{s.contact_name}</p>}
              {s.email && <p className="text-xs text-dim">{s.email}</p>}
              {s.phone && <p className="text-xs text-dim">{s.phone}</p>}
              <p className="mt-3 text-xs leading-relaxed text-muted">{s.notes}</p>
              <p className="mt-2 text-[11px] text-dim">{items.filter((i) => i.supplier_id === s.id).length} linked items</p>
              {editable && (
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => {
                    setEditingSup(s);
                    setSupForm({ name: s.name, contact_name: s.contact_name ?? '', email: s.email ?? '', phone: s.phone ?? '', notes: s.notes });
                    setSupOpen(true);
                  }}><Pencil size={14} /> Edit</Button>
                  <Button size="sm" variant="ghost" onClick={async () => {
                    if (confirm(`Delete supplier ${s.name}?`)) {
                      await api.deleteSupplier(s.id);
                      reloadSuppliers();
                    }
                  }}><Trash2 size={14} /></Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'log' && (
        <Card padding="lg">
          <div className="space-y-2">
            {(adjustments ?? []).slice(0, 40).map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-edge py-2 text-sm last:border-0">
                <div>
                  <p className="text-smoke">{a.item_name}</p>
                  <p className="text-xs text-dim">{a.reason} · {new Date(a.created_at).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className={a.delta >= 0 ? 'text-emerald-400' : 'text-blood-bright'}>{a.delta >= 0 ? '+' : ''}{a.delta}</p>
                  <p className="text-xs text-dim">now {a.stock_after}</p>
                </div>
              </div>
            ))}
            {(adjustments ?? []).length === 0 && <p className="text-sm text-muted">No stock adjustments yet.</p>}
          </div>
        </Card>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Inventory Item' : 'Add Inventory Item'}>
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Select label="Department" value={form.department} onChange={(e) => {
            const department = e.target.value as Department;
            setForm({ ...form, department, category: CATEGORIES[department][0] });
          }}>
            <option value="tattoo">Tattoo</option>
            <option value="piercing">Piercing</option>
            <option value="retail">Retail / Merch</option>
          </Select>
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES[form.department].map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Select label="Supplier" value={form.supplier_id ?? ''} onChange={(e) => setForm({ ...form, supplier_id: e.target.value || undefined })}>
            <option value="">None</option>
            {suppliers?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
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

      <Modal open={supOpen} onClose={() => setSupOpen(false)} title={editingSup ? 'Edit Supplier' : 'Add Supplier'}>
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
