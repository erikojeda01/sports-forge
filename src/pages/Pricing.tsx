import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Loader2, ArrowLeft, Zap, Shield, BarChart3, Eye, Target, TrendingUp } from 'lucide-react';
import { useCheckout } from '@/hooks/use-checkout';
import type { PlanKey } from '@/config/stripe';

/* --- Plan data --- */

const plans = [
  {
    id: 'weekly' as PlanKey,
    name: 'Weekly',
    price: 14.99,
    period: '/week',
    description: 'Try it commitment-free',
    badge: null,
    features: [
      'All sports dashboards & live odds',
      'Edge detection alerts (Tier A & B)',
      'Bet tracker with auto-grading',
      'Bankroll management tools',
      'Standard odds refresh rate',
    ],
  },
  {
    id: 'monthly' as PlanKey,
    name: 'Monthly',
    price: 49.99,
    period: '/month',
    description: 'Full access — everything unlocked',
    badge: null,
    features: [
      'All sports dashboards & live odds',
      'Full Edge Scanner + Silent Lock alerts',
      'BvP matchup intelligence & lineup data',
      'Portfolio tracking & advanced analytics',
      'Line shopping across all sportsbooks',
      'Session mode with discipline monitoring',
      'Faster odds refresh rate',
    ],
  },
  {
    id: 'annual' as PlanKey,
    name: 'Annual',
    price: 349.99,
    period: '/year',
    description: '$29.17/mo — save 55%',
    badge: 'Best Value — Save 55%',
    features: [
      'Everything in Monthly — all features',
      'Priority access to new tools & sports',
      'Simulation Lab (coming soon)',
      'Film Room (coming soon)',
      'Locked-in rate — no price increases',
    ],
  },
];

const highlights = [
  { icon: Zap, text: '7-layer edge detection engine' },
  { icon: Target, text: 'BvP matchup intelligence' },
  { icon: BarChart3, text: 'Real-time odds from every book' },
  { icon: Shield, text: 'Bankroll & discipline tools' },
  { icon: Eye, text: 'Line shopping — one screen' },
  { icon: TrendingUp, text: 'ROI & CLV analytics' },
];

export default function Pricing() {
  const navigate = useNavigate();
  const { checkout, loading: checkoutLoading, loadingPlan } = useCheckout();
  const [ageConfirmed, setAgeConfirmed] = useState(false);

  const handleSubscribe = (planKey: PlanKey) => {
    if (!ageConfirmed) {
      const el = document.getElementById('age-checkbox');
      el?.classList.add('animate-pulse', 'ring-2', 'ring-red-500');
      setTimeout(() => el?.classList.remove('animate-pulse', 'ring-2', 'ring-red-500'), 2000);
      return;
    }
    checkout(planKey);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 pt-6 sm:pt-8 pb-3 sm:pb-4">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </button>
      </div>

      {/* Title */}
      <div className="text-center px-3 sm:px-4 md:px-6 pb-6 sm:pb-10">
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-tight mb-2 sm:mb-3">
          Choose Your Plan
        </h1>
        <p className="text-[12px] sm:text-sm text-muted-foreground max-w-lg mx-auto px-2">
          Every plan includes full access to the Silent Edge platform.
          Pick the billing cycle that works for you.
        </p>
      </div>

      {/* Plan cards - 1 col on mobile, stack properly */}
      <div className="max-w-5xl mx-auto px-3 sm:px-4 md:px-6 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12">
        {plans.map((plan) => {
          const isBestValue = !!plan.badge;
          return (
            <div
              key={plan.id}
              className={`relative rounded-2xl border-2 p-4 sm:p-5 md:p-7 transition-all duration-300 ${
                isBestValue
                  ? 'border-emerald-500/50 bg-emerald-500/[0.03] shadow-2xl shadow-emerald-500/10 md:scale-[1.03] z-10'
                  : 'border-border/60 bg-card/80 shadow-lg hover:border-muted-foreground/30'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 sm:-top-3.5 left-1/2 -translate-x-1/2 z-20 px-3 sm:px-5 py-1 sm:py-1.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider shadow-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white whitespace-nowrap">
                  {plan.badge}
                </div>
              )}

              <div className="relative z-10">
                <div className="text-center mb-4 sm:mb-6">
                  <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4">
                    {plan.name}
                  </h3>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-2xl sm:text-4xl md:text-5xl font-black tabular-nums">${plan.price.toFixed(2)}</span>
                    <span className="text-xs sm:text-sm text-muted-foreground">{plan.period}</span>
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-2">{plan.description}</p>
                </div>

                <div className="space-y-2 sm:space-y-2.5 mb-5 sm:mb-7">
                  {plan.features.map((f, i) => (
                    <div key={i} className="flex items-start gap-2 sm:gap-2.5">
                      <div className={`h-4 w-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        isBestValue ? 'bg-emerald-500/15' : 'bg-muted'
                      }`}>
                        <Check className={`h-2.5 w-2.5 ${
                          isBestValue ? 'text-emerald-500' : 'text-muted-foreground'
                        }`} />
                      </div>
                      <span className="text-[11px] sm:text-[12px] text-muted-foreground leading-relaxed">{f}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={checkoutLoading}
                  className={`w-full py-2.5 sm:py-3 md:py-3.5 text-xs sm:text-sm font-bold rounded-xl transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed ${
                    isBestValue
                      ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:shadow-lg hover:shadow-emerald-500/25 hover:scale-[1.01]'
                      : 'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:scale-[1.01]'
                  }`}
                >
                  {loadingPlan === plan.id ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="h-3 w-3 sm:h-4 sm:w-4 animate-spin" /> Processing...
                    </span>
                  ) : (
                    'Subscribe'
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legal requirements */}
      <div className="max-w-2xl mx-auto px-3 sm:px-4 md:px-6 mb-8 sm:mb-12">
        <label
          id="age-checkbox"
          className="flex items-start gap-3 p-3 sm:p-4 rounded-xl border border-border/60 bg-card/50 cursor-pointer transition-all"
        >
          <input
            type="checkbox"
            checked={ageConfirmed}
            onChange={(e) => setAgeConfirmed(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-border accent-primary shrink-0"
          />
          <span className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            I am 18 or older and agree to the{' '}
            <a href="/terms" className="text-primary hover:underline">Terms of Service</a> and{' '}
            <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a>.
          </span>
        </label>

        <p className="text-center text-[10px] sm:text-[11px] text-muted-foreground/60 mt-3 sm:mt-4">
          Subscriptions auto-renew until canceled. Cancel anytime from your account settings.
        </p>
      </div>

      {/* Feature highlights */}
      <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 mb-12 sm:mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {highlights.map((h, i) => (
            <div key={i} className="flex items-center gap-2 sm:gap-2.5 text-xs sm:text-sm text-muted-foreground">
              <h.icon className="h-4 w-4 text-primary shrink-0" />
              <span>{h.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Gambling disclaimer footer */}
      <footer className="border-t border-border/30 py-6 sm:py-8 px-3 sm:px-4 md:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-2">
          <p className="text-[10px] sm:text-[11px] text-muted-foreground/50">
            Silent Edge is an information service. We do not accept bets.
            Please gamble responsibly.{' '}
            <a href="tel:1-800-426-2537" className="text-primary/60 hover:text-primary hover:underline">
              1-800-GAMBLER
            </a>
          </p>
          <p className="text-[9px] sm:text-[10px] text-muted-foreground/40">
            &copy; {new Date().getFullYear()} Silent Edge. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
