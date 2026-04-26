import { useState, useCallback } from 'react';
import { useAuth } from './use-auth';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { STRIPE_PRICES, type PlanKey } from '@/config/stripe';

export function useCheckout() {
  const { user, session } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<PlanKey | null>(null);

  const checkout = useCallback(async (planKey: PlanKey) => {
    if (!user || !session) {
      toast.info('Sign in to subscribe', {
        description: 'Create an account or log in first.',
      });
      navigate('/auth', { state: { redirectTo: 'checkout', planKey } });
      return;
    }

    const priceConfig = STRIPE_PRICES[planKey];
    if (!priceConfig) {
      toast.error('Invalid plan selected');
      return;
    }

    setLoading(true);
    setLoadingPlan(planKey);

    try {
      // Use the current session token directly
      const token = session.access_token;

      const response = await fetch(
        'https://jgbinlqstvlzjcdqkmvm.supabase.co/functions/v1/create-checkout',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpnYmlubHFzdHZsempjZHFrbXZtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQxOTA1NTIsImV4cCI6MjA4OTc2NjU1Mn0.rdnTBBYMr78Zk0pRh8nI-MrBGSzny758DPxRV3j4pyU',
          },
          body: JSON.stringify({ priceId: priceConfig.priceId }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || `Server error (${response.status})`);
      }

      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (err: any) {
      console.error('Checkout error:', err);
      toast.error('Checkout failed', {
        description: err.message || 'Something went wrong. Please try again.',
      });
    } finally {
      setLoading(false);
      setLoadingPlan(null);
    }
  }, [user, session, navigate]);

  const openPortal = useCallback(async () => {
    if (!user || !session) {
      toast.error('Please sign in first');
      return;
    }

    setLoading(true);

    try {
      const token = session.access_token;

      const response = await fetch(
        'https://jgbinlqstvlzjcdqkmvm.supabase.co/functions/v1/create-portal',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpnYmlubHFzdHZsempjZHFrbXZtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQxOTA1NTIsImV4cCI6MjA4OTc2NjU1Mn0.rdnTBBYMr78Zk0pRh8nI-MrBGSzny758DPxRV3j4pyU',
          },
          body: JSON.stringify({}),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || `Server error (${response.status})`);
      }

      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No portal URL returned');
      }
    } catch (err: any) {
      toast.error('Could not open billing portal', {
        description: err.message || 'Please try again.',
      });
    } finally {
      setLoading(false);
    }
  }, [user, session]);

  return { checkout, openPortal, loading, loadingPlan };
}
