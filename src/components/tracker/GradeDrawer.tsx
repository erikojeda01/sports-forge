import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, XCircle, Minus } from 'lucide-react';
import type { TrackedBet } from '@/hooks/use-tracked-bets';
import { tierLabel, formatStake, clvQualityLabel } from '@/lib/rules-engine';

interface Props {
  bet: TrackedBet | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGrade: (id: number, updates: {
    result?: string;
    closing_line?: number;
    followed_system?: boolean;
    notes?: string;
  }) => Promise<void>;
}

function formatOdds(val: number | null | undefined) {
  if (val == null) return '—';
  return val > 0 ? `+${val}` : `${val}`;
}

function formatPct(val: number | string | null | undefined) {
  if (val == null) return '—';
  return `${Number(val).toFixed(1)}%`;
}

export function GradeDrawer({ bet, open, onOpenChange, onGrade }: Props) {
  const [result, setResult] = useState<string>(bet?.result || 'open');
  const [closingOdds, setClosingOdds] = useState<string>(bet?.closing_line?.toString() || '');
  const [followedSystem, setFollowedSystem] = useState<boolean>(bet?.followed_system ?? true);
  const [notes, setNotes] = useState<string>(bet?.notes || '');
  const [saving, setSaving] = useState(false);

  const handleOpen = (isOpen: boolean) => {
    if (isOpen && bet) {
      setResult(bet.result || 'open');
      setClosingOdds(bet.closing_line?.toString() || '');
      setFollowedSystem(bet.followed_system ?? true);
      setNotes(bet.notes || '');
    }
    onOpenChange(isOpen);
  };

  const handleSave = async () => {
    if (!bet?.id) return;
    setSaving(true);
    const updates: Record<string, unknown> = {
      result,
      followed_system: followedSystem,
      notes: notes || null,
    };
    const cl = Number(closingOdds);
    if (closingOdds && Number.isFinite(cl)) {
      updates.closing_line = cl;
    }
    await onGrade(bet.id, updates as any);
    setSaving(false);
    onOpenChange(false);
  };

  if (!bet) return null;

  const t = tierLabel(bet.tier);
  const clvQ = clvQualityLabel(bet.clv_quality);

  return (
    <Sheet open={open} onOpenChange={handleOpen}>
      <SheetContent className="sm:max-w-md bg-card border-border overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-sm font-semibold">Grade & Review</SheetTitle>
        </SheetHeader>

        <div className="space-y-5 py-4">
          {/* Bet summary */}
          <div className="bg-muted/50 rounded-md p-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Game</span>
              <span className="font-medium">{bet.game || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Team</span>
              <span className="font-semibold">{bet.team} ({bet.side})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Odds Taken</span>
              <span className="font-semibold tabular-nums">{formatOdds(bet.odds)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Edge</span>
              <span className="font-semibold tabular-nums text-positive">{formatPct(bet.edge_pct)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tier</span>
              <span className={`font-bold uppercase tracking-wide ${t.className}`}>{bet.tier}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Rec. Stake</span>
              <span className="font-bold tabular-nums">{formatStake(bet.rec_stake ?? 0)}</span>
            </div>
            {bet.clv != null && (() => {
              const clv = Number(bet.clv);
              return (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">CLV</span>
                  <span className={`font-semibold tabular-nums ${clv >= 0 ? 'text-positive' : 'text-negative'}`}>
                    {clv >= 0 ? '+' : ''}{clv.toFixed(1)}%
                  </span>
                </div>
              );
            })()}
            {bet.clv_quality && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">CLV Quality</span>
                <span className={`font-semibold text-[10px] uppercase tracking-wide ${clvQ.className}`}>{clvQ.label}</span>
              </div>
            )}
          </div>

          {/* Result selection */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Result</Label>
            <div className="flex items-center gap-2">
              {(['win', 'loss', 'push', 'open'] as const).map((r) => {
                const isActive = result === r;
                const icon = r === 'win' ? CheckCircle : r === 'loss' ? XCircle : Minus;
                const Icon = icon;
                const colors = r === 'win' ? 'bg-positive/10 text-positive border-positive/30'
                  : r === 'loss' ? 'bg-negative/10 text-negative border-negative/30'
                  : 'bg-muted text-muted-foreground border-border';
                return (
                  <button
                    key={r}
                    onClick={() => setResult(r)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                      isActive ? colors : 'bg-transparent text-muted-foreground border-border/50 hover:bg-muted/50'
                    }`}
                  >
                    {r !== 'open' && <Icon className="h-3 w-3" />}
                    {r.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Closing odds */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Closing Odds</Label>
            <Input
              placeholder="e.g. -110, +150"
              value={closingOdds}
              onChange={(e) => setClosingOdds(e.target.value)}
              className="h-8 text-xs bg-muted/30 border-border"
            />
            <p className="text-[10px] text-muted-foreground">CLV is calculated automatically from odds taken vs closing odds.</p>
          </div>

          {/* Followed system */}
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">Followed System?</Label>
            <Switch checked={followedSystem} onCheckedChange={setFollowedSystem} />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Review Notes</Label>
            <Textarea
              placeholder="Post-bet analysis, lessons learned..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="text-xs bg-muted/30 border-border min-h-[80px]"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="text-xs flex-1">
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving} className="text-xs flex-1">
              {saving ? 'Saving…' : 'Save Grade'}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
