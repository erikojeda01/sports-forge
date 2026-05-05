import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';

export interface BankrollSettings {
  id: string;
  starting_bankroll: number;
  current_bankroll: number;
  unit_size: number;
  max_units_per_day: number;
  max_units_per_bet: number;
  risk_override: boolean;
}

const DEFAULTS: Omit<BankrollSettings, 'id'> = {
  starting_bankroll: 1000,
  current_bankroll: 1000,
  unit_size: 10,
  max_units_per_day: 5,
  max_units_per_bet: 1,
  risk_override: false,
};

export interface RiskCheck {
  allowed: boolean;
  reason?: string;
  unitsToday: number;
  maxToday: number;
}

export function useBankroll() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<BankrollSettings | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchSettings = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('bankroll_settings')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error('[useBankroll] fetch error', error);
      toast.error('Failed to load bankroll settings');
    }

    if (data) {
      setSettings(data as unknown as BankrollSettings);
    } else {
      setSettings(null);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const initBankroll = async (startingBankroll: number): Promise<boolean> => {
    if (!user) {
      toast.error('You must be signed in to set up bankroll');
      return false;
    }
    const unitSize = Math.round(startingBankroll * 0.01 * 100) / 100;
    try {
      // Try insert first, then update on conflict
      const { data, error } = await supabase.from('bankroll_settings').upsert(
        {
          user_id: user.id,
          starting_bankroll: startingBankroll,
          current_bankroll: startingBankroll,
          unit_size: unitSize,
          max_units_per_day: 5,
          max_units_per_bet: 1,
          risk_override: false,
        } as any,
        { onConflict: 'user_id' }
      ).select();
      if (error) {
        console.error('[useBankroll] init error', error);
        toast.error(`Bankroll setup failed: ${error.message}`);
        return false;
      }
      console.log('[useBankroll] init success', data);
      toast.success(`Bankroll set to $${startingBankroll.toLocaleString()} — 1 unit = $${unitSize.toFixed(2)}`);
      await fetchSettings();
      return true;
    } catch (err: any) {
      console.error('[useBankroll] init exception', err);
      toast.error('Unexpected error setting bankroll');
      return false;
    }
  };

  const updateSettings = async (updates: Partial<Pick<BankrollSettings, 'max_units_per_day' | 'max_units_per_bet' | 'risk_override'>>): Promise<boolean> => {
    if (!user || !settings) return false;
    const { error } = await supabase
      .from('bankroll_settings')
      .update(updates as any)
      .eq('user_id', user.id);
    if (error) {
      toast.error('Failed to update bankroll settings');
      return false;
    }
    await fetchSettings();
    return true;
  };

  const adjustBankroll = async (profitDelta: number): Promise<boolean> => {
    if (!user || !settings) return false;
    const newBankroll = Math.round((settings.current_bankroll + profitDelta) * 100) / 100;
    const newUnit = Math.round(newBankroll * 0.01 * 100) / 100;
    const { error } = await supabase
      .from('bankroll_settings')
      .update({ current_bankroll: newBankroll, unit_size: newUnit } as any)
      .eq('user_id', user.id);
    if (error) {
      toast.error('Failed to update bankroll');
      return false;
    }
    await fetchSettings();
    return true;
  };

  /** Calculate dollar amount for a bet given units */
  const unitsToDollars = (units: number): number => {
    if (!settings) return 0;
    return Math.round(units * settings.unit_size * 100) / 100;
  };

  /** Check if a bet passes risk controls */
  const checkRisk = async (units: number): Promise<RiskCheck> => {
    if (!user || !settings) return { allowed: false, reason: 'No bankroll configured', unitsToday: 0, maxToday: 0 };

    if (settings.risk_override) {
      return { allowed: true, unitsToday: 0, maxToday: settings.max_units_per_day };
    }

    if (units > settings.max_units_per_bet) {
      return { allowed: false, reason: `Exceeds max ${settings.max_units_per_bet}u per bet`, unitsToday: 0, maxToday: settings.max_units_per_day };
    }

    // Check today's total units
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const { data } = await supabase
      .from('user_bets')
      .select('unit_amount')
      .eq('user_id', user.id)
      .gte('created_at', todayStart.toISOString());

    const unitsToday = (data ?? []).reduce((s: number, b: any) => s + (b.unit_amount ?? 0), 0);

    if (unitsToday + units > settings.max_units_per_day) {
      return {
        allowed: false,
        reason: `Would exceed ${settings.max_units_per_day}u daily limit (${unitsToday.toFixed(2)}u used)`,
        unitsToday,
        maxToday: settings.max_units_per_day,
      };
    }

    return { allowed: true, unitsToday, maxToday: settings.max_units_per_day };
  };

  return { settings, loading, initBankroll, updateSettings, adjustBankroll, unitsToDollars, checkRisk, refresh: fetchSettings };
}
