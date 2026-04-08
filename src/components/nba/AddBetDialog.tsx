import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle } from 'lucide-react';
import { formatStake } from '@/lib/rules-engine';
import type { NewBetInput } from '@/hooks/use-tracked-bets';

interface AddBetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefill: NewBetInput | null;
  onConfirm: (bet: NewBetInput) => Promise<void>;
}

function formatPct(val: number | undefined) {
  if (val == null) return '—';
  return `${val.toFixed(1)}%`;
}

function tierColor(tier: string) {
  const t = tier.toUpperCase();
  if (t === 'A PLAY' || t === 'B PLAY') return 'text-positive';
  if (t === 'C PLAY') return 'text-amber-400';
  return 'text-negative';
}

export function AddBetDialog({ open, onOpenChange, prefill, onConfirm }: AddBetDialogProps) {
  const [saving, setSaving] = useState(false);
  const [sportsbook, setSportsbook] = useState('');

  const handleConfirm = async () => {
    if (!prefill) return;
    setSaving(true);
    await onConfirm({ ...prefill, sportsbook: sportsbook || undefined });
    setSaving(false);
    setSportsbook('');
    onOpenChange(false);
  };

  if (!prefill) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-positive" />
            Confirm Bet
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="bg-muted/50 rounded-md p-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Game</span>
              <span className="font-medium">{prefill.game}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Side</span>
              <span className="font-semibold">{prefill.team} ({prefill.side})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Odds</span>
              <span className="font-semibold tabular-nums">
                {prefill.odds > 0 ? `+${prefill.odds}` : prefill.odds}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Implied</span>
              <span className="tabular-nums">{formatPct(prefill.implied_pct)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Model</span>
              <span className="tabular-nums font-medium">{formatPct(prefill.model_pct)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Edge</span>
              <span className="tabular-nums font-semibold text-positive">{formatPct(prefill.edge_pct)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tier</span>
              <span className={`font-bold uppercase tracking-wide ${tierColor(prefill.tier)}`}>{prefill.tier}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Rec. Stake</span>
              <span className="font-bold tabular-nums text-foreground">{formatStake(prefill.rec_stake ?? 0)}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Sportsbook (optional)</Label>
            <Input
              placeholder="e.g. FanDuel, DraftKings"
              value={sportsbook}
              onChange={(e) => setSportsbook(e.target.value)}
              className="h-8 text-xs bg-muted/30 border-border"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="text-xs">
            Cancel
          </Button>
          <Button size="sm" onClick={handleConfirm} disabled={saving} className="text-xs">
            {saving ? 'Saving…' : 'Confirm & Track'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
