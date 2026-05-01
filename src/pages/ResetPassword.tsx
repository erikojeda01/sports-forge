import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Loader2, CheckCircle } from 'lucide-react';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Supabase's detectSessionInUrl processes the recovery token from the hash
    // and establishes a session automatically. We need to:
    // 1. Check if there's a recovery token in the hash (hasn't been processed yet)
    // 2. Or check if a session was just established from a recovery flow
    // 3. Or listen for the PASSWORD_RECOVERY auth event

    const hash = window.location.hash;
    const params = new URLSearchParams(hash.replace('#', ''));

    // Case 1: Hash still contains the recovery token (detectSessionInUrl hasn't run yet)
    if (hash.includes('type=recovery') || params.get('type') === 'recovery') {
      setReady(true);
      return;
    }

    // Case 2: Listen for Supabase auth events — PASSWORD_RECOVERY fires when
    // detectSessionInUrl processes the recovery token
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setReady(true);
      }
    });

    // Case 3: Check if there's already an active session (recovery token was already processed)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        // User has a valid session — allow password reset
        setReady(true);
      } else {
        // No session and no recovery token — give it a moment for detectSessionInUrl
        setTimeout(async () => {
          const { data: { session: retrySession } } = await supabase.auth.getSession();
          if (retrySession) {
            setReady(true);
          } else {
            toast.error('Reset link expired or invalid. Please request a new one.');
            navigate('/auth');
          }
        }, 2000);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (!/[A-Z]/.test(password)) {
      toast.error('Password must include an uppercase letter');
      return;
    }
    if (!/[0-9]/.test(password)) {
      toast.error('Password must include a number');
      return;
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
      toast.error('Password must include a special character');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      toast.error('Reset failed', { description: error.message });
    } else {
      setDone(true);
      toast.success('Password updated');
      setTimeout(() => navigate('/'), 2000);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-0">
      <div className="w-full max-w-sm">
        <div className="bg-card border border-border rounded-xl p-5 sm:p-6">
          {!ready && !done ? (
            <div className="text-center py-6">
              <Loader2 className="h-6 w-6 animate-spin mx-auto mb-3 text-muted-foreground" />
              <p className="text-[11px] text-muted-foreground">Verifying reset link…</p>
            </div>
          ) : done ? (
            <div className="text-center py-4">
              <CheckCircle className="h-8 w-8 text-positive mx-auto mb-3" />
              <h2 className="text-sm font-semibold">Password Updated</h2>
              <p className="text-[11px] text-muted-foreground mt-1">Redirecting to dashboard…</p>
            </div>
          ) : (
            <>
              <h2 className="text-sm font-semibold mb-1">Set new password</h2>
              <p className="text-[11px] text-muted-foreground mb-5">Choose a new password for your account.</p>
              <form onSubmit={handleReset} className="space-y-3.5">
                <div>
                  <label className="text-[10px] text-muted-foreground uppercase tracking-wider">New Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    minLength={8}
                    className="mt-1 w-full bg-muted/30 border border-border rounded-md px-3 py-2 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 text-sm font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : 'Update Password'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
