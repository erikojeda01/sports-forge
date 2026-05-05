import { Clock, Zap, Bell, Activity, CheckCircle, AlertTriangle } from 'lucide-react';

interface Props {
  lastRefresh: number | null;
  gameCount: number;
  alertCount: number;
  officialPlays: number;
  aPlays: number;
  bPlays: number;
}

function formatTime(ts: number | null) {
  if (!ts) return '—';
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function AutomationOverview({ lastRefresh, gameCount, alertCount, officialPlays, aPlays, bPlays }: Props) {
  const isStale = lastRefresh ? Date.now() - lastRefresh > 10 * 60 * 1000 : true;

  const cards = [
    {
      label: 'Last Refresh',
      value: formatTime(lastRefresh),
      sub: isStale ? 'Stale — refresh recommended' : 'Up to date',
      icon: Clock,
      status: isStale ? 'stale' : 'ok',
    },
    {
      label: 'Games Loaded',
      value: gameCount.toString(),
      sub: gameCount > 0 ? 'From live feed' : 'Fetch to load',
      icon: Activity,
      status: gameCount > 0 ? 'ok' : 'inactive',
    },
    {
      label: 'Active Alerts',
      value: alertCount.toString(),
      sub: `${aPlays} A plays · ${bPlays} B plays`,
      icon: Bell,
      status: alertCount > 0 ? 'ok' : 'inactive',
    },
    {
      label: 'Official Plays',
      value: officialPlays.toString(),
      sub: 'B+ tier detected today',
      icon: Zap,
      status: officialPlays > 0 ? 'ok' : 'inactive',
    },
  ];

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="px-4 py-3 border-b border-border flex items-center gap-2">
        <Activity className="h-3.5 w-3.5 text-primary" />
        <h3 className="text-xs font-semibold">Automation Overview</h3>
        <span className={`ml-auto flex items-center gap-1 text-[10px] font-semibold ${isStale ? 'text-caution' : 'text-positive'}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${isStale ? 'bg-caution' : 'bg-positive'}`} />
          {isStale ? 'Awaiting Refresh' : 'Live'}
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-border/50">
        {cards.map(({ label, value, sub, icon: Icon, status }) => (
          <div key={label} className="px-4 py-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Icon className={`h-3 w-3 ${status === 'ok' ? 'text-positive' : status === 'stale' ? 'text-caution' : 'text-muted-foreground'}`} />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</span>
            </div>
            <span className="text-lg font-bold tabular-nums text-foreground">{value}</span>
            <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SystemStatus({ lastRefresh }: { lastRefresh: number | null }) {
  const feedOk = lastRefresh != null;
  const isRecent = lastRefresh ? Date.now() - lastRefresh < 10 * 60 * 1000 : false;

  const workflows = [
    {
      name: 'Odds Ingest',
      desc: 'Supabase Edge Function → process → display',
      status: feedOk ? (isRecent ? 'operational' : 'degraded') : 'inactive',
    },
    {
      name: 'Edge Model',
      desc: 'Implied vs model probability comparison',
      status: feedOk ? 'operational' : 'inactive',
    },
    {
      name: 'Alert Engine',
      desc: 'B+ play detection & dedup',
      status: feedOk ? 'operational' : 'inactive',
    },
  ];

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="px-4 py-3 border-b border-border flex items-center gap-2">
        <CheckCircle className="h-3.5 w-3.5 text-muted-foreground" />
        <h3 className="text-xs font-semibold">System Status</h3>
      </div>
      <div className="p-3 space-y-2">
        {workflows.map((w) => (
          <div key={w.name} className="flex items-center justify-between py-1.5">
            <div>
              <span className="text-xs font-medium">{w.name}</span>
              <p className="text-[10px] text-muted-foreground">{w.desc}</p>
            </div>
            <div className="flex items-center gap-1.5">
              {w.status === 'operational' && (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-positive" />
                  <span className="text-[10px] font-semibold text-positive">Operational</span>
                </>
              )}
              {w.status === 'degraded' && (
                <>
                  <AlertTriangle className="h-3 w-3 text-caution" />
                  <span className="text-[10px] font-semibold text-caution">Degraded</span>
                </>
              )}
              {w.status === 'inactive' && (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
                  <span className="text-[10px] font-semibold text-muted-foreground">Inactive</span>
                </>
              )}
            </div>
          </div>
        ))}
        {lastRefresh && (
          <div className="pt-2 border-t border-border/30 text-[10px] text-muted-foreground">
            Last successful update: {new Date(lastRefresh).toLocaleString()}
          </div>
        )}
      </div>
    </div>
  );
}
