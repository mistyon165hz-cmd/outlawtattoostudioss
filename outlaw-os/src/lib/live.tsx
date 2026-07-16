/**
 * Live messaging, activity, and notification updates for every signed-in portal role.
 * Uses Supabase Realtime when available, with polling fallback.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { api } from './api';
import { useAuth } from './auth';
import { supabase, usingDemoData } from './supabase';
import type { ActivityItem, Message, ShopNotification } from './types';

interface LiveContextValue {
  /** Bumps whenever messages change (realtime or poll). */
  messagesTick: number;
  /** Bumps whenever shop activity changes. */
  activityTick: number;
  /** Bumps whenever presence/directory should refresh. */
  presenceTick: number;
  /** Bumps whenever notifications change. */
  notificationsTick: number;
  unreadMessages: number;
  latestActivity: ActivityItem[];
  refreshMessages: () => Promise<void>;
  refreshActivity: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

const LiveContext = createContext<LiveContextValue | null>(null);

export function LiveFeedProvider({ children }: { children: ReactNode }) {
  const { user, hasPortalAccess, canView } = useAuth();
  const [messagesTick, setMessagesTick] = useState(0);
  const [activityTick, setActivityTick] = useState(0);
  const [presenceTick, setPresenceTick] = useState(0);
  const [notificationsTick, setNotificationsTick] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [latestActivity, setLatestActivity] = useState<ActivityItem[]>([]);
  const canMessages = canView('messages') || canView('customers');
  const canDashboard = canView('dashboard');
  const mounted = useRef(true);

  const refreshMessages = useCallback(async () => {
    if (!canMessages) {
      setUnreadMessages(0);
      return;
    }
    try {
      const rows = await api.messages();
      if (!mounted.current) return;
      setUnreadMessages(rows.filter((m) => m.direction === 'inbound' && !m.is_read).length);
      setMessagesTick((n) => n + 1);
    } catch {
      /* ignore */
    }
  }, [canMessages]);

  const refreshActivity = useCallback(async () => {
    if (!canDashboard && !hasPortalAccess) return;
    try {
      const rows = await api.activity();
      if (!mounted.current) return;
      setLatestActivity(rows.slice(0, 20));
      setActivityTick((n) => n + 1);
    } catch {
      /* ignore */
    }
  }, [canDashboard, hasPortalAccess]);

  const refreshNotifications = useCallback(async () => {
    if (!hasPortalAccess) return;
    try {
      await api.notifications();
      if (!mounted.current) return;
      setNotificationsTick((n) => n + 1);
    } catch {
      /* ignore */
    }
  }, [hasPortalAccess]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Initial + polling fallback (works even if Realtime is off)
  useEffect(() => {
    if (!user || !hasPortalAccess) {
      setUnreadMessages(0);
      setLatestActivity([]);
      return;
    }

    void refreshMessages();
    void refreshActivity();
    void refreshNotifications();

    const id = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      void refreshMessages();
      void refreshActivity();
      void refreshNotifications();
      setPresenceTick((n) => n + 1);
    }, 12000);

    return () => window.clearInterval(id);
  }, [user?.id, hasPortalAccess, refreshMessages, refreshActivity, refreshNotifications]);

  // Supabase Realtime subscriptions
  useEffect(() => {
    if (!user || !hasPortalAccess || !supabase || usingDemoData()) return;

    const channel = supabase
      .channel(`outlaw-live-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        () => {
          void refreshMessages();
          void refreshNotifications();
          setPresenceTick((n) => n + 1);
        },
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'shop_activity' },
        (payload) => {
          const row = payload.new as ActivityItem;
          if (row?.id) {
            setLatestActivity((prev) => [row, ...prev.filter((p) => p.id !== row.id)].slice(0, 20));
          }
          setActivityTick((n) => n + 1);
          if (row?.type === 'presence') setPresenceTick((n) => n + 1);
          void refreshNotifications();
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'shop_notifications' },
        () => {
          void refreshNotifications();
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_presence' },
        () => {
          setPresenceTick((n) => n + 1);
        },
      )
      .subscribe();

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, [user?.id, hasPortalAccess, refreshMessages, refreshNotifications]);

  const value = useMemo(
    () => ({
      messagesTick,
      activityTick,
      presenceTick,
      notificationsTick,
      unreadMessages,
      latestActivity,
      refreshMessages,
      refreshActivity,
      refreshNotifications,
    }),
    [
      messagesTick,
      activityTick,
      presenceTick,
      notificationsTick,
      unreadMessages,
      latestActivity,
      refreshMessages,
      refreshActivity,
      refreshNotifications,
    ],
  );

  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}

export function useLiveFeed(): LiveContextValue {
  const ctx = useContext(LiveContext);
  if (!ctx) throw new Error('useLiveFeed must be used within LiveFeedProvider');
  return ctx;
}

/** Optional hook when provider may be absent (e.g. login page). */
export function useLiveFeedOptional(): LiveContextValue | null {
  return useContext(LiveContext);
}

export type { Message, ShopNotification };
