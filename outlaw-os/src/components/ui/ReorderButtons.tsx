import { ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from './Button';

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function ReorderButtons({
  index,
  total,
  onMove,
  disabled,
}: {
  index: number;
  total: number;
  onMove: (from: number, to: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex shrink-0 gap-1">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={disabled || index === 0}
        onClick={() => onMove(index, index - 1)}
        title="Move up"
      >
        <ChevronUp size={14} />
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={disabled || index >= total - 1}
        onClick={() => onMove(index, index + 1)}
        title="Move down"
      >
        <ChevronDown size={14} />
      </Button>
    </div>
  );
}
