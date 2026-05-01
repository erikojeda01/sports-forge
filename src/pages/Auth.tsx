import { useState } from 'react';
import { supabase, setRememberMe } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';

export default function Auth() {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMeState] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // Save remember-me preference before signing in
    setRememberMe(rememberMe);
    // If remember me changed, reload to reinitialize supabase client with correct storage
    if (rememberMe && !localStorage.getItem('se-remember-me')) {
      setRememberMe(true);
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error('Login failed', { description: error.message });
    } else {
      toast.success('Signed in successfully');
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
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
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    setLoading(false);
    if (error) {
      toast.error('Signup failed', { description: error.message });
    } else {
      toast.success('Check your email', { description: 'A confirmation link has been sent to your inbox.' });
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error('Reset failed', { description: error.message });
    } else {
      toast.success('Reset email sent', { description: 'Check your inbox for a password reset link.' });
    }
  };

  const onSubmit = mode === 'login' ? handleLogin : mode === 'signup' ? handleSignup : handleForgot;

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-0">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center">
              <span className="text-sm font-bold text-primary">S</span>
            </div>
            <span className="text-lg font-semibold tracking-tight">Silent Edge</span>
          </div>
          <p className="text-xs text-muted-foreground">Discipline. Data. Edge.</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-sm font-semibold mb-1">
            {mode === 'login' && 'Sign in to your account'}
            {mode === 'signup' && 'Create your account'}
            {mode === 'forgot' && 'Reset your password'}
          </h2>
          <p className="text-[11px] text-muted-foreground mb-5">
            {mode === 'login' && 'Access your bets, analytics, and discipline tracking.'}
            {mode === 'signup' && 'Start tracking your edge with precision.'}
            {mode === 'forgot' && 'Enter your email to receive a reset link.'}
          </p>

          <form onSubmit={onSubmit} className="space-y-3.5">
            <div>
              <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full bg-muted/30 border border-border rounded-md px-3 py-2 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Password</label>
                <div className="relative mt-1">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    minLength={8}
                    className="w-full bg-muted/30 border border-border rounded-md px-3 py-2 pr-10 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMeState(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-border bg-muted/30 text-primary focus:ring-primary accent-primary cursor-pointer"
                  />
                  <span className="text-[10px] text-muted-foreground">Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-[10px] text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {mode === 'login' && 'Sign In'}
                  {mode === 'signup' && 'Create Account'}
                  {mode === 'forgot' && 'Send Reset Link'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-border text-center">
            {mode === 'login' && (
              <p className="text-[11px] text-muted-foreground">
                No account?{' '}
                <button onClick={() => setMode('signup')} className="text-primary font-medium hover:underline">
                  Sign up
                </button>
              </p>
            )}
            {mode === 'signup' && (
              <p className="text-[11px] text-muted-foreground">
                Already have an account?{' '}
                <button onClick={() => setMode('login')} className="text-primary font-medium hover:underline">
                  Sign in
                </button>
              </p>
            )}
            {mode === 'forgot' && (
              <p className="text-[11px] text-muted-foreground">
                <button onClick={() => setMode('login')} className="text-primary font-medium hover:underline">
                  Back to sign in
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
