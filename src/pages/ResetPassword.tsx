import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Loader2, CheckCircle } from 'lucide-react';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for recovery token in URL hash
    const hash = window.location.hash;
    if (!hash.includes('type=recovery')) {
      toast.error('Invalid reset link');
      navigate('/auth');
    }
  }, [navigate]);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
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
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-sm">
        <div className="bg-card border border-border rounded-xl p-6">
          {done ? (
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
                    minLength={6}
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
