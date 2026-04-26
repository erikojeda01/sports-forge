import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

export default function Welcome() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshSubscription, subscription } = useAuth();
  const [verified, setVerified] = useState(false);

  const sessionId = searchParams.get('session_id');

  // Refresh subscription status after successful checkout
  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 10;

    const pollSubscription = async () => {
      await refreshSubscription();
      attempts++;

      // Check if subscription is now active
      if (subscription?.isActive || subscription?.status === 'active') {
        setVerified(true);
        return;
      }

      // Webhook might not have fired yet — retry with backoff
      if (attempts < maxAttempts) {
        setTimeout(pollSubscription, 2000);
      } else {
        // After max attempts, show success anyway (webhook will catch up)
        setVerified(true);
      }
    };

    if (sessionId) {
      pollSubscription();
    } else {
      setVerified(true);
    }
  }, [sessionId, refreshSubscription, subscription?.isActive, subscription?.status]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-8">
        {/* Success icon */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="h-20 w-20 rounded-full bg-emerald-500/10 flex items-center justify-center">
              {verified ? (
                <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              ) : (
                <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
              )}
            </div>
            <Sparkles className="absolute -top-1 -right-1 h-6 w-6 text-primary animate-pulse" />
          </div>
        </div>

        {/* Heading */}
        <div>
          <h1 className="text-3xl font-black tracking-tight mb-3">
            Welcome to Silent Edge
          </h1>
          <p className="text-muted-foreground">
            {verified
              ? "Your subscription is active. You now have full access to the platform."
              : "Setting up your account..."
            }
          </p>
        </div>

        {/* What's next */}
        {verified && (
          <div className="space-y-3 text-left bg-card/50 border border-border/60 rounded-xl p-5">
            <p className="text-sm font-semibold">Here's what you can do now:</p>
            <div className="space-y-2">
              {[
                'Explore the Edge Scanner for today\'s top plays',
                'Set up your bankroll and unit sizing',
                'Browse live odds across all sportsbooks',
                'Check BvP matchup intelligence for MLB',
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <button
          onClick={() => navigate('/dashboard')}
          disabled={!verified}
          className="w-full py-3.5 text-sm font-bold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {verified ? (
            <>
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying payment...
            </>
          )}
        </button>

        {/* Disclaimer */}
        <p className="text-[10px] text-muted-foreground/40">
          Silent Edge is an information service. We do not accept bets.
          Please gamble responsibly.{' '}
          <a href="tel:1-800-426-2537" className="hover:text-primary/50 transition-colors">1-800-GAMBLER</a>
        </p>
      </div>
    </div>
  );
}
