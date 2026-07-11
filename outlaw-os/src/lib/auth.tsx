import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase, isDemoMode } from './supabase';

interface AuthState {
  loading: boolean;
  user: { id: string; email: string; name: string } | null;
  isFounder: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signInDemo: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

const DEMO_KEY = 'outlaw-os-demo-session';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthState['user']>(null);
  const [isFounder, setIsFounder] = useState(false);

  useEffect(() => {
    if (isDemoMode) {
      if (localStorage.getItem(DEMO_KEY)) {
        setUser({ id: 'demo-founder', email: 'founder@outlawtattoo.com', name: 'Founder' });
        setIsFounder(true);
      }
      setLoading(false);
      return;
    }

    const loadProfile = async (id: string, email: string) => {
      const { data } = await supabase!.from('profiles').select('full_name, role').eq('id', id).single();
      setUser({ id, email, name: data?.full_name || email });
      setIsFounder(data?.role === 'founder');
    };

    supabase!.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) await loadProfile(session.user.id, session.user.email ?? '');
      setLoading(false);
    });

    const { data: sub } = supabase!.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        await loadProfile(session.user.id, session.user.email ?? '');
      } else {
        setUser(null);
        setIsFounder(false);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string): Promise<string | null> => {
    if (isDemoMode) return 'Supabase is not configured. Use demo mode or add credentials to .env.';
    const { error } = await supabase!.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  };

  const signInDemo = () => {
    localStorage.setItem(DEMO_KEY, '1');
    setUser({ id: 'demo-founder', email: 'founder@outlawtattoo.com', name: 'Founder' });
    setIsFounder(true);
  };

  const signOut = async () => {
    if (isDemoMode) {
      localStorage.removeItem(DEMO_KEY);
    } else {
      await supabase!.auth.signOut();
    }
    setUser(null);
    setIsFounder(false);
  };

  return (
    <AuthContext.Provider value={{ loading, user, isFounder, signIn, signInDemo, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
