import { useAuth } from './use-auth';
import { useNavigate } from 'react-router-dom';
import { useCallback } from 'react';
import { toast } from 'sonner';

/**
 * Hook for checking subscription status and gating premium features.
 *
 * Subscription statuses: active | past_due | canceled | none
 * Access is granted only when status === 'active'.
 *
 * Usage:
 *   const { isActive, requireSubscription } = useSubscription();
 *
 *   // Check inline
 *   if (!isActive) return <UpgradePrompt />;
 *
 *   // Gate an action
 *   const handleClick = () => {
 *     if (!requireSubscription()) return;
 *     // ... premium action
 *   };
 */
export function useSubscription() {
  const { subscription, user } = useAuth();
  const navigate = useNavigate();

  const isActive = subscription?.isActive ?? false;
  const isPaid = subscription?.isPaid ?? false;
  const plan = subscription?.plan ?? 'free';
  const status = subscription?.status ?? 'none';
  const isPastDue = status === 'past_due';

  /**
   * Call before any premium action.
   * Returns true if the user has an active subscription.
   * If not, shows a toast and optionally navigates to pricing.
   */
  const requireSubscription = useCallback((opts?: { redirect?: boolean; silent?: boolean }) => {
    if (isActive) return true;

    if (!opts?.silent) {
      toast.error(
        isPastDue ? 'Payment issue' : 'Subscription required',
        {
          description: isPastDue
            ? 'Please update your payment method to continue.'
            : 'Subscribe to access this feature.',
          action: {
            label: isPastDue ? 'Fix Payment' : 'View Plans',
            onClick: () => navigate('/pricing'),
          },
        }
      );
    }

    if (opts?.redirect) {
      navigate('/pricing');
    }

    return false;
  }, [isActive, isPastDue, navigate]);

  /**
   * Check if user has at least a specific plan tier.
   * Tier order: free < weekly < monthly < annual
   */
  const hasMinPlan = useCallback((minPlan: 'weekly' | 'monthly' | 'annual') => {
    if (!isActive) return false;
    const tiers = ['free', 'weekly', 'monthly', 'annual'];
    return tiers.indexOf(plan) >= tiers.indexOf(minPlan);
  }, [isActive, plan]);

  return {
    isActive,
    isPaid,
    isPastDue,
    plan,
    status,
    requireSubscription,
    hasMinPlan,
    subscription,
  };
}
