import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { timeAgo } from '../lib/format';
import { useLiveFeed } from '../lib/live';
import type { ActivityItem } from '../lib/types';
import { Card, CardHeader } from './ui/Card';

export function LiveActivityFeed({ limit = 12 }: { limit?: number }) {
  const { activityTick, latestActivity, refreshActivity } = useLiveFeed();
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        if (latestActivity.length) {
          if (!cancelled) {
            setItems(latestActivity.slice(0, limit));
            setLoading(false);
          }
          return;
        }
        const data = await api.activity();
        if (!cancelled) setItems(data.slice(0, limit));
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [limit, activityTick, latestActivity]);

  useEffect(() => {
    void refreshActivity();
  }, [refreshActivity]);

  return (
    <Card padding="lg" className="animate-rise">
      <CardHeader title="Live Activity" subtitle="Real shop events as they happen — all roles" />
      {loading && !items.length ? (
        <p className="text-sm text-dim">Loading activity…</p>
      ) : (
        <ul className="max-h-80 space-y-3 overflow-y-auto">
          {items.map((item) => (
            <li key={item.id} className="flex gap-3 border-b border-edge pb-3 last:border-0 last:pb-0">
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                  item.type === 'message' ? 'bg-sky-400' : item.type === 'presence' ? 'bg-emerald-400' : 'bg-blood'
                }`}
              />
              <div>
                <p className="text-sm leading-snug text-smoke">{item.message}</p>
                <p className="mt-0.5 text-[11px] text-dim">
                  <span className="uppercase tracking-wider text-muted">{item.type}</span>
                  {' · '}
                  {timeAgo(item.occurred_at)}
                </p>
              </div>
            </li>
          ))}
          {!items.length && (
            <li className="text-sm text-dim">No activity yet — messages, status changes, and shop actions show up here live.</li>
          )}
        </ul>
      )}
    </Card>
  );
}
