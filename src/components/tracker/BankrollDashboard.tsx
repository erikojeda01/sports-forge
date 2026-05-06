import { useState } from 'react';
import { Wallet, Settings2, ShieldAlert, TrendingUp, DollarSign, BarChart3, Pencil, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import type { BankrollSettings } from '@/hooks/use-bankroll';
import type { TrackedBet } from '@/hooks/use-tracked-bets';

interface Props {
  settings: BankrollSettings | null;
  bets: TrackedBet[];
  onInit: (bankroll: number) => Promise<boolean>;
  onUpdate: (updates: Partial<Pick<BankrollSettings, 'max_units_per_day' | 'max_units_per_bet' | 'risk_override'>>) => Promise<boolean>;
  onAdjust?: (delta: number) => Promise<boolean>;
}

export function BankrollDashboard({ settings, bets, onInit, onUpdate, onAdjust }: Props) {
  const [bankrollInput, setBankrollInput] = useState('1000');
  const [showSettings, setShowSettings] = useState(false);
  const [editingBankroll, setEditingBankroll] = useState(false);
  const [newBankroll, setNewBankroll] = useState('');

  if (!settings) {
    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Wallet className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Set Up Bankroll</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-4">
          Enter your starting bankroll. Unit size will be calculated at 1% automatically.
        </p>
        <div className="flex gap-2 items-end max-w-xs">
          <div className="flex-1">
            <label className="text-[10px] text-muted-foreground uppercase tracking-wide block mb-1">Starting Bankroll</label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">$</span>
              <Input
                type="number"
                value={bankrollInput}
                onChange={(e) => setBankrollInput(e.target.value)}
                className="pl-6 h-9 text-sm"
                min={1}
              />
            </div>
          </div>
          <Button
            size="sm"
            onClick={async () => {
              const val = Number(bankrollInput);
              if (val > 0) await onInit(val);
            }}
            className="h-9"
          >
            Set Bankroll
          </Button>
        </div>
        {Number(bankrollInput) > 0 && (
          <p className="text-[10px] text-muted-foreground mt-2">
            1 unit = ${(Number(bankrollInput) * 0.01).toFixed(2)}
          </p>
        )}
      </div>
    );
  }

  const currentBankroll = Number(settings.current_bankroll);
  const startingBankroll = Number(settings.starting_bankroll);
  const unitSize = Number(settings.unit_size);
  const totalProfit = currentBankroll - startingBankroll;
  const roi = startingBankroll > 0 ? (totalProfit / startingBankroll) * 100 : 0;

  const settled = bets.filter((b) => b.result === 'win' || b.result === 'loss' || b.result === 'push');
  const totalUnitsWon = unitSize > 0
    ? settled.reduce((s, b) => s + Number(b.profit ?? 0) / unitSize, 0)
    : 0;

  const cards = [
    { label: 'Current Bankroll', value: `$${currentBankroll.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: Wallet, positive: currentBankroll >= startingBankroll },
    { label: 'Starting Bankroll', value: `$${startingBankroll.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: DollarSign },
    { label: 'Total Profit', value: `${totalProfit >= 0 ? '+' : ''}$${totalProfit.toFixed(2)}`, icon: TrendingUp, positive: totalProfit >= 0 },
    { label: 'ROI', value: `${roi >= 0 ? '+' : ''}${roi.toFixed(1)}%`, icon: BarChart3, positive: roi >= 0 },
    { label: 'Unit Size', value: `$${unitSize.toFixed(2)}`, icon: DollarSign },
    { label: 'Units Won/Lost', value: `${totalUnitsWon >= 0 ? '+' : ''}${totalUnitsWon.toFixed(2)}u`, icon: TrendingUp, positive: totalUnitsWon >= 0 },
  ];

  return (
    <div className="space-y-3">
      {/* Bankroll cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {cards.map(({ label, value, icon: Icon, positive }, idx) => (
          <div key={label} className="bg-card border border-border rounded-lg px-4 py-3">
            <div className="flex items-center gap-2 mb-1">
              <Icon className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</span>
              {idx === 0 && !editingBankroll && (
                <button
                  onClick={() => { setEditingBankroll(true); setNewBankroll(String(settings.current_bankroll)); }}
                  className="ml-auto p-0.5 rounded hover:bg-muted transition-colors"
                  title="Edit bankroll"
                >
                  <Pencil className="h-3 w-3 text-muted-foreground" />
                </button>
              )}
            </div>
            {idx === 0 && editingBankroll ? (
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-muted-foreground">$</span>
                <Input
                  type="number"
                  value={newBankroll}
                  onChange={(e) => setNewBankroll(e.target.value)}
                  className="h-7 text-sm w-24"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const val = Number(newBankroll);
                      if (val > 0 && onAdjust) {
                        onAdjust(val - settings.current_bankroll);
                      }
                      setEditingBankroll(false);
                    }
                    if (e.key === 'Escape') setEditingBankroll(false);
                  }}
                />
                <button
                  onClick={() => {
                    const val = Number(newBankroll);
                    if (val > 0 && onAdjust) {
                      onAdjust(val - settings.current_bankroll);
                    }
                    setEditingBankroll(false);
                  }}
                  className="p-1 rounded bg-primary/10 hover:bg-primary/20 transition-colors"
                >
                  <Check className="h-3.5 w-3.5 text-primary" />
                </button>
              </div>
            ) : (
              <span className={`text-lg font-bold tabular-nums ${positive === true ? 'text-positive' : positive === false ? 'text-negative' : 'text-foreground'}`}>
                {value}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Risk controls */}
      <div className="bg-card border border-border rounded-lg">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="w-full px-4 py-2.5 flex items-center justify-between text-xs hover:bg-muted/20 transition-colors"
        >
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="font-semibold">Risk Controls</span>
            <span className="text-[10px] text-muted-foreground">Max {settings.max_units_per_bet}u/bet · {settings.max_units_per_day}u/day</span>
          </div>
          <Settings2 className="h-3.5 w-3.5 text-muted-foreground" />
        </button>

        {showSettings && (
          <div className="px-4 py-3 border-t border-border/50 space-y-3">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] text-muted-foreground uppercase tracking-wide block mb-1">Max Units / Bet</label>
                <Input
                  type="number"
                  defaultValue={settings.max_units_per_bet}
                  className="h-8 text-xs"
                  step={0.25}
                  min={0.25}
                  onBlur={(e) => {
                    const v = Number(e.target.value);
                    if (v > 0) onUpdate({ max_units_per_bet: v });
                  }}
                />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground uppercase tracking-wide block mb-1">Max Units / Day</label>
                <Input
                  type="number"
                  defaultValue={settings.max_units_per_day}
                  className="h-8 text-xs"
                  step={0.5}
                  min={0.5}
                  onBlur={(e) => {
                    const v = Number(e.target.value);
                    if (v > 0) onUpdate({ max_units_per_day: v });
                  }}
                />
              </div>
              <div className="flex items-end gap-2 pb-0.5">
                <Switch
                  checked={settings.risk_override}
                  onCheckedChange={(checked) => onUpdate({ risk_override: checked })}
                />
                <label className="text-xs text-muted-foreground">Override limits</label>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
