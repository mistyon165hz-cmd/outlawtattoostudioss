import { Plus, Trash2 } from 'lucide-react';
import { Button } from './Button';
import { Card, CardHeader } from './Card';
import { ReorderButtons, moveItem } from './ReorderButtons';

type Props = {
  title: string;
  subtitle?: string;
  labels: Record<string, string>;
  order: string[];
  allIds: string[];
  disabled?: boolean;
  onChange: (next: string[]) => void;
};

export function SectionOrderEditor({ title, subtitle, labels, order, allIds, disabled, onChange }: Props) {
  const hidden = allIds.filter((id) => !order.includes(id));

  return (
    <Card padding="lg">
      <CardHeader
        title={title}
        subtitle={subtitle || 'Add, remove, or reorder whole page sections. Save the tab to publish.'}
      />
      <div className="space-y-2">
        {order.length === 0 && (
          <p className="rounded-lg border border-dashed border-edge px-3 py-4 text-sm text-muted">
            No sections on this page. Add sections below, then save.
          </p>
        )}
        {order.map((id, idx) => (
          <div key={id} className="flex items-center gap-2 rounded-lg border border-edge px-3 py-2">
            <ReorderButtons
              index={idx}
              total={order.length}
              disabled={disabled}
              onMove={(from, to) => onChange(moveItem(order, from, to))}
            />
            <span className="flex-1 text-sm text-smoke">{labels[id] || id}</span>
            <Button
              size="sm"
              variant="ghost"
              disabled={disabled}
              onClick={() => onChange(order.filter((s) => s !== id))}
            >
              <Trash2 size={14} /> Remove Section
            </Button>
          </div>
        ))}
      </div>
      {hidden.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-xs uppercase tracking-wide text-dim">Available to add</p>
          {hidden.map((id) => (
            <div key={id} className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-edge px-3 py-2">
              <span className="text-sm text-muted">{labels[id] || id}</span>
              <Button
                size="sm"
                variant="secondary"
                disabled={disabled}
                onClick={() => onChange([...order, id])}
              >
                <Plus size={14} /> Add Section
              </Button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
