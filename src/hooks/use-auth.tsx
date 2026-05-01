import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User, Session } from '@supabase/supabase-js';

/* ─── Types ─── */

type SubscriptionPlan = 'free' | 'weekly' | 'monthly' | 'annual';
type SubscriptionStatus = 'active' | 'past_due' | 'canceled' | 'none';

/** Owner emails get permanent full access — no subscription required */
const OWNER_EMAILS = (import.meta.env.VITE_OWNER_EMAILS || '')
  .split(',')
  .map((e: string) => e.trim().toLowerCase())
  .filter(Boolean);

interface SubscriptionInfo {
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  isActive: boolean;        // true if status is 'active' or 'trialing' or owner
  isPaid: boolean;          // true if plan !== 'free' && isActive, or owner
  isOwner: boolean;         // true if email is in OWNER_EMAILS
  currentPeriodEnd: string | null;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  subscription: SubscriptionInfo | null;
  signOut: () => Promise<void>;
  refreshSubscription: () => Promise<void>;
}

const defaultSub: SubscriptionInfo = {
  plan: 'free',
  status: 'none',
  isActive: false,
  isPaid: false,
  isOwner: false,
  currentPeriodEnd: null,
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  subscription: null,
  signOut: async () => {},
  refreshSubscription: async () => {},
});

/* ─── Provider ─── */

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);

  // Fetch subscription status from Supabase
  const fetchSubscription = useCallback(async (userId: string, email?: string) => {
    try {
      // Owner emails get permanent full access regardless of subscription
      const isOwner = OWNER_EMAILS.includes((email ?? '').toLowerCase());
      if (isOwner) {
        setSubscription({
          plan: 'annual',
          status: 'active',
          isActive: true,
          isPaid: true,
          isOwner: true,
          currentPeriodEnd: null,
        });
        return;
      }

      const { data, error } = await supabase
        .from('subscriptions' as any)
        .select('plan, status, current_period_end')
        .eq('user_id', userId)
        .single();

      if (error || !data) {
        setSubscription(defaultSub);
        return;
      }

      const d = data as any;
      const isActive = d.status === 'active';
      setSubscription({
        plan: d.plan ?? 'free',
        status: d.status ?? 'none',
        isActive,
        isPaid: d.plan !== 'free' && isActive,
        isOwner: false,
        currentPeriodEnd: d.current_period_end ?? null,
      });
    } catch {
      setSubscription(defaultSub);
    }
  }, []);

  const refreshSubscription = useCallback(async () => {
    if (user?.id) await fetchSubscription(user.id, user.email ?? undefined);
  }, [user?.id, user?.email, fetchSubscription]);

  // Sign out helper
  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setSubscription(null);
  }, []);

  // ─── Inactivity timeout (30 min) ───
  useEffect(() => {
    if (!user) return; // Only track when logged in

    const INACTIVITY_MS = 30 * 60 * 1000; // 30 minutes
    let timer: ReturnType<typeof setTimeout>;

    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        console.debug('[Auth] Inactivity timeout — signing out');
        await signOut();
      }, INACTIVITY_MS);
    };

    // Events that count as "activity"
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'pointermove'];
    events.forEach(e => window.addEventListener(e, resetTimer, { passive: true }));
    resetTimer(); // Start the timer

    return () => {
      clearTimeout(timer);
      events.forEach(e => window.removeEventListener(e, resetTimer));
    };
  }, [user, signOut]);

  useEffect(() => {
    // Listen for auth state changes
    const { data: { subscription: authSub } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);

        if (event === 'SIGNED_IN' && session?.user) {
          // Fetch subscription on sign in (pass email for owner check)
          await fetchSubscription(session.user.id, session.user.email);
        }

        if (event === 'SIGNED_OUT') {
          setSubscription(null);
        }

        if (event === 'TOKEN_REFRESHED') {
          // Token was refreshed — session is still valid
          console.debug('[Auth] Token refreshed');
        }
      }
    );

    // Check for existing session on mount
    supabase.auth.getSession().then(async ({ data: { session }, error }) => {
      if (error) {
        console.error('[Auth] Session error:', error.message);
        setLoading(false);
        return;
      }

      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);

      if (session?.user) {
        await fetchSubscription(session.user.id, session.user.email);
      }
    });

    return () => authSub.unsubscribe();
  }, [fetchSubscription]);

  return (
    <AuthContext.Provider value={{ user, session, loading, subscription, signOut, refreshSubscription }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
