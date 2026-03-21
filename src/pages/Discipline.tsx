import { Shield } from 'lucide-react';
import { DisciplinePanel } from '@/components/DisciplineSystem';

export default function Discipline() {
  return (
    <div className="space-y-4 max-w-[1440px]">
      <div className="flex items-center gap-2">
        <Shield className="h-5 w-5 text-primary" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Betting Discipline</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Process control, behavioral analytics, and emotional guardrails</p>
        </div>
      </div>
      <DisciplinePanel />
    </div>
  );
}
