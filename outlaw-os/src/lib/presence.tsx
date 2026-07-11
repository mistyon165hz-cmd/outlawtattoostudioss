import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { api } from './api';
import { useAuth } from './auth';
import { usingDemoData } from './supabase';
import type { PresenceStatus, UserPresence } from './types';

interface PresenceContextValue {
  presence: UserPresence | null;
  setStatus: (status: PresenceStatus, message?: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const PresenceContext = createContext<PresenceContextValue | null>(null);

const DEMO_KEY = 'outlaw-os-demo-presence';

function loadDemoPresence(): UserPresence {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (raw) return JSON.parse(raw) as UserPresence;
  } catch {
    /* ignore */
  }
  return {
    user_id: 'demo-founder',
    status: 'online',
    status_message: '',
    last_seen_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function saveDemoPresence(p: UserPresence) {
  localStorage.setItem(DEMO_KEY, JSON.stringify(p));
}

export function PresenceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [presence, setPresence] = useState<UserPresence | null>(null);
  const statusRef = useRef<PresenceStatus>('online');

  const refresh = useCallback(async () => {
    if (!user) {
      setPresence(null);
      return;
    }
    try {
      const row = await api.heartbeat();
      statusRef.current = row.status;
      setPresence(row);
    } catch {
      if (usingDemoData()) {
        const demo = loadDemoPresence();
        demo.last_seen_at = new Date().toISOString();
        saveDemoPresence(demo);
        statusRef.current = demo.status;
        setPresence(demo);
      }
    }
  }, [user]);

  const setStatus = useCallback(async (status: PresenceStatus, message?: string) => {
    const row = await api.setPresenceStatus(status, message);
    statusRef.current = row.status;
    setPresence(row);
    if (usingDemoData()) saveDemoPresence(row);
  }, []);

  useEffect(() => {
    if (!user) {
      setPresence(null);
      return;
    }

    let cancelled = false;
    const tick = async () => {
      if (document.visibilityState === 'hidden') return;
      if (statusRef.current === 'offline') return;
      try {
        const row = await api.heartbeat();
        if (!cancelled) {
          statusRef.current = row.status;
          setPresence(row);
        }
      } catch {
        if (!cancelled && usingDemoData()) {
          const demo = loadDemoPresence();
          if (demo.status !== 'offline') {
            demo.last_seen_at = new Date().toISOString();
            saveDemoPresence(demo);
            statusRef.current = demo.status;
            setPresence({ ...demo });
          }
        }
      }
    };

    tick();
    const id = window.setInterval(tick, 20000);
    const onVis = () => {
      if (document.visibilityState === 'visible') void tick();
    };
    document.addEventListener('visibilitychange', onVis);
    const onUnload = () => {
      if (statusRef.current !== 'offline') {
        void api.setPresenceStatus('away').catch(() => undefined);
      }
    };
    window.addEventListener('pagehide', onUnload);

    return () => {
      cancelled = true;
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onUnload);
    };
  }, [user?.id]);

  return (
    <PresenceContext.Provider value={{ presence, setStatus, refresh }}>
      {children}
    </PresenceContext.Provider>
  );
}

export function usePresence(): PresenceContextValue {
  const ctx = useContext(PresenceContext);
  if (!ctx) throw new Error('usePresence must be used within PresenceProvider');
  return ctx;
}
